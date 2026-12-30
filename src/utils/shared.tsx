// Piezas que usan varios componentes (no son públicas)
import React from "react";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Button, EAButtonProps } from "../Button";
import { Box, EABoxProps } from "../Box";
import { mergeProps } from "./useThemeProps";

/** Degradado sobre el final de un contenido recortado, hasta el color del fondo */
export const FadeOut = ({ id, color, height = 48 }: { id: string; color: string; height?: number }) => (
    <Svg pointerEvents="none" width="100%" height={height} style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={0} />
                <Stop offset="1" stopColor={color} stopOpacity={1} />
            </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height={height} fill={`url(#${id})`} />
    </Svg>
);

type CheckControlProps = EAButtonProps & {
    role: 'checkbox' | 'radio';
    checked: boolean;
    pointerBox?: boolean;
    label?: string | number;
    /** Fondo del icono al pulsar */
    pressedBg?: string;
    /** La caja o el círculo, y lo que lleva dentro si está marcado */
    _mark: EABoxProps;
    mark: React.ReactNode;
    onToggle: () => void;
};

/** Lo común de CheckBox y Radio: un botón sin estilo con la marca a la izquierda y el texto */
export const CheckControl = ({ role, checked, pointerBox, label, pressedBg, _mark, mark, onToggle, ...rest }: CheckControlProps) => (
    <Button
        variant="unstyle"
        flexDir="row"
        alignItems="center"
        justifyContent="flex-start"
        pointerEvents={pointerBox ? 'box-only' : 'box-none'}
        p={0}
        accessibilityRole={role}
        accessibilityState={{ checked, disabled: !!rest.disabled }}
        {...rest}
        _pressed={mergeProps(rest._pressed, { _icon: { bg: pressedBg as any, ...rest._pressed?._icon } })}
        onPress={e => {
            onToggle();
            rest.onPress?.(e);
        }}
        icon={
            <Box w={22} height={22} borderColor={checked ? `${rest.colorScheme}.100` as any : 'light.200'} alignItems="center" justifyContent="center" {..._mark}>
                {checked ? rest.icon || mark : null}
            </Box>
        }
        _text={{ textAlign: 'left', ...rest._text }}
    >
        {label}
    </Button>
);
