import type { BreakpointKey, PlatformProps } from "./utils/breakpoints";
import React from "react";
import { ThemeColor } from "./theme";
import { EABoxProps } from "./Box";
import { Icon } from "./Icon";
import { EAButtonProps } from "./Button";

import { CheckControl } from "./utils/shared";
import { useThemeProps } from "./utils/useThemeProps";

export type EACheckBoxProps = PlatformProps<EACheckBoxProps> & Omit<EAButtonProps, '_ios' | '_android' | '_web' | BreakpointKey> & {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    pointerBox?: boolean,
    label?: string;
    color?: ThemeColor;
    variant?: (string & {});
    size?: 'sm' | 'md' | 'lg' | 'xl';
    _containerIcon?: EABoxProps;
};

const CHECKBOX_SIZES: Record<NonNullable<EACheckBoxProps['size']>, EACheckBoxProps> = {
    sm: { _containerIcon: { w: 18, height: 18 }, _icon: { size: 12 }, _text: { fontSize: 12 } },
    md: { _containerIcon: { w: 22, height: 22 }, _icon: { size: 14 }, _text: { fontSize: 14 } },
    lg: { _containerIcon: { w: 26, height: 26 }, _icon: { size: 16 }, _text: { fontSize: 16 } },
    xl: { _containerIcon: { w: 30, height: 30 }, _icon: { size: 18 }, _text: { fontSize: 18 } },
};

export const CheckBox: React.FC<EACheckBoxProps> = (props) => {
    // Defaults → theme.components.CheckBox → variante → tamaño → props → plataforma
    const [combinedProps, theme] = useThemeProps<EACheckBoxProps>('CheckBox', props, { defaults: { colorScheme: 'primary' }, sizes: CHECKBOX_SIZES });

    // variant y size son del CheckBox, no del Button interno
    const { checked = false, onChange, variant: _variant, size: _size, _containerIcon, ...rest } = combinedProps;
    const { colorScheme } = rest;

    return (
        <CheckControl
            {...rest}
            role="checkbox"
            checked={checked}
            onToggle={() => onChange?.(!checked)}
            pressedBg={theme.colors[`${colorScheme}.${checked ? '200' : '50'}`]}
            _mark={{ borderWidth: 1, rounded: 1, bg: checked ? `${colorScheme}.100` as ThemeColor : 'transparent', ..._containerIcon }}
            mark={<Icon name="check" color="white" {...rest._icon} />}
        />
    );
};
