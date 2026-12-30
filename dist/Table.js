import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Box } from "./Box";
import { CheckBox } from "./CheckBox";
import { Icon } from "./Icon";
import { Skeleton } from "./Skeleton";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { libT } from "./utils/translate";
import { mergeProps, useThemeProps } from "./utils/useThemeProps";
const isGroup = (c) => Array.isArray(c.children);
const SIZES = { sm: { px: 8, py: 6, fs: 12 }, md: { px: 12, py: 10, fs: 14 }, lg: { px: 14, py: 14, fs: 15 } };
const CHECK_W = 44;
const EXPAND_W = 36;
const valueOf = (col, row) => typeof col.value === 'function' ? col.value(row) : row?.[col.value ?? col.key];
const defaultKey = (row, index) => String(row?.id ?? row?.key ?? index);
const noop = () => () => { };
const noState = () => null;
const tint = (hex, alpha = '1F') => (/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex) ? hex.slice(0, 7) + alpha : hex);
const compare = (a, b) => {
    const empty = (v) => v === null || v === undefined || v === '';
    if (empty(a) || empty(b))
        return empty(a) === empty(b) ? 0 : empty(a) ? 1 : -1;
    const n = (v) => (v instanceof Date ? v.getTime() : typeof v === 'number' ? v : NaN);
    if (!Number.isNaN(n(a)) && !Number.isNaN(n(b)))
        return n(a) - n(b);
    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
};
function useControlled(value, initial, onChange) {
    const [own, setOwn] = useState(initial);
    const current = value !== undefined ? value : own;
    return [current, v => { if (value === undefined)
            setOwn(v); onChange?.(v); }];
}
const ScrollContext = ScrollView.Context;
const NotNested = ({ children }) => ScrollContext ? <ScrollContext.Provider value={null}>{children}</ScrollContext.Provider> : <>{children}</>;
function TableBase(props) {
    const [p, theme] = useThemeProps('Table', props);
    const { data: dataProp, store, columns: columnsProp, keyField, keyExtractor: keyExtractorProp, striped = false, bordered = false, size = 'md', height, columnMinWidth = 100, rowStyle: rowStyleProp, onRowPress, onRowLongPress, sort: sortProp, defaultSort = null, onSortChange, manualSort = false, selectable = false, selectedKeys, defaultSelectedKeys = [], onSelectionChange, renderExpanded, expandedKeys, defaultExpandedKeys = [], onExpandedChange, pageSize, page: pageProp, defaultPage = 0, onPageChange, loading: loadingProp = false, emptyText, emptyComponent, colorScheme = 'primary', _header, _headerText, _row, _text, _cell, _stripedRow, _selectedRow, _footer, _footerText, _expanded, _pagination, _emptyText, variant: _v, ...boxProps } = p;
    const storeState = useSyncExternalStore(store ? store.subscribe : noop, store ? store.getState : noState);
    const data = (store ? storeState?.data : dataProp) ?? [];
    const loading = loadingProp || (!!store && data.length === 0 && (storeState?.status === 'loading' || storeState?.status === 'idle'));
    const keyExtractor = useMemo(() => keyExtractorProp
        ?? (store ? store.keyOf : keyField != null ? (row, i) => String(row?.[keyField] ?? i) : defaultKey), [keyExtractorProp, store, keyField]);
    useEffect(() => { if (store && store.status === 'idle')
        store.load(); }, [store]);
    const columns = useMemo(() => columnsProp.flatMap(c => (isGroup(c) ? c.children : [c])), [columnsProp]);
    const color = (c) => theme.colors?.[c] || c;
    const accent = color(`${colorScheme}.100`);
    const border = color('light.100');
    const s = SIZES[size] ?? SIZES.md;
    const [width, setWidth] = useState(0);
    const onLayout = (e) => { const w = Math.round(e.nativeEvent.layout.width); setWidth(prev => (prev === w ? prev : w)); };
    const [sort, setSort] = useControlled(sortProp, defaultSort, onSortChange);
    const [selected, setSelected] = useControlled(selectedKeys, defaultSelectedKeys);
    const [expanded, setExpanded] = useControlled(expandedKeys, defaultExpandedKeys, onExpandedChange);
    const [page, setPage] = useControlled(pageProp, defaultPage, onPageChange);
    const rows = useMemo(() => data.map((row, index) => ({ row, index, key: keyExtractor(row, index) })), [data, keyExtractor]);
    const sorted = useMemo(() => {
        if (!sort || manualSort)
            return rows;
        const col = columns.find(c => c.key === sort.key);
        if (!col)
            return rows;
        const get = (r) => (col.sortValue ? col.sortValue(r.row) : valueOf(col, r.row));
        const dir = sort.direction === 'desc' ? -1 : 1;
        return [...rows].sort((a, b) => compare(get(a), get(b)) * dir || a.index - b.index);
    }, [rows, sort, manualSort, columns]);
    const pages = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
    const currentPage = Math.min(Math.max(0, page), pages - 1);
    const visible = pageSize ? sorted.slice(currentPage * pageSize, (currentPage + 1) * pageSize) : sorted;
    const extra = (selectable ? CHECK_W : 0) + (renderExpanded ? EXPAND_W : 0);
    const widths = useMemo(() => {
        const out = columns.map(c => c.width ?? 0);
        let free = Math.max(0, width - columns.reduce((a, c) => a + (c.width ?? 0), extra));
        let pending = columns.map((_, i) => i).filter(i => columns[i].width == null);
        while (pending.length) {
            const totalFlex = pending.reduce((a, i) => a + (columns[i].flex ?? 1), 0) || 1;
            const min = (i) => columns[i].minWidth ?? columnMinWidth;
            const short = pending.filter(i => (free * (columns[i].flex ?? 1)) / totalFlex < min(i));
            if (!short.length) {
                pending.forEach(i => { out[i] = Math.floor((free * (columns[i].flex ?? 1)) / totalFlex); });
                out[pending[pending.length - 1]] += free - pending.reduce((a, i) => a + out[i], 0);
                break;
            }
            short.forEach(i => { out[i] = min(i); free = Math.max(0, free - min(i)); });
            pending = pending.filter(i => !short.includes(i));
        }
        return out;
    }, [columns, width, extra, columnMinWidth]);
    const contentWidth = widths.reduce((a, b) => a + b, extra);
    const spanWidth = (i, span) => (span === 1 ? widths[i] : widths.slice(i, i + span).reduce((a, b) => a + b, 0));
    const scrollX = width > 0 && contentWidth > width + 0.5;
    const toggleSort = (key) => {
        const next = sort?.key !== key ? { key, direction: 'asc' } : sort.direction === 'asc' ? { key, direction: 'desc' } : null;
        setSort(next);
    };
    const selectedSet = useMemo(() => new Set(selected), [selected]);
    const expandedSet = useMemo(() => new Set(expanded), [expanded]);
    const emitSelection = (keys) => {
        setSelected(keys);
        const set = new Set(keys);
        onSelectionChange?.(keys, rows.filter(r => set.has(r.key)).map(r => r.row));
    };
    const toggleRow = (key) => {
        if (selectable === 'single')
            return emitSelection(selected[0] === key ? [] : [key]);
        emitSelection(selectedSet.has(key) ? selected.filter(k => k !== key) : [...selected, key]);
    };
    const allSelected = rows.length > 0 && rows.every(r => selectedSet.has(r.key));
    const toggleAll = () => emitSelection(allSelected ? [] : rows.map(r => r.key));
    const toggleExpanded = (key) => setExpanded(expandedSet.has(key) ? expanded.filter(k => k !== key) : [...expanded, key]);
    const justify = (align) => (align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start');
    const cellBorder = bordered ? { borderRightWidth: StyleSheet.hairlineWidth, borderColor: border } : null;
    const baseText = mergeProps({ fontSize: s.fs, color: 'dark.100' }, _text);
    const headerCell = (c, i) => {
        const active = sort?.key === c.key;
        const title = (<Box flexDir="row" alignItems="center" gap={1} justifyContent={justify(c.align)} flex={1}>
                {typeof c.title === 'string' || typeof c.title === 'number' || c.title == null
                ? <Text fontSize={s.fs - 1} fontWeight="700" color={active ? accent : 'gray.100'} textAlign={c.align} {..._headerText} {...c._headerText}>{c.title ?? c.key}</Text>
                : c.title}
                {c.sortable && (<Icon size={14} color={(active ? accent : 'silver.100')} name={!active ? 'chevrons-up-down' : sort.direction === 'asc' ? 'arrow-up' : 'arrow-down'}/>)}
            </Box>);
        const cellStyle = [{ width: widths[i], paddingHorizontal: s.px, paddingVertical: s.py, justifyContent: 'center' }, i < columns.length - 1 ? cellBorder : null];
        return c.sortable ? (<Pressable key={c.key} onPress={() => toggleSort(c.key)} accessibilityRole="button" accessibilityLabel={typeof c.title === 'string' ? c.title : c.key} accessibilityState={{ selected: active }} style={({ pressed }) => [...cellStyle, { opacity: pressed ? 0.6 : 1 }]}>
                <Box {...c._header}>{title}</Box>
            </Pressable>) : (<View key={c.key} style={cellStyle}><Box {...c._header}>{title}</Box></View>);
    };
    let leaf = 0;
    const header = (<Box flexDir="row" bg="light.50" borderBottomWidth={1} borderColor={border} {..._header}>
            {renderExpanded && <View style={[{ width: EXPAND_W }, cellBorder]}/>}
            {selectable && (<Box w={CHECK_W} alignItems="center" justifyContent="center" style={cellBorder ?? undefined}>
                    {selectable !== 'single' && <CheckBox size="sm" checked={allSelected} onChange={toggleAll} colorScheme={colorScheme} accessibilityLabel="all"/>}
                </Box>)}
            {columnsProp.map((c, gi) => {
            if (!isGroup(c))
                return headerCell(c, leaf++);
            const first = leaf;
            const cells = c.children.map(child => headerCell(child, leaf++));
            const width = widths.slice(first, leaf).reduce((a, b) => a + b, 0);
            return (<View key={`group-${gi}`} style={{ width }}>
                        
                        <Box px={s.px} py={s.py / 1.5} borderBottomWidth={StyleSheet.hairlineWidth} borderColor={border} alignItems={justify(c.align ?? 'center')} style={leaf < columns.length ? cellBorder ?? undefined : undefined} {...c._header}>
                            {typeof c.title === 'string' || typeof c.title === 'number'
                    ? <Text fontSize={s.fs - 1} fontWeight="700" color="gray.100" {..._headerText} {...c._headerText}>{c.title}</Text>
                    : c.title}
                        </Box>
                        <View style={{ flexDirection: 'row', flex: 1 }}>{cells}</View>
                    </View>);
        })}
        </Box>);
    const renderRow = ({ item, index: position }) => {
        const { row, index, key } = item;
        const isSelected = selectedSet.has(key);
        const isExpanded = !!renderExpanded && expandedSet.has(key);
        const rowStyle = mergeProps(_row, striped && position % 2 === 1 ? { bg: 'light.50', ..._stripedRow } : null, rowStyleProp?.(row, index), isSelected ? { bg: tint(accent), ..._selectedRow } : null);
        const press = onRowPress ? () => onRowPress(row, index) : renderExpanded ? () => toggleExpanded(key) : undefined;
        let covered = 0;
        const content = (pressed) => (<Box flexDir="row" borderBottomWidth={StyleSheet.hairlineWidth} borderColor={border} {...rowStyle} opacity={pressed ? 0.7 : 1}>
                            {renderExpanded && (<Pressable onPress={() => toggleExpanded(key)} hitSlop={6} accessibilityRole="button" accessibilityLabel="expand" accessibilityState={{ expanded: isExpanded }} style={[{ width: EXPAND_W, alignItems: 'center', justifyContent: 'center' }, cellBorder]}>
                                    <Icon name={isExpanded ? 'chevron-down' : 'chevron-right'} size={20} color={'gray.100'}/>
                                </Pressable>)}
                            {selectable && (<Box w={CHECK_W} alignItems="center" justifyContent="center" style={cellBorder ?? undefined}>
                                    <CheckBox size="sm" checked={isSelected} onChange={() => toggleRow(key)} colorScheme={colorScheme} rounded={selectable === 'single' ? 40 : undefined}/>
                                </Box>)}
                            {columns.map((c, i) => {
                if (i < covered)
                    return null;
                const span = Math.max(1, Math.min(columns.length - i, Math.floor(typeof c.colSpan === 'function' ? c.colSpan(row, index) : c.colSpan ?? 1)));
                covered = i + span;
                const value = valueOf(c, row);
                return (<Box key={c.key} style={[{ width: spanWidth(i, span), paddingHorizontal: s.px, paddingVertical: s.py, justifyContent: 'center', alignItems: justify(c.align) }, i + span < columns.length ? cellBorder : null]} {..._cell} {...c._cell}>
                                        {c.render ? c.render(row, index, value) : (<Text {...baseText} textAlign={c.align} numberOfLines={c.numberOfLines} {...c._text}>
                                                {c.format ? c.format(value, row, index) : value == null ? '' : String(value)}
                                            </Text>)}
                                    </Box>);
            })}
                        </Box>);
        return (<View key={key}>
                
                {press || onRowLongPress ? (<Pressable onPress={press} onLongPress={onRowLongPress ? () => onRowLongPress(row, index) : undefined} accessibilityRole="button" accessibilityState={selectable ? { selected: isSelected } : undefined}>
                        {({ pressed }) => content(pressed)}
                    </Pressable>) : (<View accessibilityState={selectable ? { selected: isSelected } : undefined}>{content(false)}</View>)}
                {isExpanded && (<Box px={s.px} py={s.py} bg="light.50" borderBottomWidth={StyleSheet.hairlineWidth} borderColor={border} {..._expanded}>
                        {renderExpanded(row, index)}
                    </Box>)}
            </View>);
    };
    let footerCovered = 0;
    const hasFooter = columns.some(c => c.footer != null);
    const footer = hasFooter && !loading && visible.length > 0 && (<Box flexDir="row" bg="light.50" borderTopWidth={1} borderColor={border} {..._footer}>
            {renderExpanded && <View style={{ width: EXPAND_W }}/>}
            {selectable && <View style={{ width: CHECK_W }}/>}
            {columns.map((c, i) => {
            if (i < footerCovered)
                return null;
            const span = Math.max(1, Math.min(columns.length - i, Math.floor(c.footerColSpan ?? 1)));
            footerCovered = i + span;
            const content = typeof c.footer === 'function' ? c.footer(sorted.map(r => r.row)) : c.footer;
            return (<Box key={c.key} style={[{ width: spanWidth(i, span), paddingHorizontal: s.px, paddingVertical: s.py, alignItems: justify(c.align) }, i + span < columns.length ? cellBorder : null]}>
                        {typeof content === 'string' || typeof content === 'number'
                    ? <Text {...baseText} fontWeight="700" textAlign={c.align} {..._footerText}>{content}</Text>
                    : content}
                    </Box>);
        })}
        </Box>);
    const body = loading ? (Array.from({ length: Math.min(pageSize ?? 5, 8) }, (_, i) => (<Skeleton key={i} gap={s.py / 2} structure={[{ w: Math.max(40, contentWidth - 8), h: s.fs }]} borderBottomWidth={StyleSheet.hairlineWidth} borderColor={border}/>))) : visible.length === 0 ? (<Box p={4} alignItems="center" w={scrollX ? width : undefined}>
            {store?.status === 'error'
            ? <StoreFooter store={store} accent={accent}/>
            : emptyComponent ?? <Text color="silver.100" fontSize={s.fs} {..._emptyText}>{emptyText ?? libT('noData')}</Text>}
        </Box>) : height != null ? (<NotNested>
            <FlatList data={visible} keyExtractor={r => r.key} renderItem={renderRow} style={{ height }} nestedScrollEnabled initialNumToRender={20} windowSize={7} extraData={[selected, expanded, widths, striped]} onEndReached={store ? () => { store.loadMore(); } : undefined} onEndReachedThreshold={0.5} ListFooterComponent={store ? <StoreFooter store={store} accent={accent} auto/> : null}/>
        </NotNested>) : (visible.map((item, index) => renderRow({ item, index })));
    const table = (<View style={{ width: scrollX ? contentWidth : '100%' }}>
            {header}
            {body}
            
            {store && height == null && visible.length > 0 && <StoreFooter store={store} accent={accent}/>}
            {footer}
        </View>);
    const from = sorted.length ? currentPage * (pageSize ?? 0) + 1 : 0;
    const to = Math.min(sorted.length, (currentPage + 1) * (pageSize ?? 0));
    const pager = pageSize != null && !loading && sorted.length > 0 && (<Box flexDir="row" alignItems="center" justifyContent="flex-end" gap={2} px={2} py={1.5} borderTopWidth={StyleSheet.hairlineWidth} borderColor={border} {..._pagination}>
            <Text fontSize={12} color="gray">{libT('pageRange', { from, to, total: sorted.length })}</Text>
            {['first', 'prev', 'next', 'last'].map(dir => {
            const target = dir === 'first' ? 0 : dir === 'prev' ? currentPage - 1 : dir === 'next' ? currentPage + 1 : pages - 1;
            const disabled = target < 0 || target > pages - 1 || target === currentPage;
            const icon = { first: 'chevron-first', prev: 'chevron-left', next: 'chevron-right', last: 'chevron-last' }[dir];
            return (<Pressable key={dir} disabled={disabled} onPress={() => setPage(target)} accessibilityRole="button" accessibilityLabel={dir} hitSlop={6} style={({ pressed }) => ({ opacity: disabled ? 0.3 : pressed ? 0.5 : 1, padding: 2 })}>
                        <Icon name={icon} size={22} color={(disabled ? 'silver.100' : accent)}/>
                    </Pressable>);
        })}
        </Box>);
    return (<Box borderWidth={1} borderColor={border} rounded={1} overflow="hidden" {...boxProps}>
            <View onLayout={onLayout}>
                {scrollX
            ? <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator>{table}</ScrollView>
            : table}
            </View>
            {pager}
        </Box>);
}
const StoreFooter = ({ store, accent, auto }) => {
    const { status, hasMore, data } = useSyncExternalStore(store.subscribe, store.getState);
    if (status === 'loadingMore')
        return <Box p={3} alignItems="center"><Spinner color={accent}/></Box>;
    const button = (label, onPress, icon) => (<Pressable onPress={onPress} accessibilityRole="button" hitSlop={8} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 12 })}>
            <Icon name={icon} size={14} color={accent}/>
            <Text color={accent} fontWeight="700" fontSize={13}>{label}</Text>
        </Pressable>);
    if (status === 'error')
        return (<Box alignItems="center">
            <Text color="gray" fontSize={13} pt={2}>{libT('loadError')}</Text>
            {button(libT('retry'), () => { store.retry(); }, 'refresh')}
        </Box>);
    if (!auto && hasMore && data.length > 0 && status === 'success')
        return button(libT('loadMore'), () => { store.loadMore(); }, 'chevron-down');
    return null;
};
export const Table = TableBase;
