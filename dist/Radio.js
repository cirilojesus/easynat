import React from "react";
import { Box } from "./Box";
import { CheckControl } from "./utils/shared";
import { useThemeProps } from "./utils/useThemeProps";
const RADIO_SIZES = {
    sm: { _containerIcon: { w: 18, height: 18 }, _text: { fontSize: 12 } },
    md: { _containerIcon: { w: 22, height: 22 }, _text: { fontSize: 14 } },
    lg: { _containerIcon: { w: 26, height: 26 }, _text: { fontSize: 16 } },
    xl: { _containerIcon: { w: 30, height: 30 }, _text: { fontSize: 18 } },
};
export const Radio = (props) => {
    const [combinedProps, theme] = useThemeProps('Radio', props, { defaults: { colorScheme: 'primary' }, sizes: RADIO_SIZES });
    const { checked = false, onChange, variant: _variant, size: _size, _containerIcon, ...rest } = combinedProps;
    const { colorScheme } = rest;
    return (<CheckControl {...rest} role="radio" checked={checked} onToggle={() => onChange?.(rest.value)} pressedBg={theme.colors[`${colorScheme}.50`]} _mark={{ borderWidth: checked ? 2 : 1, rounded: 40, ..._containerIcon }} mark={<Box w="50%" h="50%" rounded={40} bg={`${colorScheme}.100`}/>}/>);
};
