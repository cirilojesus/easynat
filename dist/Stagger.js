import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import Animated, { Easing, interpolate, interpolateColor, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withTiming, } from 'react-native-reanimated';
import { Box } from './Box';
import { useThemeProps } from './utils/useThemeProps';
const DEFAULT_DURATION = 400;
const DEFAULT_EASING = Easing.bezier(0.4, 0, 0.2, 1);
const VISIBLE = { opacity: 1, translateX: 0, translateY: 0, scale: 1 };
export const STAGGER_PRESETS = {
    none: { from: {}, to: {} },
    fade: { from: { opacity: 0 }, to: { opacity: 1 } },
    fadeUp: { from: { opacity: 0, translateY: 20, scale: 0.95 }, to: VISIBLE },
    fadeDown: { from: { opacity: 0, translateY: -20 }, to: VISIBLE },
    fadeLeft: { from: { opacity: 0, translateX: 30 }, to: VISIBLE },
    fadeRight: { from: { opacity: 0, translateX: -30 }, to: VISIBLE },
    scale: { from: { opacity: 0, scale: 0.6 }, to: VISIBLE },
    zoom: { from: { opacity: 0, scale: 1.3 }, to: VISIBLE },
    flip: { from: { opacity: 0, rotateX: 90 }, to: { opacity: 1, rotateX: 0 } },
};
const ROTATIONS = ['rotate', 'rotateX', 'rotateY', 'rotateZ', 'skewX', 'skewY'];
const deg = (v) => {
    'worklet';
    return parseFloat(String(v ?? 0)) || 0;
};
const StaggerItem = ({ from, to, exit, showDelay, hideDelay, duration, easing, initial, register, onDone, animateText, enterOnMount, children }) => {
    const progress = useSharedValue(enterOnMount ? 0 : initial);
    const [interactive, setInteractive] = useState(enterOnMount || initial === 1);
    useEffect(() => {
        if (enterOnMount)
            progress.value = withTiming(1, { duration: to.duration ?? duration ?? DEFAULT_DURATION, easing: (to.easing ?? easing ?? DEFAULT_EASING) });
    }, []);
    register({
        animate: (v, run) => {
            const p = v === 1 ? to : exit ?? from;
            const target = v === 1 ? 1 : exit ? 2 : 0;
            if (v === 1 && progress.value > 1)
                progress.value = 0;
            setInteractive(v === 1);
            progress.value = withDelay((p.delay ?? 0) + (v === 1 ? showDelay : hideDelay), withTiming(target, { duration: p.duration ?? duration ?? DEFAULT_DURATION, easing: (p.easing ?? easing ?? DEFAULT_EASING) }, finished => { if (finished)
                runOnJS(onDone)(run); }));
        },
        reset: () => { progress.value = 0; setInteractive(false); },
    });
    const style = useAnimatedStyle(() => {
        const e = exit ?? from;
        const range = [0, 1, 2];
        const num = (k, base) => {
            const f = from[k] ?? to[k] ?? base, t = to[k] ?? from[k] ?? base, x = e[k] ?? f;
            return interpolate(progress.value, range, [f, t, x]);
        };
        const out = {
            opacity: num('opacity', 1),
            transform: [{ translateX: num('translateX', 0) }, { translateY: num('translateY', 0) }, { scale: num('scale', 1) }],
        };
        for (const k of ROTATIONS) {
            if (from[k] == null && to[k] == null && e[k] == null)
                continue;
            const f = deg(from[k] ?? to[k]), t = deg(to[k] ?? from[k]), x = e[k] != null ? deg(e[k]) : f;
            out.transform.push({ [k]: `${interpolate(progress.value, range, [f, t, x])}deg` });
        }
        if (from.backgroundColor || to.backgroundColor || e.backgroundColor) {
            const f = from.backgroundColor ?? to.backgroundColor ?? 'transparent', t = to.backgroundColor ?? f;
            out.backgroundColor = interpolateColor(progress.value, range, [f, t, e.backgroundColor ?? f]);
        }
        if (from.borderColor || to.borderColor || e.borderColor) {
            const f = from.borderColor ?? to.borderColor ?? 'transparent', t = to.borderColor ?? f;
            out.borderColor = interpolateColor(progress.value, range, [f, t, e.borderColor ?? f]);
        }
        if (from.borderWidth != null || to.borderWidth != null)
            out.borderWidth = num('borderWidth', 0);
        if (from.borderRadius != null || to.borderRadius != null)
            out.borderRadius = num('borderRadius', 0);
        if (from.width != null || to.width != null)
            out.width = num('width', 0);
        if (from.height != null || to.height != null)
            out.height = num('height', 0);
        return out;
    });
    const textStyle = useAnimatedStyle(() => {
        const e = exit ?? from, out = {};
        if (from.color || to.color) {
            const f = from.color ?? to.color ?? '#000', t = to.color ?? f;
            out.color = interpolateColor(progress.value, [0, 1, 2], [f, t, e.color ?? f]);
        }
        if (from.letterSpacing != null || to.letterSpacing != null) {
            const f = from.letterSpacing ?? to.letterSpacing ?? 0, t = to.letterSpacing ?? f;
            out.letterSpacing = interpolate(progress.value, [0, 1, 2], [f, t, e.letterSpacing ?? f]);
        }
        return out;
    });
    const child = animateText
        ? React.cloneElement(children, {
            children: React.Children.map(children.props.children, (x) => (typeof x === 'string' || typeof x === 'number' ? <Animated.Text style={textStyle}>{x}</Animated.Text> : x)),
        })
        : children;
    return <Animated.View style={style} pointerEvents={interactive ? 'auto' : 'none'}>{child}</Animated.View>;
};
function InternalStagger(rawProps, ref) {
    const [{ children, preset = 'fadeUp', from: fromProp, to: toProp, exit, visible, animateOnInit = true, staggerDelay = 80, order = 'forward', delay = 0, duration, easing, onShowEnd, onHideEnd, variant: _variant, ...props }] = useThemeProps('Stagger', rawProps);
    const base = STAGGER_PRESETS[preset] ?? STAGGER_PRESETS.fadeUp;
    const from = { ...base.from, ...fromProp };
    const to = { ...base.to, ...toProp };
    const items = React.Children.toArray(children).filter(React.isValidElement);
    const n = items.length;
    const animateText = !!(from.color || to.color || from.letterSpacing != null || to.letterSpacing != null);
    const apis = useRef([]);
    const shown = useRef(visible ?? true);
    const run = useRef({ id: 0, target: 1, done: 0 });
    const latest = useRef({ onShowEnd, onHideEnd, n });
    latest.current = { onShowEnd, onHideEnd, n };
    const initial = useRef(animateOnInit || visible === false ? 0 : 1);
    const mounted = useRef(false);
    const rank = (i) => (order === 'reverse' ? n - 1 - i : order === 'center' ? Math.round(Math.abs(i - (n - 1) / 2)) : i);
    const maxRank = n ? Math.max(...items.map((_, i) => rank(i))) : 0;
    const animate = (v) => {
        shown.current = v === 1;
        run.current = { id: run.current.id + 1, target: v, done: 0 };
        apis.current.slice(0, n).forEach(a => a?.animate(v, run.current.id));
    };
    const onDone = (id) => {
        if (id !== run.current.id)
            return;
        if (++run.current.done === latest.current.n)
            (run.current.target === 1 ? latest.current.onShowEnd : latest.current.onHideEnd)?.();
    };
    useImperativeHandle(ref, () => ({
        show: () => animate(1),
        hide: () => animate(0),
        toggle: () => animate(shown.current ? 0 : 1),
        replay: () => { apis.current.slice(0, n).forEach(a => a?.reset()); animate(1); },
        isVisible: () => shown.current,
    }));
    useEffect(() => {
        mounted.current = true;
        if (animateOnInit && (visible ?? true))
            animate(1);
    }, []);
    const first = useRef(true);
    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        if (visible != null && visible !== shown.current)
            animate(visible ? 1 : 0);
    }, [visible]);
    return (<Box {...props}>
            {items.map((child, i) => (<StaggerItem key={child.key ?? i} from={from} to={to} exit={exit} showDelay={delay + rank(i) * staggerDelay} hideDelay={delay + (maxRank - rank(i)) * staggerDelay} duration={duration} easing={easing} initial={!shown.current ? 0 : initial.current} enterOnMount={mounted.current && shown.current} register={api => { apis.current[i] = api; }} onDone={onDone} animateText={animateText}>
                    {child}
                </StaggerItem>))}
        </Box>);
}
export const Stagger = forwardRef(InternalStagger);
