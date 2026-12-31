import { onBack } from "./utils/back";
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Animated, Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DEFAULT_PROPS } from "./utils/DEFAULT_PROPS";
import { useThemeProps } from "./utils/useThemeProps";
import { addTapListener } from "./utils/touches";
import { libT } from "./utils/translate";
import { hasMouse } from "./utils/pointer";
import { Portal } from "./Portal";
import { Pressable } from "./Pressable";
import { Text } from "./Text";
const GAP = 6;
const EDGE = 8;
const ARROW = 6;
const TOOLTIP_DEFAULTS = {
    bg: 'text',
    px: 2.5,
    py: 1.5,
    rounded: 1.5,
    maxW: 260,
    shadow: 2,
    placement: 'top',
    openOn: 'press',
    duration: 3000,
    hasArrow: true,
};
function Bubble({ trigger, placement, hasArrow, relative, style, animation, onReady, children }) {
    const window = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const [size, setSize] = useState({ w: 0, h: 0 });
    const sized = size.w > 0;
    const needed = size.h + GAP;
    const spaceAbove = trigger.y - insets.top - EDGE;
    const spaceBelow = window.height - insets.bottom - EDGE - (trigger.y + trigger.height);
    const side = placement === 'top'
        ? (spaceAbove < needed && spaceBelow > spaceAbove ? 'bottom' : 'top')
        : (spaceBelow < needed && spaceAbove > spaceBelow ? 'top' : 'bottom');
    const center = trigger.x + trigger.width / 2;
    const left = Math.min(Math.max(center - size.w / 2, insets.left + EDGE), Math.max(window.width - insets.right - size.w - EDGE, insets.left + EDGE));
    const strip = relative
        ? side === 'top'
            ? { left: -trigger.x, width: window.width, bottom: trigger.height + GAP }
            : { left: -trigger.x, width: window.width, top: trigger.height + GAP }
        : side === 'top'
            ? { left: 0, width: window.width, bottom: window.height - trigger.y + GAP }
            : { left: 0, width: window.width, top: trigger.y + trigger.height + GAP };
    const radius = Number(style.borderRadius) || 0;
    const minArrow = Math.max(radius, 4);
    const arrowLeft = Math.min(Math.max(center - left - ARROW, minArrow), Math.max(size.w - ARROW * 2 - minArrow, minArrow));
    const bg = style.backgroundColor ?? '#000';
    const maxWidth = Math.min(Number(style.maxWidth) || Infinity, window.width - insets.left - insets.right - EDGE * 2);
    useEffect(() => { if (sized)
        onReady(); }, [sized]);
    const arrow = hasArrow && (<View style={{
            marginLeft: arrowLeft,
            width: 0,
            height: 0,
            borderLeftWidth: ARROW,
            borderRightWidth: ARROW,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            ...(side === 'top'
                ? { borderTopWidth: ARROW, borderTopColor: bg }
                : { borderBottomWidth: ARROW, borderBottomColor: bg }),
        }}/>);
    return (<Animated.View pointerEvents="none" style={{
            position: 'absolute',
            ...strip,
            alignItems: 'flex-start',
            zIndex: 1000,
            elevation: 1000,
            opacity: sized ? animation : 0,
            transform: [{ translateY: animation.interpolate({ inputRange: [0, 1], outputRange: [side === 'top' ? 4 : -4, 0] }) }],
        }}>
            <View accessibilityRole="text" style={{ marginLeft: sized ? left : 0, maxWidth, alignItems: 'flex-start' }} onLayout={e => {
            const { width: w, height: h } = e.nativeEvent.layout;
            if (Math.round(w) !== Math.round(size.w) || Math.round(h) !== Math.round(size.h))
                setSize({ w, h });
        }}>
                {side === 'bottom' && arrow}
                <View style={[style, { maxWidth }]}>{children}</View>
                {side === 'top' && arrow}
            </View>
        </Animated.View>);
}
export const Tooltip = forwardRef((rawProps, ref) => {
    const [{ label, children, placement, openOn, duration, isOpen: controlled, defaultOpen, onOpenChange, hasArrow, disabled, _text, _trigger, style, mode, variant: _variant, ...props }, theme] = useThemeProps('Tooltip', rawProps, { defaults: TOOLTIP_DEFAULTS });
    const [internal, setInternal] = useState(!!defaultOpen);
    const open = controlled ?? internal;
    const [mounted, setMounted] = useState(open);
    const [layout, setLayout] = useState(null);
    const animation = useRef(new Animated.Value(0)).current;
    const triggerRef = useRef(null);
    const hovering = useRef(false);
    const openRef = useRef(open);
    openRef.current = open;
    const onChangeRef = useRef(onOpenChange);
    onChangeRef.current = onOpenChange;
    const layoutRef = useRef(layout);
    layoutRef.current = layout;
    const setOpen = useCallback((v) => {
        if (v === openRef.current)
            return;
        if (controlled === undefined)
            setInternal(v);
        onChangeRef.current?.(v);
    }, [controlled]);
    const measure = () => {
        const node = triggerRef.current;
        if (!node?.measure)
            return setLayout({ x: 0, y: 0, width: 0, height: 0 });
        node.measure((_x, _y, width, height, pageX, pageY) => setLayout(prev => prev && Math.abs(prev.x - pageX) < 1 && Math.abs(prev.y - pageY) < 1
            && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1
            ? prev : { x: pageX, y: pageY, width, height }));
    };
    useEffect(() => {
        if (open) {
            setLayout(null);
            setMounted(true);
            measure();
            const timer = setInterval(measure, 100);
            return () => clearInterval(timer);
        }
        Animated.timing(animation, { toValue: 0, duration: 100, useNativeDriver: true })
            .start(({ finished }) => { if (finished && !openRef.current)
            setMounted(false); });
    }, [open]);
    useEffect(() => {
        if (!open || !duration)
            return;
        const timer = setTimeout(() => { if (!hovering.current)
            setOpen(false); }, duration);
        return () => clearTimeout(timer);
    }, [open, duration]);
    useEffect(() => {
        if (!open)
            return;
        return addTapListener(({ pageX, pageY }) => {
            const l = layoutRef.current;
            const inTrigger = l && pageX >= l.x && pageX <= l.x + l.width && pageY >= l.y && pageY <= l.y + l.height;
            if (!inTrigger)
                setOpen(false);
        });
    }, [open]);
    useEffect(() => {
        if (!open)
            return;
        const sub = onBack(() => {
            if (!openRef.current)
                return false;
            setOpen(false);
            return true;
        });
        return () => sub.remove();
    }, [open]);
    const show = useCallback(() => { if (!disabled)
        setOpen(true); }, [disabled, setOpen]);
    const hide = useCallback(() => setOpen(false), [setOpen]);
    const toggle = useCallback(() => (openRef.current && !hovering.current ? hide() : show()), [show, hide]);
    useImperativeHandle(ref, () => ({ open: show, close: hide, toggle, isOpen: () => openRef.current }), [show, hide, toggle]);
    const bubbleStyle = StyleSheet.flatten([style, ...DEFAULT_PROPS(props, theme)]);
    const triggerProps = { onPress: toggle, onLongPress: show, open: show, close: hide, isOpen: open };
    const label_ = typeof label === 'string' || typeof label === 'number'
        ? <Text color="background" fontSize={13} {..._text}>{label}</Text>
        : label;
    const relative = mode === 'absolute';
    const bubble = mounted && layout && (<Bubble trigger={layout} placement={placement ?? 'top'} hasArrow={hasArrow !== false} relative={relative} style={bubbleStyle} animation={animation} onReady={() => {
            if (openRef.current)
                Animated.timing(animation, { toValue: 1, duration: 120, useNativeDriver: true }).start();
        }}>
            {label_}
        </Bubble>);
    return (<>
            
            <View ref={triggerRef} collapsable={false} {...(Platform.OS === 'web' ? {
        onMouseEnter: () => { if (hasMouse()) {
            hovering.current = true;
            show();
        } },
        onMouseLeave: () => { if (hovering.current) {
            hovering.current = false;
            hide();
        } },
    } : null)} style={[StyleSheet.flatten(DEFAULT_PROPS(_trigger || {}, theme)), relative && mounted && { zIndex: 1000, elevation: 1000 }]}>
                {typeof children === 'function'
            ? children(triggerProps)
            : (<Pressable accessibilityHint={typeof label === 'string' ? label : libT('tooltipHint')} {...(openOn === 'longPress' ? { onLongPress: show } : { onPress: toggle })}>
                            {children}
                        </Pressable>)}
                {relative && bubble}
            </View>
            {!relative && mounted && (<Portal>
                    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">{bubble}</View>
                </Portal>)}
        </>);
});
Tooltip.displayName = 'Tooltip';
