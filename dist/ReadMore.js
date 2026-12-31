import React, { useEffect, useRef, useState } from "react";
import { Platform, View } from "react-native";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { FadeOut } from "./utils/shared";
import { useThemeProps } from "./utils/useThemeProps";
import { libT } from "./utils/translate";
import { Text } from "./Text";
import { Pressable } from "./Pressable";
import { Box } from "./Box";
import { Icon } from "./Icon";
const FADE = 48;
let fadeId = 0;
export const ReadMore = (rawProps) => {
    const [{ children, numberOfLines = 3, maxHeight, fade, fadeColor = 'background', triggerPlacement = 'below', triggerAlign, showIcon = true, readMoreText, readLessText, collapsed, renderTrigger, showLess = true, defaultExpanded, expanded: controlled, onToggle, animated = true, duration = 250, _readMore, _trigger, _container, ...textProps }, theme] = useThemeProps('ReadMore', rawProps);
    const [internal, setInternal] = useState(!!defaultExpanded);
    const expanded = controlled ?? internal;
    const isText = (typeof children === 'string' || typeof children === 'number') && maxHeight == null;
    const byHeight = isText && Platform.OS === 'web';
    const inline = triggerPlacement === 'inline' && isText && !byHeight;
    const align = triggerAlign ?? (triggerPlacement === 'overlay' ? 'center' : 'left');
    const fadeGradient = useRef(`readMoreFade${fadeId++}`).current;
    const [fullH, setFullH] = useState(null);
    const [lines, setLines] = useState(null);
    const [limitedH, setLimitedH] = useState(null);
    const collapsedH = byHeight ? limitedH : isText
        ? (lines && lines.length >= numberOfLines ? lines[numberOfLines - 1].y + lines[numberOfLines - 1].height : null)
        : maxHeight ?? null;
    const overflows = collapsed != null || (isText && !byHeight
        ? !!lines && lines.length > numberOfLines
        : fullH != null && collapsedH != null && fullH > collapsedH + 1);
    const height = useSharedValue(collapsedH ?? 0);
    const heightStyle = useAnimatedStyle(() => ({ height: height.value }));
    const [target, setTarget] = useState(null);
    const [settled, setSettled] = useState(!expanded);
    const first = useRef(true);
    useEffect(() => {
        if (!overflows || fullH == null || collapsedH == null || collapsed != null)
            return;
        const to = expanded ? fullH : collapsedH;
        if (first.current || !animated) {
            first.current = false;
            height.value = to;
            setTarget(to);
            setSettled(!expanded);
            return;
        }
        if (expanded)
            setSettled(false);
        const collapsing = !expanded;
        height.value = withTiming(to, { duration, easing: Easing.out(Easing.cubic) }, finished => {
            'worklet';
            if (!finished)
                return;
            runOnJS(setTarget)(to);
            if (collapsing)
                runOnJS(setSettled)(true);
        });
    }, [expanded, fullH, collapsedH, overflows]);
    const toggle = () => {
        const next = !expanded;
        if (controlled === undefined)
            setInternal(next);
        onToggle?.(next);
    };
    const moreText = readMoreText ?? libT('readMore');
    const lessText = readLessText ?? libT('readLess');
    const measure = (limit) => (<Text {...textProps} numberOfLines={limit} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={[textProps.style, { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 }]} onLayout={byHeight ? e => (limit ? setLimitedH : setFullH)(Math.round(e.nativeEvent.layout.height)) : undefined} onTextLayout={byHeight ? undefined : e => {
            const ls = e.nativeEvent.lines;
            const last = ls[ls.length - 1];
            setLines(prev => prev && prev.length === ls.length && prev[prev.length - 1]?.y === last?.y ? prev : ls);
            if (last)
                setFullH(last.y + last.height);
        }}>
            {children}
        </Text>);
    const measureCopy = isText && <>{measure()}{byHeight && measure(numberOfLines)}</>;
    if (inline) {
        const link = (label) => (<Text color="primary.100" fontWeight="600" {..._readMore} onPress={toggle} accessibilityRole="button">{label}</Text>);
        let content = children;
        if (overflows && !expanded && lines) {
            const label = typeof moreText === 'string' ? moreText : libT('readMore');
            const start = lines.slice(0, numberOfLines - 1).map(l => l.text ?? '').join('');
            const lastLine = (lines[numberOfLines - 1]?.text ?? '').replace(/\s+$/, '');
            const room = Math.max(lastLine.length - label.length - 4, 0);
            content = <>{start}{lastLine.slice(0, room).replace(/\s+$/, '')}{'… '}{link(label)}</>;
        }
        else if (overflows && expanded && showLess) {
            content = <>{children}{' '}{link(lessText)}</>;
        }
        return (<Box {..._container}>
                {measureCopy}
                <Text {...textProps} numberOfLines={lines ? undefined : numberOfLines}>{content}</Text>
            </Box>);
    }
    const trigger = (floating) => {
        if (renderTrigger)
            return renderTrigger({ expanded, toggle });
        const pill = triggerPlacement === 'overlay';
        const color = _readMore?.color ?? (pill ? 'text' : 'primary.100');
        return (<Pressable onPress={toggle} accessibilityRole="button" accessibilityState={{ expanded }} hitSlop={8} flexDir="row" alignItems="center" gap={4} alignSelf={align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start'} mt={floating ? 0 : 1} _pressed={{ opacity: 0.6 }} {...(pill ? { bg: 'surface', borderWidth: 1, borderColor: 'border', rounded: 40, px: 3.5, py: 1.5, shadow: 2 } : null)} {..._trigger}>
                <Text color="primary.100" fontWeight="600" fontSize={pill ? 13 : textProps.fontSize} {...(pill ? { color: 'text' } : null)} {..._readMore}>
                    {expanded ? lessText : moreText}
                </Text>
                {showIcon && <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={14} color={color}/>}
            </Pressable>);
    };
    const content = isText
        ? <Text {...textProps} numberOfLines={((byHeight ? !overflows : !lines) || (!expanded && settled && !fade)) ? numberOfLines : undefined}>{children}</Text>
        : <View onLayout={e => { const h = Math.round(e.nativeEvent.layout.height); setFullH(prev => (prev === h ? prev : h)); }}>{children}</View>;
    const measured = overflows && fullH != null && collapsedH != null;
    const clip = collapsed != null
        ? null
        : measured
            ? [{ overflow: 'hidden', height: target ?? collapsedH }, heightStyle]
            : !isText && maxHeight != null ? { maxHeight, overflow: 'hidden' } : null;
    const showFade = fade && overflows && collapsed == null && !expanded;
    const floating = triggerPlacement === 'overlay' && overflows && !expanded;
    const fadeH = Math.min(FADE, collapsedH ?? FADE);
    const fadeHex = theme.colors?.[fadeColor] ?? fadeColor;
    return (<Box {..._container}>
            {measureCopy}
            {collapsed != null && !expanded
            ? collapsed
            : (<Animated.View style={clip}>
                        {content}
                        {showFade && <FadeOut id={fadeGradient} color={fadeHex} height={fadeH}/>}
                        {floating && (<View style={{ position: 'absolute', left: 0, right: 0, bottom: 6, paddingHorizontal: 4 }} pointerEvents="box-none">
                                {trigger(true)}
                            </View>)}
                    </Animated.View>)}
            {overflows && !floating && (expanded ? showLess : true) && trigger(false)}
        </Box>);
};
