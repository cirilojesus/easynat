import React from "react";
import { Platform, Switch as RNSwitch, } from "react-native";
import { DEFAULT_PROPS } from "./utils/DEFAULT_PROPS";
import { Button } from "./Button";
import { useThemeProps } from "./utils/useThemeProps";
export const Switch = (props) => {
    const [combinedProps, theme] = useThemeProps('Switch', props);
    const styles = DEFAULT_PROPS(combinedProps, theme);
    const { colorScheme = "primary", _containerStyle, pointerBox, label, scale = 1, variant: _variant, ...rest } = combinedProps;
    const [size, setSize] = React.useState({ w: 51, h: 31 });
    const extraX = (scale - 1) * size.w / 2;
    const extraY = (scale - 1) * size.h / 2;
    return (<Button variant="unstyle" minH={size.h * scale} p={0} onPress={() => !combinedProps.disabled && combinedProps.onValueChange?.(!combinedProps.value)} _pressed={{ _text: { color: theme.colors[colorScheme + '.100'] } }} justifyContent={'flex-start'} pointerEvents={pointerBox ? 'auto' : 'box-none'} {..._containerStyle}>
            <RNSwitch trackColor={{
            false: theme.colors['muted.100'],
            true: theme.colors[colorScheme + '.100'],
        }} thumbColor={theme.colors['white']} {...(Platform.OS === 'web' && { activeThumbColor: theme.colors['white'] })} ios_backgroundColor={theme.colors['muted.100']} {...rest} onLayout={e => {
            const { width, height } = e.nativeEvent.layout;
            if (Math.round(width) !== Math.round(size.w) || Math.round(height) !== Math.round(size.h))
                setSize({ w: width, h: height });
            rest.onLayout?.(e);
        }} style={[
            {
                marginHorizontal: extraX,
                marginVertical: extraY,
                transform: [{ scale }]
            },
            rest.style,
            ...styles
        ]}/>
            {label}
        </Button>);
};
