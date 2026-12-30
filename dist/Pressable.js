import React from "react";
import { Pressable as PressableRN, StyleSheet } from "react-native";
import { DEFAULT_PROPS, withoutStyleProps } from "./utils/DEFAULT_PROPS";
import { renderChild } from "./utils/helpers";
import { useThemeProps } from "./utils/useThemeProps";
export const Pressable = ({ ...props }) => {
    const [combinedProps, theme] = useThemeProps('Pressable', props);
    const styles = DEFAULT_PROPS(combinedProps, theme);
    const pressedStyles = DEFAULT_PROPS(combinedProps._pressed ?? {}, theme);
    const baseStyle = StyleSheet.flatten([
        combinedProps.style,
        combinedProps.disabled && { opacity: .5 },
        ...styles,
    ]);
    return (<PressableRN {...withoutStyleProps(combinedProps)} style={({ pressed }) => [
            baseStyle,
            pressed && pressedStyles,
        ]}>
            {({ pressed }) => {
            return typeof combinedProps.children == 'function' ?
                combinedProps.children(({ ...combinedProps, pressed }))
                :
                    renderChild(combinedProps.children, pressed
                        ? { ...combinedProps._text, ...combinedProps._pressed?._text }
                        : combinedProps._text);
        }}
        </PressableRN>);
};
