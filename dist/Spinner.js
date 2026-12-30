import { onBack } from "./utils/back";
import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { ActivityIndicator, Animated, Keyboard, Pressable, StyleSheet } from "react-native";
import RootSiblings from "react-native-root-siblings";
import { Box } from "./Box";
import { Text } from "./Text";
import { useThemeProps } from "./utils/useThemeProps";
export const Spinner = (props) => {
    const [combinedProps, theme] = useThemeProps('Spinner', props, { defaults: { color: 'primary.100' } });
    return (<ActivityIndicator {...combinedProps} color={theme.colors[combinedProps.color] || combinedProps.color}/>);
};
const entries = new Map();
let nextId = 0;
let state = { visible: false, opts: {} };
const listeners = new Set();
const setState = (s) => { state = s; listeners.forEach(l => l()); };
let sibling = null;
let shownAt = 0;
let hideTimer = null;
const sync = () => {
    const active = [...entries.values()].filter(e => e.shown);
    if (active.length) {
        if (hideTimer) {
            clearTimeout(hideTimer);
            hideTimer = null;
        }
        if (!state.visible)
            shownAt = Date.now();
        if (!sibling)
            sibling = new RootSiblings(<SpinnerHost />);
        setState({ visible: true, opts: active[active.length - 1].opts });
        return;
    }
    if (!state.visible || hideTimer)
        return;
    const wait = Math.max(0, (state.opts.minDuration ?? 300) - (Date.now() - shownAt));
    hideTimer = setTimeout(() => { hideTimer = null; if (![...entries.values()].some(e => e.shown))
        setState({ ...state, visible: false }); }, wait);
};
const remove = (id) => {
    const e = entries.get(id);
    if (!e)
        return;
    e.timers.forEach(clearTimeout);
    entries.delete(id);
    sync();
};
export const showSpinner = (options) => {
    const opts = typeof options === 'string' ? { message: options } : { ...options };
    const id = ++nextId;
    const entry = { id, opts, shown: false, timers: [] };
    entries.set(id, entry);
    const reveal = () => {
        if (!entries.has(id))
            return;
        entry.shown = true;
        if (opts.dismissKeyboard !== false)
            Keyboard.dismiss();
        sync();
    };
    if (opts.delay)
        entry.timers.push(setTimeout(reveal, opts.delay));
    else
        reveal();
    if (opts.duration)
        entry.timers.push(setTimeout(() => remove(id), (opts.delay ?? 0) + opts.duration));
    return {
        hide: () => remove(id),
        update: patch => { if (!entries.has(id))
            return; entry.opts = { ...entry.opts, ...patch }; if (entry.shown)
            sync(); },
    };
};
export const hideSpinner = () => { [...entries.keys()].forEach(id => entries.get(id)?.timers.forEach(clearTimeout)); entries.clear(); sync(); };
export const isSpinnerVisible = () => state.visible;
export const withSpinner = async (task, options) => {
    const s = showSpinner(options);
    try {
        return await (typeof task === 'function' ? task() : task);
    }
    finally {
        s.hide();
    }
};
const SpinnerHost = () => {
    const current = useSyncExternalStore(cb => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => state);
    const opacity = useRef(new Animated.Value(0)).current;
    const [props] = useThemeProps('SpinnerOverlay', current.opts, {
        variants: {
            card: { _content: { bg: 'surface', rounded: 4, p: 5, minW: 120, shadow: 3 }, color: 'primary.100' },
            plain: { _content: {}, color: 'white', _text: { color: 'white', fontWeight: '600' }, backdropColor: 'rgba(0,0,0,0.65)' },
        },
        defaults: { variant: 'card', size: 'large' },
    });
    const { message, progress, cancelable, onCancel, backdropColor = 'rgba(0,0,0,0.45)', size, color, _content, _text } = props;
    useEffect(() => {
        Animated.timing(opacity, { toValue: current.visible ? 1 : 0, duration: 180, useNativeDriver: true }).start(({ finished }) => {
            if (finished && !current.visible && !state.visible) {
                sibling?.destroy();
                sibling = null;
            }
        });
    }, [current.visible]);
    const cancel = () => { if (!cancelable)
        return; hideSpinner(); onCancel?.(); };
    useEffect(() => {
        if (!current.visible)
            return;
        const sub = onBack(() => { cancel(); return true; });
        return () => sub.remove();
    }, [current.visible, cancelable, onCancel]);
    const pct = progress != null ? Math.round(Math.max(0, Math.min(1, progress)) * 100) : null;
    return (<Animated.View style={[StyleSheet.absoluteFill, { opacity, zIndex: 100000, elevation: 100000 }]} pointerEvents={current.visible ? 'auto' : 'none'}>
            <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: backdropColor, alignItems: 'center', justifyContent: 'center' }]} onPress={cancel} accessibilityViewIsModal accessibilityRole="progressbar" accessibilityLabel={message ?? 'loading'} accessibilityValue={pct != null ? { min: 0, max: 100, now: pct } : undefined}>
                <Box alignItems="center" justifyContent="center" gap={3} {..._content}>
                    <Spinner size={size} color={color}/>
                    {pct != null && <Text fontWeight="600" {..._text}>{`${pct} %`}</Text>}
                    {!!message && <Text textAlign="center" maxW={260} {..._text}>{message}</Text>}
                </Box>
            </Pressable>
        </Animated.View>);
};
export const SpinnerOverlay = ({ visible, ...options }) => {
    const handle = useRef(null);
    useEffect(() => {
        if (visible && !handle.current)
            handle.current = showSpinner(options);
        else if (!visible && handle.current) {
            handle.current.hide();
            handle.current = null;
        }
    }, [visible]);
    useEffect(() => { handle.current?.update(options); }, [options.message, options.progress, options.cancelable, options.onCancel]);
    useEffect(() => () => { handle.current?.hide(); handle.current = null; }, []);
    return null;
};
