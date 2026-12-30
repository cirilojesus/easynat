import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Svg, { Polygon } from "react-native-svg";
import { DEFAULT_PROPS } from "./utils/DEFAULT_PROPS";
import { useThemeProps } from "./utils/useThemeProps";
import { libT } from "./utils/translate";
import { Pressable } from "./Pressable";
import { Text } from "./Text";
import { Icon } from "./Icon";
import { Menu } from "./Menu";
const TIP = 12;
const ArrowSegment = ({ color, first, children }) => {
    const [size, setSize] = useState({ w: 0, h: 0 });
    const { w, h } = size;
    const points = first
        ? `0,0 ${w - TIP},0 ${w},${h / 2} ${w - TIP},${h} 0,${h}`
        : `0,0 ${w - TIP},0 ${w},${h / 2} ${w - TIP},${h} 0,${h} ${TIP},${h / 2}`;
    return (<View style={{ flexShrink: 1, minWidth: 0, marginLeft: first ? 0 : -TIP + 3, paddingLeft: first ? 12 : TIP + 8, paddingRight: TIP + 8, paddingVertical: 8, justifyContent: 'center' }} onLayout={e => {
            const { width, height } = e.nativeEvent.layout;
            if (Math.round(width) !== Math.round(w) || Math.round(height) !== Math.round(h))
                setSize({ w: width, h: height });
        }}>
            {w > 0 && (<Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
                    <Polygon points={points} fill={color}/>
                </Svg>)}
            {children}
        </View>);
};
const textOf = (label, fallback) => typeof label === 'string' || typeof label === 'number' ? label : fallback;
export const Breadcrumbs = (rawProps) => {
    const [{ items = [], variant = 'text', colorScheme = 'primary', separator = 'chevron', maxItems, scrollable, startContent, endContent, _item, _text, _current, _separator, _menu, style, ...props }, theme] = useThemeProps('Breadcrumbs', rawProps);
    const color = (scheme, tone) => theme.colors?.[`${scheme ?? colorScheme}.${tone}`] ?? theme.colors?.[`primary.${tone}`] ?? '#4F46E5';
    const last = items.length - 1;
    const collapse = maxItems != null && maxItems >= 2 && items.length > maxItems;
    const tail = collapse ? items.length - (maxItems - 1) : 1;
    const entries = collapse
        ? [
            { kind: 'item', item: items[0], index: 0 },
            { kind: 'ellipsis', hidden: items.slice(1, tail).map((item, i) => ({ item, index: i + 1 })) },
            ...items.slice(tail).map((item, i) => ({ kind: 'item', item, index: tail + i })),
        ]
        : items.map((item, index) => ({ kind: 'item', item, index }));
    const sep = separator === 'chevron'
        ? <Icon name="chevron-right" size={14} color="text.subtle"/>
        : separator === 'slash' || typeof separator === 'string' || typeof separator === 'number'
            ? <Text color="text.subtle" fontSize={13} {..._separator}>{separator === 'slash' ? '/' : separator}</Text>
            : separator;
    const label = (item, current, pressable) => {
        if (typeof item.label !== 'string' && typeof item.label !== 'number')
            return item.label;
        const base = { fontSize: 13, numberOfLines: 1 };
        const cur = current ? _current : undefined;
        if (variant === 'arrows')
            return <Text {...base} color="white" fontWeight={current ? '700' : '500'} {..._text} {...cur}>{item.label}</Text>;
        if (variant === 'chips')
            return <Text {...base} color={color(item.colorScheme, '200')} fontWeight={current ? '700' : '600'} {..._text} {...cur}>{item.label}</Text>;
        if (current)
            return <Text {...base} color="text" fontWeight="600" {..._text} {...cur}>{item.label}</Text>;
        return (<Text {...base} color={pressable ? color(item.colorScheme, '100') : 'text.muted'} textDecorationLine={variant === 'underline' && pressable ? 'underline' : 'none'} {..._text}>
                {item.label}
            </Text>);
    };
    const body = (item, index, current, pressable, open = false) => {
        const inner = (<View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 }}>
                {item.icon}
                {label(item, current, pressable)}
                {!!item.options?.length && (<Icon name={open ? 'chevron-up' : 'chevron-down'} size={13} color={variant === 'arrows' ? 'white' : variant === 'chips' ? color(item.colorScheme, '200') : 'text.subtle'}/>)}
            </View>);
        if (variant === 'arrows') {
            return <ArrowSegment first={index === 0} color={color(item.colorScheme, current ? '200' : '100')}>{inner}</ArrowSegment>;
        }
        if (variant === 'chips') {
            return (<View style={{ backgroundColor: color(item.colorScheme, '50'), borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 }}>
                    {inner}
                </View>);
        }
        return <View style={{ paddingHorizontal: 4, paddingVertical: 2 }}>{inner}</View>;
    };
    const shrink = variant === 'arrows' ? { flexShrink: 1, minWidth: 0 } : null;
    const menuItems = (opts) => opts.map((o, i) => (<Menu.Item key={o.key ?? i} label={o.label} icon={o.icon} disabled={o.disabled} onPress={o.onPress} _text={o.selected ? { color: 'primary.100', fontWeight: '600' } : { color: 'text' }}/>));
    const renderEntry = (entry) => {
        if (entry.kind === 'ellipsis') {
            return (<Menu key="ellipsis" {..._menu} _trigger={{ ...shrink, ..._menu?._trigger }} trigger={t => (<Pressable onPress={t.onPress} accessibilityRole="button" accessibilityLabel="…" rounded={1} style={shrink} _pressed={{ opacity: 0.6 }} {..._item}>
                        {variant === 'arrows'
                        ? <ArrowSegment first={false} color={color(undefined, '100')}><Text color="white" fontWeight="700">…</Text></ArrowSegment>
                        : <View style={{ paddingHorizontal: 4, paddingVertical: 2 }}><Icon name="more-horizontal" size={16} color={color(undefined, '100')}/></View>}
                    </Pressable>)}>
                    {menuItems(entry.hidden.map(({ item, index }) => ({
                    key: item.key ?? index, label: textOf(item.label, index + 1), icon: item.icon, onPress: item.onPress, disabled: item.disabled,
                })))}
                </Menu>);
        }
        const { item, index } = entry;
        const current = index === last;
        const key = item.key ?? index;
        if (item.options?.length) {
            return (<Menu key={key} {..._menu} _trigger={{ ...shrink, ..._menu?._trigger }} trigger={t => (<Pressable onPress={t.onPress} disabled={item.disabled} accessibilityRole="button" accessibilityState={{ expanded: t.isOpen }} style={shrink} _pressed={{ opacity: 0.6 }} rounded={1} {..._item}>
                        {body(item, index, current, true, t.isOpen)}
                    </Pressable>)}>
                    {menuItems(item.options)}
                </Menu>);
        }
        const pressable = !current && !!item.onPress;
        if (!pressable)
            return <View key={key} accessibilityRole="text" style={shrink}>{body(item, index, current, false)}</View>;
        return (<Pressable key={key} onPress={item.onPress} disabled={item.disabled} accessibilityRole="link" rounded={1} style={shrink} _pressed={{ opacity: 0.6 }} {..._item}>
                {body(item, index, current, true)}
            </Pressable>);
    };
    const children = entries.flatMap((entry, i) => i === 0 || variant === 'arrows'
        ? [renderEntry(entry)]
        : [<View key={'sep' + i} style={{ marginHorizontal: variant === 'chips' ? 4 : 2 }}>{sep}</View>, renderEntry(entry)]);
    const rowStyle = StyleSheet.flatten([
        { flexDirection: 'row', alignItems: 'center', flexWrap: scrollable || variant === 'arrows' ? 'nowrap' : 'wrap', rowGap: 4 },
        style,
        ...DEFAULT_PROPS(props, theme),
    ]);
    const route = scrollable
        ? <EndScroll>{children}</EndScroll>
        : startContent != null || endContent != null
            ? <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', flexShrink: 1, rowGap: 4 }}>{children}</View>
            : children;
    const framed = startContent != null || endContent != null;
    return (<View accessibilityLabel={libT('breadcrumbs')} {...props} style={[rowStyle, framed && { flexWrap: 'nowrap', gap: 8 }]}>
            {startContent}
            {route}
            {endContent}
        </View>);
};
const EndScroll = ({ children }) => {
    const ref = React.useRef(null);
    return (<ScrollView horizontal ref={ref} showsHorizontalScrollIndicator={false} onContentSizeChange={() => ref.current?.scrollToEnd?.({ animated: false })} contentContainerStyle={{ flexDirection: 'row', alignItems: 'center' }} style={{ flexShrink: 1 }}>
            {children}
        </ScrollView>);
};
