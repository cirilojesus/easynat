import { onBack } from "./utils/back";
import type { BreakpointKey } from "./utils/breakpoints";
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Animated, StyleSheet, View, ViewProps, ViewStyle, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EADefaultProps, DEFAULT_PROPS } from "./utils/DEFAULT_PROPS";
import { useThemeProps } from "./utils/useThemeProps";
import { addTapListener } from "./utils/touches";
import { libT } from "./utils/translate";
import { Portal } from "./Portal";
import { Pressable } from "./Pressable";
import { Text, EATextProps } from "./Text";

/* ---------------- Tipos ---------------- */

export type TooltipRef = {
    open: () => void;
    close: () => void;
    toggle: () => void;
    isOpen: () => boolean;
};

/** Lo que recibe `children` si es una función (para abrirlo desde tu propio botón) */
export type TooltipTriggerProps = {
    /** Alterna abrir / cerrar */
    onPress: () => void;
    /** Abre (para onLongPress) */
    onLongPress: () => void;
    open: () => void;
    close: () => void;
    isOpen: boolean;
};

/**
 * Props del Tooltip. Las props de estilo (bg, p, rounded, maxW…) van a la burbuja.
 * @example
 * <Tooltip label="Se guarda solo cada 5 minutos"><Icon name="info" /></Tooltip>
 * <Tooltip label="Copiar" openOn="longPress">{t => <Button {...t} onPress={copiar}>Copiar</Button>}</Tooltip>
 */
export type EATooltipProps = Omit<ViewProps, 'children'> & EADefaultProps & {
    /** Texto (o contenido) de la burbuja */
    label: React.ReactNode;
    /** Lo que abre el tooltip. Un elemento se envuelve en un Pressable; con una función, la conectas tú (TooltipTriggerProps) */
    children: React.ReactNode | ((props: TooltipTriggerProps) => React.ReactNode);
    /** Lado preferido; si no cabe y en el otro hay más sitio, se coloca en el otro. Por defecto 'top' */
    placement?: 'top' | 'bottom';
    /**
     * 'portal' (por defecto): se pinta encima de toda la app (en un Portal) y sigue al trigger midiéndolo.
     * 'absolute': se pinta junto al trigger (position absolute), dentro de su pantalla: se mueve con él sin medir
     * (scroll, animaciones) y le llegan los contextos de la pantalla. Lo puede tapar o recortar un contenedor
     * con overflow: 'hidden' o un hermano de un contenedor superior con más zIndex
     */
    mode?: 'portal' | 'absolute';
    /** Cómo se abre con un elemento como children: 'press' (tocar, por defecto) o 'longPress' (mantener pulsado) */
    openOn?: 'press' | 'longPress';
    /** Se cierra solo tras estos ms (0: no se cierra solo). Por defecto 3000 */
    duration?: number;
    /** Abierto (controlado; con onOpenChange) */
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Flecha que apunta al trigger. Por defecto true */
    hasArrow?: boolean;
    /** No se abre */
    disabled?: boolean;
    /** Estilo del texto de la burbuja (si label es un texto) */
    _text?: EATextProps;
    /** Estilo del contenedor del trigger */
    _trigger?: EADefaultProps & ViewProps;
    _ios?: Omit<EATooltipProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _android?: Omit<EATooltipProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _web?: Omit<EATooltipProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    /** Props por tamaño de pantalla: se aplican desde ese ancho hacia arriba */
    _xs?: Omit<EATooltipProps, '_ios' | '_android' | '_web' | BreakpointKey>; _sm?: Omit<EATooltipProps, '_ios' | '_android' | '_web' | BreakpointKey>; _md?: Omit<EATooltipProps, '_ios' | '_android' | '_web' | BreakpointKey>; _lg?: Omit<EATooltipProps, '_ios' | '_android' | '_web' | BreakpointKey>; _xl?: Omit<EATooltipProps, '_ios' | '_android' | '_web' | BreakpointKey>; _xxl?: Omit<EATooltipProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    variant?: (string & {});
};

type Layout = { x: number; y: number; width: number; height: number };

// Separación con el trigger, margen con los bordes de la pantalla y tamaño de la flecha
const GAP = 6;
const EDGE = 8;
const ARROW = 6;

const TOOLTIP_DEFAULTS: Partial<EATooltipProps> = {
    // Invertido respecto a la pantalla: oscuro en modo claro y claro en modo oscuro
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

/* ---------------- Burbuja (solo montada abierta) ---------------- */

type BubbleProps = {
    /** Posición del trigger en la pantalla */
    trigger: Layout;
    placement: 'top' | 'bottom';
    hasArrow: boolean;
    /** Junto al trigger (position absolute dentro de él) en vez de en el Portal */
    relative: boolean;
    style: ViewStyle;
    animation: Animated.Value;
    onReady: () => void;
    children: React.ReactNode;
};

function Bubble({ trigger, placement, hasArrow, relative, style, animation, onReady, children }: BubbleProps) {
    const window = useWindowDimensions();
    const insets = useSafeAreaInsets();
    // Tamaño de la burbuja + flecha (su ancho natural, como mucho maxWidth)
    const [size, setSize] = useState({ w: 0, h: 0 });
    const sized = size.w > 0;

    const needed = size.h + GAP;
    const spaceAbove = trigger.y - insets.top - EDGE;
    const spaceBelow = window.height - insets.bottom - EDGE - (trigger.y + trigger.height);
    const side = placement === 'top'
        ? (spaceAbove < needed && spaceBelow > spaceAbove ? 'bottom' : 'top')
        : (spaceBelow < needed && spaceAbove > spaceBelow ? 'top' : 'bottom');
    // Centrada en el trigger, sin salirse de la pantalla (x en la pantalla)
    const center = trigger.x + trigger.width / 2;
    const left = Math.min(Math.max(center - size.w / 2, insets.left + EDGE), Math.max(window.width - insets.right - size.w - EDGE, insets.left + EDGE));
    // Una franja del ancho de la pantalla, encima o debajo del trigger; la burbuja va dentro con marginLeft.
    // En el Portal en coordenadas de la pantalla; en 'absolute', relativas al trigger
    const strip: ViewStyle = relative
        ? side === 'top'
            ? { left: -trigger.x, width: window.width, bottom: trigger.height + GAP }
            : { left: -trigger.x, width: window.width, top: trigger.height + GAP }
        : side === 'top'
            ? { left: 0, width: window.width, bottom: window.height - trigger.y + GAP }
            : { left: 0, width: window.width, top: trigger.y + trigger.height + GAP };
    // La flecha apunta al centro del trigger aunque la burbuja se haya desplazado para caber (sin pasar de las esquinas)
    const radius = Number(style.borderRadius) || 0;
    const minArrow = Math.max(radius, 4);
    const arrowLeft = Math.min(Math.max(center - left - ARROW, minArrow), Math.max(size.w - ARROW * 2 - minArrow, minArrow));
    const bg = (style.backgroundColor as string) ?? '#000';
    const maxWidth = Math.min(Number(style.maxWidth) || Infinity, window.width - insets.left - insets.right - EDGE * 2);

    useEffect(() => { if (sized) onReady() }, [sized]);

    // La flecha va fuera de la burbuja (hermana suya, encima o debajo), así no depende de su padding
    const arrow = hasArrow && (
        <View
            style={{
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
            }}
        />
    );

    return (
        <Animated.View
            pointerEvents="none"
            style={{
                position: 'absolute',
                ...strip,
                alignItems: 'flex-start',
                zIndex: 1000,
                elevation: 1000,
                opacity: sized ? animation : 0,
                transform: [{ translateY: animation.interpolate({ inputRange: [0, 1], outputRange: [side === 'top' ? 4 : -4, 0] }) }],
            }}
        >
            <View
                accessibilityRole="text"
                style={{ marginLeft: sized ? left : 0, maxWidth, alignItems: 'flex-start' }}
                onLayout={e => {
                    const { width: w, height: h } = e.nativeEvent.layout;
                    if (Math.round(w) !== Math.round(size.w) || Math.round(h) !== Math.round(size.h)) setSize({ w, h });
                }}
            >
                {side === 'bottom' && arrow}
                <View style={[style, { maxWidth }]}>{children}</View>
                {side === 'top' && arrow}
            </View>
        </Animated.View>
    );
}

/* ---------------- Tooltip ---------------- */

/**
 * Burbuja con un texto corto junto a un elemento (un icono de información, un botón con solo icono…). Se abre al
 * tocarlo (o al mantenerlo pulsado con openOn="longPress"), se cierra sola tras `duration`, al tocar en cualquier
 * sitio o con el botón atrás. Se pinta en un Portal, encima de todo (o junto al trigger con mode="absolute"), sin salirse
 * de la pantalla
 */
export const Tooltip = forwardRef<TooltipRef, EATooltipProps>((rawProps, ref) => {
    // Defaults → theme.components.Tooltip → variante → props → plataforma
    const [{
        label, children, placement, openOn, duration, isOpen: controlled, defaultOpen, onOpenChange, hasArrow, disabled,
        _text, _trigger, style, mode, variant: _variant, ...props
    }, theme] = useThemeProps<EATooltipProps>('Tooltip', rawProps, { defaults: TOOLTIP_DEFAULTS });

    const [internal, setInternal] = useState(!!defaultOpen);
    const open = controlled ?? internal;
    // Montada mientras está abierta o animando el cierre
    const [mounted, setMounted] = useState(open);
    const [layout, setLayout] = useState<Layout | null>(null);
    const animation = useRef(new Animated.Value(0)).current;
    const triggerRef = useRef<View>(null);
    const openRef = useRef(open);
    openRef.current = open;
    const onChangeRef = useRef(onOpenChange);
    onChangeRef.current = onOpenChange;
    const layoutRef = useRef(layout);
    layoutRef.current = layout;

    const setOpen = useCallback((v: boolean) => {
        if (v === openRef.current) return;
        if (controlled === undefined) setInternal(v);
        onChangeRef.current?.(v);
    }, [controlled]);

    // Mide el trigger con measure (pageX/pageY): la misma referencia que el Portal también en Android edge-to-edge
    const measure = () => {
        const node: any = triggerRef.current;
        if (!node?.measure) return setLayout({ x: 0, y: 0, width: 0, height: 0 });
        node.measure((_x: number, _y: number, width: number, height: number, pageX: number, pageY: number) =>
            setLayout(prev => prev && Math.abs(prev.x - pageX) < 1 && Math.abs(prev.y - pageY) < 1
                && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1
                ? prev : { x: pageX, y: pageY, width, height }));
    };

    useEffect(() => {
        if (open) {
            setLayout(null);
            setMounted(true);
            measure();
            // Sigue al trigger mientras está abierto (scroll, teclado…): una medida cada ~100 ms, y solo
            // re-renderiza si se movió
            const timer = setInterval(measure, 100);
            return () => clearInterval(timer);
        }
        Animated.timing(animation, { toValue: 0, duration: 100, useNativeDriver: true })
            .start(({ finished }) => { if (finished && !openRef.current) setMounted(false) });
    }, [open]);

    // Se cierra solo tras `duration`
    useEffect(() => {
        if (!open || !duration) return;
        const timer = setTimeout(() => setOpen(false), duration);
        return () => clearTimeout(timer);
    }, [open, duration]);

    // Un toque en cualquier sitio lo cierra (los del trigger no: el trigger ya lo alterna)
    useEffect(() => {
        if (!open) return;
        return addTapListener(({ pageX, pageY }) => {
            const l = layoutRef.current;
            const inTrigger = l && pageX >= l.x && pageX <= l.x + l.width && pageY >= l.y && pageY <= l.y + l.height;
            if (!inTrigger) setOpen(false);
        });
    }, [open]);

    // Botón atrás de Android: lo cierra si está abierto
    useEffect(() => {
        if (!open) return;
        const sub = onBack(() => {
            if (!openRef.current) return false;
            setOpen(false);
            return true;
        });
        return () => sub.remove();
    }, [open]);

    const show = useCallback(() => { if (!disabled) setOpen(true) }, [disabled, setOpen]);
    const hide = useCallback(() => setOpen(false), [setOpen]);
    const toggle = useCallback(() => (openRef.current ? hide() : show()), [show, hide]);
    useImperativeHandle(ref, () => ({ open: show, close: hide, toggle, isOpen: () => openRef.current }), [show, hide, toggle]);

    const bubbleStyle = StyleSheet.flatten<ViewStyle>([style, ...DEFAULT_PROPS(props, theme)]);
    const triggerProps: TooltipTriggerProps = { onPress: toggle, onLongPress: show, open: show, close: hide, isOpen: open };
    const label_ = typeof label === 'string' || typeof label === 'number'
        ? <Text color="background" fontSize={13} {..._text}>{label}</Text>
        : label;

    const relative = mode === 'absolute';
    const bubble = mounted && layout && (
        <Bubble
            trigger={layout}
            placement={placement ?? 'top'}
            hasArrow={hasArrow !== false}
            relative={relative}
            style={bubbleStyle}
            animation={animation}
            onReady={() => {
                if (openRef.current) Animated.timing(animation, { toValue: 1, duration: 120, useNativeDriver: true }).start();
            }}
        >
            {label_}
        </Bubble>
    );

    return (
        <>
            {/* En 'absolute', abierto, el contenedor del trigger sube de capa para que la burbuja quede encima de sus hermanos */}
            <View ref={triggerRef} collapsable={false}
                style={[StyleSheet.flatten(DEFAULT_PROPS(_trigger || {}, theme)), relative && mounted && { zIndex: 1000, elevation: 1000 }]}>
                {typeof children === 'function'
                    ? children(triggerProps)
                    : (
                        <Pressable
                            accessibilityHint={typeof label === 'string' ? label : libT('tooltipHint')}
                            {...(openOn === 'longPress' ? { onLongPress: show } : { onPress: toggle })}
                        >
                            {children}
                        </Pressable>
                    )}
                {relative && bubble}
            </View>
            {!relative && mounted && (
                <Portal>
                    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">{bubble}</View>
                </Portal>
            )}
        </>
    );
});
Tooltip.displayName = 'Tooltip';
