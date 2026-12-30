import React, { forwardRef } from "react";
import { FlatList as RNFlatList, StyleSheet, } from "react-native";
import { DEFAULT_PROPS, withoutStyleProps } from "./utils/DEFAULT_PROPS";
import { useThemeProps } from "./utils/useThemeProps";
const FlatListBase = forwardRef((props, ref) => {
    const [{ style, variant: _variant, ...combinedProps }, theme] = useThemeProps('FlatList', props);
    const styles = DEFAULT_PROPS(combinedProps, theme);
    const baseStyle = StyleSheet.flatten([style, ...styles]);
    const contentStyles = DEFAULT_PROPS(combinedProps._contentContainerStyle ?? {}, theme);
    return (<RNFlatList ref={ref} {...withoutStyleProps(combinedProps)} style={baseStyle} contentContainerStyle={[
            combinedProps.contentContainerStyle,
            ...contentStyles,
        ]}/>);
});
export const FlatList = FlatListBase;
