import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Animated, PanResponder, StyleSheet, View } from "react-native";
import { Box } from "./Box";
import { Text } from "./Text";
import { Label } from "./Label";
import { useThemeProps } from "./utils/useThemeProps";
import { DEFAULT_PROPS } from "./utils/DEFAULT_PROPS";
const SIZES = { sm: { track: 4, thumb: 16 }, md: { track: 6, thumb: 22 }, lg: { track: 8, thumb: 28 } };
const SLIDER_VARIANTS = {
    default: {},
    filled: { _thumb: { bg: '__fill__' } },
    outline: { _thumb: { borderWidth: 2, borderColor: '__fill__', shadow: 'none' } },
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const Slider = forwardRef((rawProps, ref) => {
    const [{ value, defaultValue, range: rangeProp, min = 0, max = 100, step = 1, minDistance = 0, onChange, onChangeEnd, onChangeStart, disabled, colorScheme = 'primary', size = 'md', showValue = false, formatValue = v => String(v), marks, showMinMax, label, isRequired, showLabelValue, _label, _track, _fill, _thumb, _tooltip, _mark, variant: _variant, ...boxProps }, theme] = useThemeProps('Slider', rawProps, { variants: SLIDER_VARIANTS });
    const range = rangeProp ?? (Array.isArray(value ?? defaultValue));
    const color = (c) => (c ? theme.colors?.[c] ?? c : undefined);
    const fillColor = color(String(_fill?.bg ?? `${colorScheme}.100`));
    const { track: trackH, thumb: thumbSize } = SIZES[size] ?? SIZES.md;
    const snap = (v) => {
        const s = step > 0 ? Math.round((v - min) / step) * step + min : v;
        return clamp(Number(s.toFixed(10)), min, max);
    };
    const normalize = (v) => {
        if (Array.isArray(v)) {
            const a = snap(Math.min(v[0], v[1])), b = snap(Math.max(v[0], v[1]));
            return [a, Math.max(b, a)];
        }
        if (v == null)
            return range ? [min, max] : [snap(min), snap(min)];
        return [snap(v), snap(v)];
    };
    const out = (v) => (range ? [v[0], v[1]] : v[1]);
    const controlled = value !== undefined;
    const [vals, setVals] = useState(() => normalize(controlled ? value : defaultValue));
    const valsRef = useRef(vals);
    const [width, setWidth] = useState(0);
    const widthRef = useRef(0);
    const [dragging, setDragging] = useState(null);
    const pos = useRef([new Animated.Value(0), new Animated.Value(0)]).current;
    const toPx = (v) => (max === min ? 0 : ((v - min) / (max - min)) * widthRef.current);
    const place = (v) => { pos[0].setValue(toPx(v[0])); pos[1].setValue(toPx(v[1])); };
    const commit = (v) => { valsRef.current = v; setVals(v); place(v); };
    const frame = useRef(null);
    const scheduled = useRef(false);
    const live = useRef(false);
    const commitDrag = (v) => {
        valsRef.current = v;
        place(v);
        if (!live.current || scheduled.current)
            return;
        scheduled.current = true;
        frame.current = requestAnimationFrame(() => { scheduled.current = false; frame.current = null; setVals(valsRef.current); });
    };
    useEffect(() => () => { if (frame.current != null)
        cancelAnimationFrame(frame.current); }, []);
    const external = controlled ? JSON.stringify(normalize(value)) : null;
    const [released, setReleased] = useState(0);
    useEffect(() => { if (external && dragging == null)
        commit(JSON.parse(external)); }, [external, dragging, released]);
    useEffect(() => { place(valsRef.current); }, [width, min, max]);
    useImperativeHandle(ref, () => ({ setValue: v => commit(normalize(v)), getValue: () => out(valsRef.current) }));
    const live0 = showValue !== false || !!showLabelValue || !!marks;
    const latest = useRef({ onChange, onChangeEnd, onChangeStart, disabled, range, minDistance, controlled, live: live0 });
    latest.current = { onChange, onChangeEnd, onChangeStart, disabled, range, minDistance, controlled, live: live0 };
    const drag = useRef({ thumb: 1, startX: 0, start: [0, 0] });
    const end = () => {
        if (frame.current != null)
            cancelAnimationFrame(frame.current);
        frame.current = null;
        scheduled.current = false;
        setVals(valsRef.current);
        setDragging(null);
        setReleased(r => r + 1);
        latest.current.onChangeEnd?.(out(valsRef.current));
    };
    const valueAt = (x) => snap(min + (clamp(x, 0, widthRef.current) / (widthRef.current || 1)) * (max - min));
    const moveTo = (x) => {
        const { thumb } = drag.current;
        const cur = valsRef.current;
        let v = valueAt(x);
        let next;
        if (!latest.current.range)
            next = [v, v];
        else if (thumb === 0) {
            v = Math.min(v, cur[1] - latest.current.minDistance);
            next = [Math.max(min, v), cur[1]];
        }
        else {
            v = Math.max(v, cur[0] + latest.current.minDistance);
            next = [cur[0], Math.min(max, v)];
        }
        if (next[0] === cur[0] && next[1] === cur[1])
            return;
        commitDrag(next);
        latest.current.onChange?.(out(next));
    };
    const responder = useMemo(() => PanResponder.create({
        onStartShouldSetPanResponder: () => !latest.current.disabled,
        onMoveShouldSetPanResponder: (_, g) => !latest.current.disabled && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: e => {
            const x = e.nativeEvent.locationX - thumbSize / 2;
            const cur = valsRef.current;
            let thumb = 1;
            if (latest.current.range) {
                const d0 = Math.abs(toPx(cur[0]) - x), d1 = Math.abs(toPx(cur[1]) - x);
                thumb = d0 < d1 || (d0 === d1 && x < toPx(cur[0])) ? 0 : 1;
            }
            drag.current = { thumb, startX: x, start: cur };
            live.current = latest.current.live;
            setDragging(thumb);
            latest.current.onChangeStart?.(out(cur));
            moveTo(x);
        },
        onPanResponderMove: (_, g) => moveTo(drag.current.startX + g.dx),
        onPanResponderRelease: () => end(),
        onPanResponderTerminate: () => end(),
    }), [thumbSize, min, max, step, range]);
    const onLayout = (e) => {
        const w = Math.max(0, e.nativeEvent.layout.width - thumbSize);
        widthRef.current = w;
        setWidth(w);
    };
    const onAccessibilityAction = (e) => {
        const inc = step > 0 ? step : (max - min) / 20;
        const cur = valsRef.current[1];
        const v = snap(e.nativeEvent.actionName === 'increment' ? cur + inc : cur - inc);
        if (v === cur)
            return;
        const next = [v, v];
        commit(next);
        onChange?.(out(next));
        onChangeEnd?.(out(next));
    };
    const markList = useMemo(() => {
        if (!marks)
            return [];
        if (marks === true) {
            const n = step > 0 ? Math.floor((max - min) / step) : 0;
            return n > 0 && n <= 20 ? Array.from({ length: n + 1 }, (_, i) => ({ value: snap(min + i * step) })) : [];
        }
        return marks.map(m => (typeof m === 'number' ? { value: m } : m)).filter(m => m.value >= min && m.value <= max);
    }, [marks, min, max, step]);
    const track = StyleSheet.flatten(DEFAULT_PROPS({ bg: 'light.100', rounded: 40, ..._track }, theme));
    const fill = StyleSheet.flatten(DEFAULT_PROPS({ rounded: 40, ..._fill, bg: undefined }, theme));
    const thumbProps = { ..._thumb, bg: _thumb?.bg === '__fill__' ? fillColor : _thumb?.bg ?? 'white', borderColor: _thumb?.borderColor === '__fill__' ? fillColor : _thumb?.borderColor };
    const thumbStyle = StyleSheet.flatten(DEFAULT_PROPS({ shadow: disabled ? 'none' : 2, ...thumbProps }, theme));
    const tooltip = StyleSheet.flatten(DEFAULT_PROPS({ bg: 'text', rounded: 2, px: 2, py: 1, ..._tooltip }, theme));
    const tooltipText = _tooltip?._text;
    const height = Math.max(thumbSize, 32);
    const top = (height - trackH) / 2;
    const label0 = formatValue(vals[0]), label1 = formatValue(vals[1]);
    const renderThumb = (i) => {
        const show = showValue === true || (showValue === 'drag' && dragging === i);
        return (<Animated.View key={i} pointerEvents="none" style={{
                position: 'absolute', left: 0, top: (height - thumbSize) / 2, width: thumbSize, height: thumbSize,
                transform: [{ translateX: pos[i] }, { scale: dragging === i ? 1.12 : 1 }],
                zIndex: dragging === i ? 3 : 2,
            }}>
                <View style={[{ width: thumbSize, height: thumbSize, borderRadius: thumbSize / 2 }, thumbStyle]}/>
                {show && (<View style={{ position: 'absolute', bottom: thumbSize + 6, left: -40, right: -40, alignItems: 'center' }}>
                        <View style={tooltip}>
                            <Text fontSize={12} fontWeight="600" color="background" {...tooltipText}>{i === 0 ? label0 : label1}</Text>
                        </View>
                    </View>)}
            </Animated.View>);
    };
    const fillLeft = range ? pos[0] : 0;
    const fillWidth = range ? Animated.subtract(pos[1], pos[0]) : pos[1];
    return (<Box opacity={disabled ? 0.5 : 1} {...boxProps}>
            {(label || showLabelValue) && (<Box flexDir="row" alignItems="center" mb={showValue === true ? 6 : 1}>
                    <Box flex={1}>{label ? <Label isRequired={isRequired} {..._label}>{label}</Label> : null}</Box>
                    {showLabelValue && <Text fontWeight="600" fontSize={13} color="text.muted">{range ? `${label0} – ${label1}` : label1}</Text>}
                </Box>)}
            {!label && !showLabelValue && showValue === true && <Box h={6}/>}
            <View {...responder.panHandlers} onLayout={onLayout} style={{ height, justifyContent: 'center' }} accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} accessibilityValue={range ? { text: `${label0} – ${label1}` } : { min, max, now: vals[1], text: label1 }} accessibilityActions={range ? undefined : [{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={range ? undefined : onAccessibilityAction}>
                <View pointerEvents="none" style={[{ position: 'absolute', left: thumbSize / 2, right: thumbSize / 2, top, height: trackH }, track]}/>
                <Animated.View pointerEvents="none" style={[{
                position: 'absolute', top, height: trackH, left: thumbSize / 2, width: fillWidth, backgroundColor: fillColor,
                transform: [{ translateX: fillLeft }],
            }, fill]}/>
                {markList.map(m => (<View key={m.value} pointerEvents="none" style={{
                position: 'absolute', top: top + trackH / 2 - 2, width: 4, height: 4, borderRadius: 2,
                left: thumbSize / 2 + toPx(m.value) - 2,
                backgroundColor: (range ? m.value >= vals[0] && m.value <= vals[1] : m.value <= vals[1]) ? 'rgba(255,255,255,0.7)' : color('silver.100'),
            }}/>))}
                {range && renderThumb(0)}
                {renderThumb(1)}
            </View>
            {(showMinMax || markList.some(m => m.label != null)) && (<View style={{ height: 18, marginHorizontal: thumbSize / 2 }}>
                    {showMinMax && <Text variant="caption" position="absolute" left={0} {..._mark}>{formatValue(min)}</Text>}
                    {showMinMax && <Text variant="caption" position="absolute" right={0} {..._mark}>{formatValue(max)}</Text>}
                    {markList.filter(m => m.label != null).map(m => (<View key={m.value} style={{ position: 'absolute', left: toPx(m.value) - 40, width: 80, alignItems: 'center' }}>
                            <Text variant="caption" {..._mark}>{m.label}</Text>
                        </View>))}
                </View>)}
        </Box>);
});
