import React from "react";
import { Icon } from "./Icon";
import { CheckControl } from "./utils/shared";
import { useThemeProps } from "./utils/useThemeProps";
const CHECKBOX_SIZES = {
    sm: { _containerIcon: { w: 18, height: 18 }, _icon: { size: 12 }, _text: { fontSize: 12 } },
    md: { _containerIcon: { w: 22, height: 22 }, _icon: { size: 14 }, _text: { fontSize: 14 } },
    lg: { _containerIcon: { w: 26, height: 26 }, _icon: { size: 16 }, _text: { fontSize: 16 } },
    xl: { _containerIcon: { w: 30, height: 30 }, _icon: { size: 18 }, _text: { fontSize: 18 } },
};
export const CheckBox = (props) => {
    const [combinedProps, theme] = useThemeProps('CheckBox', props, { defaults: { colorScheme: 'primary' }, sizes: CHECKBOX_SIZES });
    const { checked = false, onChange, variant: _variant, size: _size, _containerIcon, ...rest } = combinedProps;
    const { colorScheme } = rest;
    return (<CheckControl {...rest} role="checkbox" checked={checked} onToggle={() => onChange?.(!checked)} pressedBg={theme.colors[`${colorScheme}.${checked ? '200' : '50'}`]} _mark={{ borderWidth: 1, rounded: 1, bg: checked ? `${colorScheme}.100` : 'transparent', ..._containerIcon }} mark={<Icon name="check" color="white" {...rest._icon}/>}/>);
};
