import type { PlatformProps } from "./utils/breakpoints";
import React from "react";
import { ThemeColor } from "./theme";
import { Box, EABoxProps } from "./Box";
import { CheckControl } from "./utils/shared";
import { useThemeProps } from "./utils/useThemeProps";
import { EAButtonProps } from "./Button";

export type EARadioProps = PlatformProps<EARadioProps> & EAButtonProps & {
    checked?: boolean;
    value?: any,
    onChange?: (value: any) => void;
    pointerBox?: boolean,
    label?: string | number;
    color?: ThemeColor;
    /** Estilo del círculo */
    _containerIcon?: EABoxProps;
};

const RADIO_SIZES: Record<'sm' | 'md' | 'lg' | 'xl', EARadioProps> = {
    sm: { _containerIcon: { w: 18, height: 18 }, _text: { fontSize: 12 } },
    md: { _containerIcon: { w: 22, height: 22 }, _text: { fontSize: 14 } },
    lg: { _containerIcon: { w: 26, height: 26 }, _text: { fontSize: 16 } },
    xl: { _containerIcon: { w: 30, height: 30 }, _text: { fontSize: 18 } },
};

export const Radio: React.FC<EARadioProps> = (props) => {

    // Defaults → theme.components.Radio → variante → props → plataforma
    const [combinedProps, theme] = useThemeProps<EARadioProps>('Radio', props, { defaults: { colorScheme: 'primary' }, sizes: RADIO_SIZES });

    // variant, size y _containerIcon son del Radio, no del Button interno
    const { checked = false, onChange, variant: _variant, size: _size, _containerIcon, ...rest } = combinedProps;
    const { colorScheme } = rest;

    return (
        <CheckControl
            {...rest}
            role="radio"
            checked={checked}
            onToggle={() => onChange?.(rest.value)}
            pressedBg={theme.colors[`${colorScheme}.50`]}
            // Aro del color y un punto centrado
            _mark={{ borderWidth: checked ? 2 : 1, rounded: 40, ..._containerIcon }}
            mark={<Box w="50%" h="50%" rounded={40} bg={`${colorScheme}.100` as ThemeColor} />}
        />
    );
};
