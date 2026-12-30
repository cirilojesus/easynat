import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState, } from 'react';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, } from 'react-native-reanimated';
import { Box } from './Box';
import { Icon } from './Icon';
import { mergeProps, useThemeProps } from './utils/useThemeProps';
const RotatingIcon = ({ progress, icon, ...iconProps }) => {
    const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${progress.value * 180}deg` }] }));
    return (<Animated.View style={style}>
            {icon ? React.cloneElement(icon, { ...iconProps, ...icon.props }) : <Icon name="chevron-down" {...iconProps}/>}
        </Animated.View>);
};
const TRIGGER_DEFAULTS = {
    p: 2.5,
    borderWidth: 1,
    borderColor: 'light.100',
    rounded: 1,
    flexDir: 'row',
    justifyContent: 'space-between',
};
function InternalCollapse(rawProps, ref) {
    const [{ trigger, defaultOpen, isOpen: controlledOpen, onChange, onOpen, onClose, duration = 250, lazy, disabled, icon, variant: _variant, _trigger, _open, _contentStyle, children, ...props }] = useThemeProps('Collapse', rawProps);
    const controlled = controlledOpen !== undefined;
    const [innerOpen, setInnerOpen] = useState(!!defaultOpen);
    const open = controlled ? !!controlledOpen : innerOpen;
    const [mounted, setMounted] = useState(!lazy || open);
    const progress = useSharedValue(open ? 1 : 0);
    const contentHeight = useSharedValue(0);
    const callbacks = useRef({ onChange, onOpen, onClose });
    callbacks.current = { onChange, onOpen, onClose };
    const openRef = useRef(open);
    openRef.current = open;
    const first = useRef(true);
    useEffect(() => {
        if (open)
            setMounted(true);
        if (first.current) {
            first.current = false;
            return;
        }
        progress.value = withTiming(open ? 1 : 0, { duration });
        const timer = setTimeout(() => (open ? callbacks.current.onOpen : callbacks.current.onClose)?.(), duration);
        return () => clearTimeout(timer);
    }, [open]);
    const setOpen = (next) => {
        if (next === openRef.current)
            return;
        if (!controlled)
            setInnerOpen(next);
        callbacks.current.onChange?.(next);
    };
    useImperativeHandle(ref, () => ({
        open: () => setOpen(true),
        close: () => setOpen(false),
        toggle: () => setOpen(!openRef.current),
        isOpen: () => openRef.current,
    }), [controlled]);
    const bodyStyle = useAnimatedStyle(() => ({
        height: progress.value * contentHeight.value,
        overflow: 'hidden',
    }));
    const triggerProps = mergeProps(TRIGGER_DEFAULTS, _trigger, open && _open);
    return (<Box {...props}>
            {trigger({
            ...triggerProps,
            isOpen: open,
            disabled,
            accessibilityRole: 'button',
            accessibilityState: { expanded: open, disabled: !!disabled },
            iconRight: icon === false ? undefined : <RotatingIcon progress={progress} icon={icon || undefined}/>,
            onPress: () => !disabled && setOpen(!openRef.current),
        })}

            
            
            <Animated.View style={bodyStyle}>
                <Box onLayout={e => (contentHeight.value = e.nativeEvent.layout.height)} position="absolute" w="100%" {..._contentStyle}>
                    {mounted ? children : null}
                </Box>
            </Animated.View>
        </Box>);
}
export const Collapse = forwardRef(InternalCollapse);
