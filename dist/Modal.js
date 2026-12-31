import { onBack } from "./utils/back";
import React, { forwardRef, useImperativeHandle, useRef, useState, useEffect, useCallback, useLayoutEffect, useSyncExternalStore, } from "react";
import { Animated, Easing, StyleSheet, Pressable, useWindowDimensions, Keyboard, } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Portal } from "./Portal";
import { touchHandlers } from "./utils/touches";
import RootSiblings from "react-native-root-siblings";
import { Box } from "./Box";
import { Icon } from "./Icon";
import { Button } from "./Button";
import { KeyboardAvoidingView } from "./KeyboardAvoidingView";
import { DEFAULT_PROPS } from "./utils/DEFAULT_PROPS";
import { useThemeProps } from "./utils/useThemeProps";
import { hasMouse, isWideWeb } from "./utils/pointer";
const modalsById = new Map();
const openModals = new Set();
export function openModal(arg, data) {
    if (typeof arg !== 'string')
        return openDynamicModal(arg);
    const modal = modalsById.get(arg)?.at(-1);
    modal?.open(data);
    return !!modal;
}
export const closeModal = (id, result) => {
    const modals = modalsById.get(id) ?? [];
    modals.forEach(modal => modal.close(result));
    return modals.length > 0;
};
export const isModalOpen = (id) => (modalsById.get(id) ?? []).some(modal => modal.isOpen());
export const closeAllModals = () => {
    Array.from(openModals).reverse().forEach(modal => modal.close());
};
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const contentAnimationStyle = (progress, { width, height }, type = 'slideUp') => {
    const range = (from, to) => progress.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
    switch (type) {
        case 'slideDown': return { transform: [{ translateY: range(-height, 0) }] };
        case 'slideLeft': return { transform: [{ translateX: range(width, 0) }] };
        case 'slideRight': return { transform: [{ translateX: range(-width, 0) }] };
        case 'fade': return { opacity: progress };
        case 'scale': return { opacity: progress, transform: [{ scale: range(0.85, 1) }] };
        case 'none': return null;
        default: return { transform: [{ translateY: range(height, 0) }] };
    }
};
const popoverStyle = (rect, contentHeight, wanted, window) => {
    const gap = 4, edge = 8;
    const width = Math.min(wanted ?? Math.max(rect.width, 200), window.width - edge * 2);
    const below = window.height - rect.bottom - gap - edge, above = rect.top - gap - edge;
    return {
        position: 'absolute', width, maxHeight: window.height - edge * 2,
        left: Math.max(edge, Math.min(rect.left, window.width - width - edge)),
        ...(contentHeight <= below ? { top: rect.bottom + gap }
            : contentHeight <= above ? { bottom: window.height - rect.top + gap }
                : { top: Math.max(edge, window.height - contentHeight - edge) }),
    };
};
const MODAL_MERGE_KEYS = ['header'];
function InternalModal(props, ref) {
    const [visible, setVisible] = useState(() => !!props.defaultOpen);
    const window = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const slideAnim = useRef(new Animated.Value(props.defaultOpen ? 1 : 0)).current;
    const isOpen = useRef(!!props.defaultOpen);
    const notifyInitialOpen = useRef(!!props.defaultOpen);
    const contentReady = useRef(false);
    const pendingOpen = useRef(false);
    const onCloseRef = useRef(null);
    const afterCloseRef = useRef(null);
    const onOpenRef = useRef(null);
    const animationRef = useRef('slideUp');
    const durationRef = useRef(200);
    const dataRef = useRef(undefined);
    const [rect, setRect] = useState(null);
    const [contentHeight, setContentHeight] = useState(0);
    const [data, setData] = useState(undefined);
    const resultRef = useRef(undefined);
    useEffect(() => {
        if (!visible)
            return;
        const sub = onBack(() => {
            onCloseRef.current?.();
            close();
            return true;
        });
        return () => sub.remove();
    }, [visible]);
    const [combinedProps, theme] = useThemeProps('Modal', props, { mergeKeys: MODAL_MERGE_KEYS });
    onCloseRef.current = combinedProps.onClose;
    afterCloseRef.current = combinedProps.afterClose;
    onOpenRef.current = combinedProps.onOpen;
    const anchor = combinedProps.anchor;
    const dialog = !rect && isWideWeb(window.width);
    const animationType = combinedProps.animationType ?? (rect ? 'fade' : dialog ? 'scale' : 'slideUp');
    animationRef.current = animationType;
    durationRef.current = combinedProps.duration ?? 200;
    const buttonClose = combinedProps.buttonClose ?? true;
    const contentStyle = DEFAULT_PROPS(combinedProps?._contentStyle || {}, theme);
    const backdropStyle = DEFAULT_PROPS(combinedProps?._backdrop || {}, theme);
    useLayoutEffect(() => {
        const r = visible && hasMouse() ? anchor?.current?.getBoundingClientRect?.() : null;
        setRect(r ? { left: r.left, top: r.top, bottom: r.bottom, width: r.width } : null);
        if (!visible)
            setContentHeight(0);
    }, [visible, window.width, window.height]);
    const sheet = StyleSheet.flatten([{ height: '90%' }, combinedProps?._contentStyle?.style, ...contentStyle]);
    const fullHeight = sheet.height === '100%';
    const left = combinedProps.safeAreaLeft === false ? 0 : insets.left;
    const right = combinedProps.safeAreaRight === false ? 0 : insets.right;
    const outside = fullHeight ? undefined : { marginLeft: left, marginRight: right };
    const pad = (own, side) => (typeof own === 'number' ? own : 0) + side;
    const inside = fullHeight && (left || right) ? {
        paddingLeft: pad(sheet.paddingLeft ?? sheet.paddingHorizontal ?? sheet.padding, left),
        paddingRight: pad(sheet.paddingRight ?? sheet.paddingHorizontal ?? sheet.padding, right),
    } : undefined;
    const autoHeight = sheet.height === 'auto';
    const animate = (toValue, callBack) => {
        if (animationRef.current === 'none') {
            slideAnim.stopAnimation();
            slideAnim.setValue(toValue);
            callBack?.();
            return;
        }
        Animated.timing(slideAnim, {
            toValue,
            duration: durationRef.current,
            easing: toValue ? Easing.out(Easing.ease) : Easing.in(Easing.ease),
            useNativeDriver: true,
        }).start(({ finished }) => finished && callBack?.());
    };
    const notifyOpen = () => {
        if (isOpen.current)
            onOpenRef.current?.(dataRef.current);
    };
    const handle = useRef(null);
    const open = useCallback((nextData) => {
        Keyboard.dismiss();
        isOpen.current = true;
        resultRef.current = undefined;
        dataRef.current = nextData;
        setData(nextData);
        openModals.add(handle.current);
        setVisible(true);
        if (contentReady.current)
            animate(1, notifyOpen);
        else
            pendingOpen.current = true;
    }, []);
    const close = useCallback((result) => {
        if (!isOpen.current)
            return;
        isOpen.current = false;
        notifyInitialOpen.current = false;
        resultRef.current = result;
        openModals.delete(handle.current);
        pendingOpen.current = false;
        animate(0, () => {
            if (isOpen.current)
                return;
            const result = resultRef.current;
            resultRef.current = undefined;
            setVisible(false);
            setData(undefined);
            dataRef.current = undefined;
            afterCloseRef.current?.(result);
        });
    }, []);
    useLayoutEffect(() => {
        if (!visible)
            contentReady.current = false;
    }, [visible]);
    useEffect(() => {
        if (!visible || !pendingOpen.current)
            return;
        let f2 = 0;
        const f1 = requestAnimationFrame(() => {
            f2 = requestAnimationFrame(() => {
                if (!pendingOpen.current)
                    return;
                pendingOpen.current = false;
                contentReady.current = true;
                animate(1, notifyOpen);
            });
        });
        return () => { cancelAnimationFrame(f1); cancelAnimationFrame(f2); };
    }, [visible]);
    const onContentLayout = (e) => {
        const height = e?.nativeEvent?.layout?.height;
        if (anchor && height)
            setContentHeight(prev => Math.max(prev, height));
        if (contentReady.current)
            return;
        contentReady.current = true;
        if (notifyInitialOpen.current) {
            notifyInitialOpen.current = false;
            notifyOpen();
        }
        if (pendingOpen.current) {
            pendingOpen.current = false;
            animate(1, notifyOpen);
        }
    };
    if (!handle.current)
        handle.current = { open, close, isOpen: () => isOpen.current };
    useImperativeHandle(ref, () => handle.current, []);
    useEffect(() => {
        const id = combinedProps.id;
        if (id)
            modalsById.set(id, [...(modalsById.get(id) ?? []), handle.current]);
        return () => {
            if (!id)
                return;
            const rest = (modalsById.get(id) ?? []).filter(modal => modal !== handle.current);
            rest.length ? modalsById.set(id, rest) : modalsById.delete(id);
        };
    }, [combinedProps.id]);
    useEffect(() => () => {
        openModals.delete(handle.current);
    }, []);
    useEffect(() => {
        if (isOpen.current)
            openModals.add(handle.current);
    }, []);
    const handleRequestClose = () => {
        combinedProps.onClose?.();
        close();
    };
    if (!visible)
        return null;
    return (<Portal>
            
            <Box style={StyleSheet.absoluteFill} flex={1} {...touchHandlers}>
                <AnimatedPressable style={[
            { backgroundColor: rect ? "transparent" : "#0003" },
            StyleSheet.absoluteFill,
            combinedProps?._backdrop?.style,
            ...backdropStyle,
            {
                opacity: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                }),
            },
        ]} onPress={!combinedProps?.static ? handleRequestClose : null}/>

                <Box style={outside} bg={combinedProps.bg || "white"} safeAreaTop={combinedProps?.safeAreaTop}/>

                
                <KeyboardAvoidingView flex={1} pointerEvents="box-none" style={[outside, autoHeight && !combinedProps.safeAreaTop && { paddingTop: insets.top }]} behavior={combinedProps.behavior ?? 'padding'} keyboardVerticalOffset={combinedProps.keyboardVerticalOffset}>
                    <Animated.View onLayout={onContentLayout} style={[
            {
                height: "90%",
                marginTop: "auto",
                backgroundColor: theme.colors?.surface ?? "#fff",
                borderTopRightRadius: rect ? 8 : 20,
                borderTopLeftRadius: rect ? 8 : 20,
                overflow: 'hidden',
            },
            dialog && !fullHeight && { height: 'auto', maxHeight: '90%', width: '100%', maxWidth: 560, alignSelf: 'center', marginBottom: 'auto', borderRadius: 20 },
            autoHeight && { maxHeight: '100%' },
            contentAnimationStyle(slideAnim, window, animationType),
            combinedProps?._contentStyle?.style,
            ...contentStyle,
            inside,
            rect && [
                { marginTop: 0, borderWidth: 1, borderColor: theme.colors?.border, ...theme.shadows?.[3] },
                popoverStyle(rect, contentHeight, combinedProps.anchorWidth, window),
            ],
        ]}>
                        <Box zIndex={100} flexDir={'row'} gap={2} {...combinedProps.header}>
                            {combinedProps?.header?.children}
                            {buttonClose === true ? (<Button variant="ghost" position="absolute" rounded={50} right={0} m={2} icon={<Icon name="x"/>} onPress={handleRequestClose} {...combinedProps._buttonClose}/>) : (React.isValidElement(buttonClose) && React.cloneElement(buttonClose, {
            onPress: handleRequestClose,
            ...combinedProps._buttonClose,
        }))}
                        </Box>
                        {typeof combinedProps.children === 'function'
            ? combinedProps.children({ data, close })
            : combinedProps.children}
                    </Animated.View>
                </KeyboardAvoidingView>

                <Box style={outside} bg={combinedProps.bg || "white"} safeAreaBottom={combinedProps?.safeAreaBottom !== undefined
            ? combinedProps?.safeAreaBottom
            : true}/>
            </Box>
        </Portal>);
}
export const Modal = forwardRef(InternalModal);
const createStore = (initial) => {
    let value = initial;
    const listeners = new Set();
    return {
        get: () => value,
        set: (next) => {
            value = next;
            listeners.forEach(listener => listener());
        },
        subscribe: (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
};
const DynamicModal = ({ store, control }) => {
    const { data, ...props } = useSyncExternalStore(store.subscribe, store.get);
    const ref = useRef(null);
    const mounted = useRef(false);
    useEffect(() => {
        if (control.closed) {
            control.settle(control.pendingResult);
            return control.destroy();
        }
        control.modal = ref.current;
        ref.current?.open(data);
        mounted.current = true;
    }, []);
    useEffect(() => {
        if (mounted.current && ref.current?.isOpen())
            ref.current.open(data);
    }, [data]);
    return (<Modal ref={ref} {...props} afterClose={result => {
            props.afterClose?.(result);
            control.settle(result);
            control.destroy();
        }}/>);
};
const openDynamicModal = (props) => {
    const store = createStore(props);
    let sibling = null;
    let settled = false;
    let finalResult;
    let resolvePromise = null;
    let promise = null;
    const control = {
        modal: null,
        closed: false,
        pendingResult: undefined,
        settle: result => {
            if (settled)
                return;
            settled = true;
            finalResult = result;
            resolvePromise?.(result);
        },
        destroy: () => {
            sibling?.destroy();
            sibling = null;
        },
    };
    sibling = new RootSiblings(<DynamicModal store={store} control={control}/>);
    return {
        close: result => {
            control.closed = true;
            control.pendingResult = result;
            control.modal?.close(result);
        },
        update: next => store.set({ ...store.get(), ...next }),
        isOpen: () => !control.closed && (control.modal ? control.modal.isOpen() : true),
        get result() {
            if (!promise)
                promise = settled ? Promise.resolve(finalResult) : new Promise(resolve => (resolvePromise = resolve));
            return promise;
        },
    };
};
