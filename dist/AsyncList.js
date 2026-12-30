import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Pressable, RefreshControl, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Box } from "./Box";
import { FlatList } from "./FlatList";
import { Icon } from "./Icon";
import { Skeleton } from "./Skeleton";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { libT } from "./utils/translate";
import { useThemeProps } from "./utils/useThemeProps";
const memoryCache = new Map();
const memoryKey = (key, params) => `${key}|${JSON.stringify(params)}`;
const MEMORY_CACHE_MAX = 50;
const memorySet = (key, items) => {
    memoryCache.delete(key);
    memoryCache.set(key, items);
    while (memoryCache.size > MEMORY_CACHE_MAX)
        memoryCache.delete(memoryCache.keys().next().value);
};
const BUSY = ['loading', 'refreshing', 'loadingMore'];
export class ListStore {
    constructor(options) {
        this.listeners = new Set();
        this.controller = null;
        this.requestId = 0;
        this.lastFailed = null;
        this.clearCache = () => {
            const key = this.options.cacheKey;
            if (!key)
                return Promise.resolve();
            [...memoryCache.keys()].filter(k => k.startsWith(`${key}|`)).forEach(k => memoryCache.delete(k));
            return this.options.cacheStorage === 'storage' ? AsyncStorage.removeItem(key).catch(() => { }) : Promise.resolve();
        };
        this.getState = () => this.state;
        this.subscribe = (listener) => {
            this.listeners.add(listener);
            return () => { this.listeners.delete(listener); };
        };
        this.load = () => this.request('load');
        this.refresh = () => this.request('refresh');
        this.loadMore = () => {
            const s = this.state;
            if (!s.hasMore || this.busy || s.page === 0 || (s.status === 'error' && this.lastFailed === 'more'))
                return Promise.resolve();
            return this.request('more');
        };
        this.retry = () => this.request(this.lastFailed ?? 'load');
        this.setParams = (params, options) => {
            const merged = typeof params === 'function' ? params(this.state.params)
                : options?.replace ? params : { ...this.state.params, ...params };
            const next = Object.fromEntries(Object.entries(merged).filter(([, v]) => v !== undefined && v !== null && v !== ''));
            if (JSON.stringify(next) === JSON.stringify(this.state.params))
                return Promise.resolve();
            this.abort();
            this.set({ params: next, data: [], page: 0, hasMore: true, total: null, status: 'idle', error: null, fromCache: false });
            return this.load();
        };
        this.reset = (options) => {
            this.abort();
            const params = options?.params === 'initial' ? (this.options.params ?? {}) : options?.params ?? this.state.params;
            this.set({ data: [], page: 0, hasMore: true, total: null, status: 'idle', error: null, fromCache: false, params });
        };
        this.keyOf = (item, index) => {
            const { keyExtractor, keyField } = this.options;
            if (keyExtractor)
                return keyExtractor(item, index);
            const v = keyField != null ? item?.[keyField] : item?.id ?? item?.key;
            return String(v ?? index);
        };
        this.setData = (data) => this.set({ data: typeof data === 'function' ? data(this.state.data) : data });
        this.addItems = (items, options) => {
            const list = Array.isArray(items) ? items : [items];
            this.setData(prev => (options?.end ? [...prev, ...list] : [...list, ...prev]));
        };
        this.updateItem = (key, patch) => this.setData(prev => prev.map((item, i) => (this.keyOf(item, i) !== key ? item : typeof patch === 'function' ? patch(item) : { ...item, ...patch })));
        this.removeItem = (key) => this.setData(prev => prev.filter((item, i) => this.keyOf(item, i) !== key));
        this.options = options;
        this.state = { data: [], page: 0, hasMore: true, total: null, status: 'idle', error: null, params: (options.params ?? {}), fromCache: false };
        if (options.cacheKey)
            this.readCache(options.cacheKey);
    }
    get data() { return this.state.data; }
    get status() { return this.state.status; }
    get params() { return this.state.params; }
    get busy() { return BUSY.includes(this.state.status); }
    set(patch) {
        this.state = { ...this.state, ...patch };
        this.listeners.forEach(l => l());
    }
    use(selector) {
        return useSyncExternalStore(this.subscribe, () => (selector ? selector(this.state) : this.state));
    }
    listener(render) {
        return React.createElement(StoreListener, { store: this, render: render });
    }
    abort() {
        this.requestId++;
        this.controller?.abort();
        this.controller = null;
    }
    async request(reason) {
        if (reason !== 'more')
            this.abort();
        const id = ++this.requestId;
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        this.controller = controller;
        const { pageSize = 20, firstPage = 1, fetch } = this.options;
        const page = reason === 'more' ? firstPage + this.state.page : firstPage;
        const cached = reason === 'load' && this.state.data.length === 0 && this.options.cacheKey && this.options.cacheStorage !== 'storage'
            ? memoryCache.get(memoryKey(this.options.cacheKey, this.state.params)) : undefined;
        const useCache = !!cached?.length;
        this.set({
            status: reason === 'load' ? 'loading' : reason === 'refresh' ? 'refreshing' : 'loadingMore', error: null,
            ...(useCache && { data: cached, fromCache: true }),
        });
        try {
            const result = await fetch({ page, pageSize, params: this.state.params, signal: controller?.signal, reason });
            if (id !== this.requestId)
                return;
            const items = Array.isArray(result) ? result : result?.data ?? [];
            const total = Array.isArray(result) ? null : result?.total ?? null;
            let data = reason === 'more' ? [...this.state.data, ...items] : items;
            if (reason === 'more' && this.options.dedupe !== false) {
                const seen = new Set();
                data = data.filter((item, i) => { const k = this.keyOf(item, i); if (seen.has(k))
                    return false; seen.add(k); return true; });
            }
            const hasMore = !Array.isArray(result) && result?.hasMore != null ? result.hasMore
                : total != null ? data.length < total : items.length >= pageSize;
            this.lastFailed = null;
            this.set({ data, page: reason === 'more' ? this.state.page + 1 : 1, hasMore, total, status: 'success', fromCache: false });
            if (reason !== 'more' && this.options.cacheKey)
                this.writeCache(this.options.cacheKey, items);
        }
        catch (error) {
            if (id !== this.requestId)
                return;
            this.lastFailed = reason;
            this.set({ status: 'error', error });
        }
    }
    writeCache(key, items) {
        if (this.options.cacheStorage === 'storage')
            AsyncStorage.setItem(key, JSON.stringify(items)).catch(() => { });
        else
            memorySet(memoryKey(key, this.state.params), items);
    }
    async readCache(key) {
        if (this.options.cacheStorage !== 'storage') {
            const cached = memoryCache.get(memoryKey(key, this.state.params));
            if (cached?.length)
                this.state = { ...this.state, data: cached, fromCache: true };
            return;
        }
        try {
            const raw = await AsyncStorage.getItem(key);
            const cached = raw ? JSON.parse(raw) : null;
            if (Array.isArray(cached) && cached.length && this.state.data.length === 0 && this.state.page === 0)
                this.set({ data: cached, fromCache: true });
        }
        catch { }
    }
}
const StoreListener = ({ store, render }) => {
    const state = useSyncExternalStore(store.subscribe, store.getState);
    const out = render(state, store);
    return typeof out === 'string' || typeof out === 'number' ? <Text>{out}</Text> : <>{out}</>;
};
export const useListStore = (options) => {
    const latest = useRef(options);
    latest.current = options;
    const [store] = useState(() => new ListStore({ ...options, fetch: args => latest.current.fetch(args) }));
    store.options = { ...options, fetch: args => latest.current.fetch(args) };
    return store;
};
function AsyncListBase(props) {
    const [p, theme] = useThemeProps('AsyncList', props);
    const { store, autoLoad = true, resetOnUnmount = false, refreshable = true, itemMinWidth, filterItems, itemHeight, skeleton, renderSkeleton, emptyText, emptyComponent, loadingComponent, errorComponent, endComponent, colorScheme = 'primary', _empty, _emptyText, _loading, _error, variant: _v, numColumns: numColumnsProp, onEndReachedThreshold = 0.4, keyExtractor, ListFooterComponent, onLayout: onLayoutProp, ...listProps } = p;
    const accent = theme.colors?.[`${colorScheme}.100`] || colorScheme;
    const state = store.use();
    useEffect(() => {
        if (autoLoad && store.status === 'idle')
            store.load();
        return () => { if (resetOnUnmount)
            store.reset({ params: 'initial' }); };
    }, [store]);
    const [width, setWidth] = useState(0);
    const onLayout = (e) => { const w = Math.round(e.nativeEvent.layout.width); setWidth(prev => (prev === w ? prev : w)); onLayoutProp?.(e); };
    const numColumns = itemMinWidth && width ? Math.max(1, Math.floor(width / itemMinWidth)) : numColumnsProp ?? 1;
    const data = useMemo(() => (filterItems ? state.data.filter(filterItems) : state.data), [state.data, filterItems]);
    const firstLoad = data.length === 0 && (state.status === 'loading' || state.status === 'idle');
    const skeletonCount = typeof skeleton === 'number' ? skeleton : skeleton || renderSkeleton ? 6 : 0;
    const empty = firstLoad ? (loadingComponent ?? (skeletonCount ? (<Box gap={8}>
                {Array.from({ length: skeletonCount }, (_, i) => (<React.Fragment key={i}>
                        {renderSkeleton ? renderSkeleton(i) : <Skeleton structure={[{ w: '60%', h: 14 }, { w: '90%', h: 12 }]} borderWidth={1} borderColor="light.100" rounded={2}/>}
                    </React.Fragment>))}
            </Box>) : (<Box flexDir="row" alignItems="center" justifyContent="center" gap={8} p={6} {..._loading}>
                <Spinner color={accent}/>
                <Text color="gray">{libT('loading')}</Text>
            </Box>))) : state.status === 'error' ? (typeof errorComponent === 'function' ? errorComponent(store.retry, state.error) : errorComponent ?? <ErrorBox accent={accent} onRetry={store.retry} _error={_error}/>) : state.status === 'success' ? (emptyComponent ?? (<Box alignItems="center" p={6} gap={8} {..._empty}>
                <Icon name="inbox" size={40} color="silver.100"/>
                <Text color="gray" {..._emptyText}>{emptyText ?? libT('noResults')}</Text>
            </Box>)) : null;
    const footer = data.length === 0 ? null
        : state.status === 'loadingMore' ? <Box p={4} alignItems="center"><Spinner color={accent}/></Box>
            : state.status === 'error' ? <ErrorBox accent={accent} onRetry={store.retry} compact _error={_error}/>
                : !state.hasMore ? endComponent ?? null : null;
    const defaultKeyExtractor = useCallback((item, i) => store.keyOf(item, i), [store]);
    const onEndReached = useCallback(() => { store.loadMore(); }, [store]);
    const getItemLayout = useMemo(() => (itemHeight
        ? (_, index) => ({ length: itemHeight, offset: itemHeight * index, index })
        : undefined), [itemHeight]);
    return (<View style={{ flex: 1 }} onLayout={onLayout}>
            <FlatList key={`cols-${numColumns}`} data={data} numColumns={numColumns} keyExtractor={keyExtractor ?? defaultKeyExtractor} getItemLayout={getItemLayout} onEndReached={onEndReached} onEndReachedThreshold={onEndReachedThreshold} refreshControl={refreshable ? (<RefreshControl refreshing={state.status === 'refreshing'} onRefresh={store.refresh} colors={[accent]} tintColor={accent}/>) : undefined} ListEmptyComponent={empty == null ? null : <>{empty}</>} ListFooterComponent={<>{React.isValidElement(ListFooterComponent) ? ListFooterComponent : ListFooterComponent ? React.createElement(ListFooterComponent) : null}{footer}</>} {...listProps} columnWrapperStyle={numColumns > 1 ? listProps.columnWrapperStyle ?? { gap: 8 } : undefined}/>
        </View>);
}
const ErrorBox = ({ accent, onRetry, compact, _error }) => (<Box alignItems="center" gap={compact ? 4 : 8} p={compact ? 3 : 6} {..._error}>
        {!compact && <Icon name="wifi-off" size={36} color="silver.100"/>}
        <Text color="gray" fontSize={compact ? 13 : 14}>{libT('loadError')}</Text>
        <Pressable onPress={onRetry} accessibilityRole="button" hitSlop={8} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, flexDirection: 'row', alignItems: 'center', gap: 6 })}>
            <Icon name="refresh" size={14} color={accent}/>
            <Text color={accent} fontWeight="700">{libT('retry')}</Text>
        </Pressable>
    </Box>);
export const AsyncList = AsyncListBase;
