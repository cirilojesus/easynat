import React from "react";
import { Platform, Text as RNText, StyleSheet } from "react-native";
import { DEFAULT_PROPS, withoutStyleProps } from "./utils/DEFAULT_PROPS";
import { useThemeProps } from "./utils/useThemeProps";
const TEXT_VARIANTS = {
    h1: { fontSize: 30, lineHeight: 38, fontWeight: "700" },
    h2: { fontSize: 26, lineHeight: 33, fontWeight: "700" },
    h3: { fontSize: 22, lineHeight: 29, fontWeight: "600" },
    h4: { fontSize: 20, lineHeight: 26, fontWeight: "600" },
    h5: { fontSize: 18, lineHeight: 24, fontWeight: "600" },
    h6: { fontSize: 16, lineHeight: 22, fontWeight: "600" },
    title: { fontSize: 18, lineHeight: 24, fontWeight: "700" },
    subtitle: { fontSize: 15, lineHeight: 21, fontWeight: "500", color: 'gray' },
    body: { fontSize: 14, lineHeight: 20 },
    small: { fontSize: 12 },
    caption: { fontSize: 12, lineHeight: 16, color: 'silver' },
    label: { fontSize: 13, fontWeight: "600" },
    overline: { fontSize: 11, fontWeight: "700", letterSpacing: 1, textTransform: 'uppercase', color: 'silver' },
    muted: { color: 'silver' },
    bold: { fontWeight: "700" },
    link: { color: 'primary.100', textDecorationLine: 'underline' },
    error: { fontSize: 12, color: 'danger.100' },
    code: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontSize: 13, bg: 'light.50', px: 1, alignSelf: 'flex-start' },
};
export const InsideTextContext = React.createContext(false);
export const Text = ({ children, ...props }) => {
    const [combinedProps, theme] = useThemeProps('Text', props, { variants: TEXT_VARIANTS });
    const insideText = React.useContext(InsideTextContext);
    const styles = DEFAULT_PROPS(combinedProps, theme);
    const color = combinedProps.color ?? (insideText ? undefined : 'text');
    const textStyle = StyleSheet.flatten([
        combinedProps.style,
        ...styles,
        color !== undefined && { color: theme.colors?.[color] || color },
    ]);
    return (<RNText {...withoutStyleProps(combinedProps)} style={[
            theme.fontFamily && { fontFamily: theme?.fonts?.[theme.fontFamily + '_' + (textStyle?.fontWeight || '400')] || theme.fontFamily + '_' + (textStyle?.fontWeight || '400') },
            textStyle,
            theme.fontFamily && { fontWeight: undefined }
        ]}>
            <InsideTextContext.Provider value={true}>{children}</InsideTextContext.Provider>
        </RNText>);
};
