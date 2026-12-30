import { onBack } from "./utils/back";
import React, { useRef, useState, forwardRef, useImperativeHandle, useCallback, useEffect, useMemo, } from "react";
import { StyleSheet, Animated, View, useWindowDimensions, } from "react-native";
import { DEFAULT_PROPS } from "./utils/DEFAULT_PROPS";
import { Pressable } from "./Pressable";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Portal } from "./Portal";
import { FlatList } from "./FlatList";
import { Button } from "./Button";
import { useKeyboardHeight } from "./utils/keyboard";
import { useThemeProps } from "./utils/useThemeProps";
import { Box } from "./Box";
import { Text } from "./Text";
const MARGIN_KEYS = ['margin', 'marginHorizontal', 'marginVertical', 'marginLeft', 'marginRight', 'marginTop', 'marginBottom',
    'marginStart', 'marginEnd'];
const marginsToOffset = (style) => {
    const s = { ...style };
    const m = {};
    MARGIN_KEYS.forEach(k => { m[k] = s[k]; delete s[k]; });
    const num = (...vals) => { const v = vals.find(x => x !== undefined); return typeof v === 'number' ? v : 0; };
    const left = num(m.marginLeft, m.marginStart, m.marginHorizontal, m.margin);
    const right = num(m.marginRight, m.marginEnd, m.marginHorizontal, m.margin);
    const top = num(m.marginTop, m.marginVertical, m.margin);
    const bottom = num(m.marginBottom, m.marginVertical, m.margin);
    return { style: s, offset: { x: left - right, y: top - bottom } };
};
const MenuItem = () => null;
MenuItem.displayName = "MenuItem";
const MenuDivider = (props) => {
    const menu = React.useContext(MenuContext);
    return <Box style={{ height: StyleSheet.hairlineWidth }} bg="light.200" my={1} {...menu?._divider} {...props}/>;
};
MenuDivider.displayName = "MenuDivider";
const MenuGroup = () => null;
MenuGroup.displayName = "MenuGroup";
const MenuGroupTitle = ({ title, _title }) => {
    const menu = React.useContext(MenuContext);
    return typeof title === 'string' || typeof title === 'number'
        ? <Text px={2.5} pt={2} pb={1} fontSize={12} color="silver" {...menu?._groupTitle} {..._title}>{title}</Text>
        : <>{title}</>;
};
const flattenItems = (children, prefix = '') => React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement(child))
        return [];
    const key = prefix + String(child.key);
    if (child.type === MenuGroup) {
        const { title, _title, children: groupChildren } = child.props;
        return [<MenuGroupTitle key={key + ':title'} title={title} _title={_title}/>, ...flattenItems(groupChildren, key + '/')];
    }
    return [prefix ? React.cloneElement(child, { key }) : child];
});
const GAP = 4;
const EDGE = 8;
const MIN_SPACE = 160;
function MenuContent({ triggerLayout, positioned, placement, menuDir, useTriggerWidth, fixedPlacement, animation, style, offset: shift, onReady, children }) {
    const window = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const keyboardHeight = useKeyboardHeight();
    const [menuSize, setMenuSize] = useState({ w: 0, h: 0 });
    const width = useTriggerWidth ? triggerLayout.width : menuSize.w;
    const minLeft = insets.left + EDGE;
    const maxRight = window.width - insets.right - EDGE;
    const clampLeft = (x) => Math.min(Math.max(x, minLeft), Math.max(maxRight - width, minLeft));
    const spaceBelow = window.height - keyboardHeight - insets.bottom - (triggerLayout.y + triggerLayout.height) - GAP - EDGE;
    const spaceAbove = triggerLayout.y - insets.top - GAP - EDGE;
    let position;
    let offset;
    if (placement === 'right' || placement === 'left') {
        const spaceRight = maxRight - (triggerLayout.x + triggerLayout.width) - GAP;
        const spaceLeft = triggerLayout.x - GAP - minLeft;
        const side = fixedPlacement ? placement : placement === 'right'
            ? (spaceRight < width && spaceLeft > spaceRight ? 'left' : 'right')
            : (spaceLeft < width && spaceRight > spaceLeft ? 'right' : 'left');
        const x = (side === 'right' ? triggerLayout.x + triggerLayout.width + GAP : triggerLayout.x - width - GAP) + shift.x;
        const minTop = insets.top + EDGE;
        const bottomLimit = window.height - keyboardHeight - insets.bottom - EDGE;
        const top = Math.max(Math.min(triggerLayout.y + shift.y, bottomLimit - menuSize.h), minTop);
        position = { left: clampLeft(x), top, maxHeight: bottomLimit - minTop };
        offset = { translateX: animation.interpolate({ inputRange: [0, 1], outputRange: [side === 'right' ? -6 : 6, 0] }) };
    }
    else {
        const side = fixedPlacement ? placement : placement === 'bottom'
            ? (spaceBelow < MIN_SPACE && spaceAbove > spaceBelow ? 'top' : 'bottom')
            : (spaceAbove < MIN_SPACE && spaceBelow > spaceAbove ? 'bottom' : 'top');
        const desiredLeft = (menuDir === 'left' ? triggerLayout.x : triggerLayout.x + triggerLayout.width - width) + shift.x;
        if (side === 'bottom') {
            const top = Math.max(triggerLayout.y + triggerLayout.height + GAP + shift.y, insets.top + EDGE);
            position = { left: clampLeft(desiredLeft), top, maxHeight: Math.max(spaceBelow - (top - (triggerLayout.y + triggerLayout.height + GAP)), 0) };
        }
        else {
            const minBottom = (keyboardHeight || insets.bottom) + EDGE;
            const bottom = Math.max(window.height - triggerLayout.y + GAP - shift.y, minBottom);
            position = { left: clampLeft(desiredLeft), bottom, maxHeight: Math.max(window.height - bottom - insets.top - EDGE, 0) };
        }
        offset = { translateY: animation.interpolate({ inputRange: [0, 1], outputRange: [side === 'bottom' ? -6 : 6, 0] }) };
    }
    const sized = menuSize.w > 0;
    if (!sized)
        position = { left: 0, top: 0 };
    useEffect(() => {
        if (positioned && sized)
            onReady();
    }, [positioned, sized]);
    return (<Animated.View accessibilityRole="menu" onLayout={e => {
            const { width: w, height: hgt } = e.nativeEvent.layout;
            if (Math.round(w) !== Math.round(menuSize.w) || Math.round(hgt) !== Math.round(menuSize.h))
                setMenuSize({ w, h: hgt });
        }} style={[
            style,
            {
                position: 'absolute',
                ...position,
                width: useTriggerWidth ? triggerLayout.width : style.width,
                maxWidth: window.width - EDGE * 2,
                opacity: positioned && sized ? animation : 0,
                transform: [offset],
            },
        ]}>
            {children}
        </Animated.View>);
}
const MenuContext = React.createContext(null);
const MENU_DEFAULTS = {
    shadow: 3,
    borderWidth: 1,
    borderColor: "border",
    bg: "surface",
    py: 2,
    rounded: 2,
    backdrop: true,
    placement: "bottom",
    menuDir: "left",
};
function InternalMenu(rawProps, ref) {
    const [{ trigger, children, style, defaultOpen, placement, menuDir, data, renderItem, variant: _variant, ...combinedProps }, theme] = useThemeProps('Menu', rawProps, { defaults: MENU_DEFAULTS });
    const parentMenu = React.useContext(MenuContext);
    const [status, setStatus] = useState(defaultOpen ? 'open' : 'closed');
    const [layout, setLayout] = useState(null);
    const animation = useRef(new Animated.Value(defaultOpen ? 1 : 0)).current;
    const triggerRef = useRef(null);
    const isOpen = useRef(!!defaultOpen);
    const pending = useRef(defaultOpen ? 'notify' : null);
    const propsRef = useRef(combinedProps);
    propsRef.current = combinedProps;
    const styles = DEFAULT_PROPS(combinedProps, theme);
    const { style: contentStyle, offset } = marginsToOffset(StyleSheet.flatten([style, ...styles]));
    const animate = useCallback((toValue, callBack) => {
        Animated.timing(animation, {
            toValue,
            duration: propsRef.current.duration ?? 150,
            useNativeDriver: true,
        }).start(({ finished }) => finished && callBack?.());
    }, []);
    const onContentReady = () => {
        const action = pending.current;
        if (!action)
            return;
        pending.current = null;
        if (action === 'notify')
            isOpen.current && propsRef.current.onOpen?.();
        else
            animate(1, () => isOpen.current && propsRef.current.onOpen?.());
    };
    const measureTrigger = () => {
        const node = triggerRef.current;
        const done = (l) => setLayout(prev => prev && Math.abs(prev.x - l.x) < 1 && Math.abs(prev.y - l.y) < 1
            && Math.abs(prev.width - l.width) < 1 && Math.abs(prev.height - l.height) < 1 ? prev : l);
        if (!node?.measure)
            return done({ x: 0, y: 0, width: 0, height: 0 });
        node.measure((_x, _y, width, height, pageX, pageY) => done({ x: pageX, y: pageY, width, height }));
    };
    const open = useCallback(() => {
        if (isOpen.current)
            return;
        isOpen.current = true;
        pending.current = 'animate';
        setLayout(null);
        setStatus('open');
        measureTrigger();
    }, []);
    const close = useCallback(() => {
        if (!isOpen.current)
            return;
        isOpen.current = false;
        pending.current = null;
        setStatus('closing');
        propsRef.current.onClose?.();
        animate(0, () => {
            if (!isOpen.current)
                setStatus('closed');
        });
    }, []);
    const toggle = useCallback(() => (isOpen.current ? close() : open()), []);
    const closeAll = useCallback(() => {
        close();
        parentMenu?.closeAll();
    }, [parentMenu]);
    useEffect(() => {
        if (status !== 'open')
            return;
        const timer = setInterval(() => isOpen.current && measureTrigger(), 100);
        return () => clearInterval(timer);
    }, [status]);
    useEffect(() => {
        if (defaultOpen)
            measureTrigger();
    }, []);
    const mounted = status !== 'closed';
    useEffect(() => {
        if (!mounted)
            return;
        const sub = onBack(() => {
            if (!isOpen.current)
                return false;
            close();
            return true;
        });
        return () => sub.remove();
    }, [mounted]);
    useImperativeHandle(ref, () => ({ open, close, toggle, isOpen: () => isOpen.current }), []);
    const renderItemDefault = ({ item }) => {
        if (item?.type !== MenuItem)
            return item;
        const { label, value: _value, closeOnSelect, ...buttonProps } = item.props;
        return (<Button children={label} variant={"ghost"} _text={{ color: 'text' }} rounded={0} justifyContent="flex-start" accessibilityRole="menuitem" accessibilityState={{ disabled: !!buttonProps.disabled }} {...buttonProps} onPress={(e) => {
                buttonProps.onPress?.(e);
                if (closeOnSelect ?? combinedProps.closeOnSelect ?? true)
                    closeAll();
            }}/>);
    };
    const items = data || flattenItems(children);
    const contextValue = useMemo(() => ({ closeAll, _divider: combinedProps._divider, _groupTitle: combinedProps._groupTitle }), [closeAll, combinedProps._divider, combinedProps._groupTitle]);
    const { emptyContent } = combinedProps;
    const renderFlatListItem = renderItem
        ? (info) => renderItem({ ...info, close })
        : renderItemDefault;
    return (<>
            
            <View ref={triggerRef} collapsable={false} style={StyleSheet.flatten(DEFAULT_PROPS(combinedProps._trigger || {}, theme))}>
                {trigger?.({ onPress: toggle, open, close, isOpen: status === 'open' })}
            </View>
            
            {mounted && (items.length > 0 || emptyContent != null) && (<Portal>
                    
                    <MenuContext.Provider value={contextValue}>
                        <View style={StyleSheet.absoluteFill} pointerEvents={"box-none"}>
                            {combinedProps.backdrop && <Pressable onPress={() => combinedProps.backdrop != 'static' && close()} flex={1}/>}
                            <MenuContent triggerLayout={layout ?? { x: 0, y: 0, width: 0, height: 0 }} positioned={layout !== null} placement={placement} menuDir={menuDir} useTriggerWidth={combinedProps.useTriggerWidth} animation={animation} style={contentStyle} offset={offset} onReady={onContentReady} fixedPlacement={combinedProps.fixedPlacement}>
                                <FlatList initialNumToRender={15} maxToRenderPerBatch={10} windowSize={10} nestedScrollEnabled keyboardShouldPersistTaps={"handled"} ListEmptyComponent={emptyContent} {...combinedProps._contentStyle} data={items} renderItem={renderFlatListItem}/>
                            </MenuContent>
                        </View>
                    </MenuContext.Provider>
                </Portal>)}
        </>);
}
const MenuBase = forwardRef(InternalMenu);
MenuBase.Item = MenuItem;
MenuBase.Divider = MenuDivider;
MenuBase.Group = MenuGroup;
export const Menu = MenuBase;
