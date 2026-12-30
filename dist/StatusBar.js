import React from "react";
import { StatusBar as RNStatusBar } from "react-native";
import { useThemeProps } from "./utils/useThemeProps";
export const StatusBar = (props) => {
    const [combinedProps, theme] = useThemeProps('StatusBar', props);
    return (<RNStatusBar backgroundColor={theme.colors[combinedProps.bg] || combinedProps.bg || 'transparent'} translucent {...combinedProps}/>);
};
