import React from "react";
import { KeyboardAvoidingView as NRKeyboardAvoidingView, StyleSheet } from "react-native";
import { DEFAULT_PROPS, withoutStyleProps } from "./utils/DEFAULT_PROPS";
import { useThemeProps } from "./utils/useThemeProps";
export const KeyboardAvoidingView = (props) => {
    const [combinedProps, theme] = useThemeProps('KeyboardAvoidingView', props);
    const styles = DEFAULT_PROPS(combinedProps, theme);
    const baseStyles = StyleSheet.flatten([
        combinedProps.style,
        ...styles,
    ]);
    return (<NRKeyboardAvoidingView {...withoutStyleProps(combinedProps)} style={baseStyles}>
            {combinedProps.children}
        </NRKeyboardAvoidingView>);
};
