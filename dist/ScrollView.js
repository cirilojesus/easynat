import React from "react";
import { ScrollView as RNScrollView, StyleSheet } from "react-native";
import { DEFAULT_PROPS, withoutStyleProps } from "./utils/DEFAULT_PROPS";
import { renderChild } from "./utils/helpers";
import { useThemeProps } from "./utils/useThemeProps";
export const ScrollView = ({ children, ...props }) => {
    const [combinedProps, theme] = useThemeProps('ScrollView', props);
    const styles = DEFAULT_PROPS(combinedProps, theme);
    const contentStyles = DEFAULT_PROPS(combinedProps?._contentContainerStyle || {}, theme);
    const scrollStyle = StyleSheet.flatten([
        combinedProps.style,
        ...styles,
    ]);
    const scrollContentStyle = StyleSheet.flatten([
        ...contentStyles,
        combinedProps.contentContainerStyle
    ]);
    return (<RNScrollView {...withoutStyleProps(combinedProps)} style={scrollStyle} contentContainerStyle={scrollContentStyle}>
            {renderChild(children, combinedProps._text)}
        </RNScrollView>);
};
