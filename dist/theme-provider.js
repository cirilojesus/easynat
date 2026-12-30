import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from "react";
import { defaultTheme, theme as libTheme } from "./theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getColorScheme, mergeTheme } from "./utils/helpers";
import { getBreakpoint, pickBreakpoint } from "./utils/breakpoints";
import { RootSiblingParent } from "react-native-root-siblings";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Appearance, View, useColorScheme, useWindowDimensions } from "react-native";
import { touchHandlers } from "./utils/touches";
const THEME_KEY = "@app_theme";
const ThemeContext = createContext({ theme: defaultTheme, mode: 'light', colorScheme: 'light', themes: ['light', 'dark'], breakpoint: 'xs', setting: 'light', setMode: () => null, toggleTheme: () => null });
export const ThemeProvider = ({ children, theme, defaultMode = 'light' }) => {
    const [setting, setSetting] = useState(defaultMode);
    const system = useColorScheme();
    const { width } = useWindowDimensions();
    const themeMerge = useMemo(() => mergeTheme(libTheme, theme), [theme]);
    const toMode = (value) => (value === 'system' ? (system === 'dark' ? 'dark' : 'light') : value);
    const mode = [toMode(setting), toMode(defaultMode)].find(name => themeMerge[name]) ?? 'light';
    const colorScheme = getColorScheme(mode, theme);
    const breakpoint = getBreakpoint(width, themeMerge[mode].breakpoints);
    const changed = useRef(false);
    useEffect(() => {
        (async () => {
            const saved = await AsyncStorage.getItem(THEME_KEY);
            if (!changed.current && saved)
                setSetting(saved);
        })();
    }, []);
    const setMode = useCallback((next) => {
        changed.current = true;
        setSetting(next);
        AsyncStorage.setItem(THEME_KEY, next);
    }, []);
    const toggle = useRef(null);
    toggle.current = prev => {
        const current = prev === 'system' ? Appearance.getColorScheme() : getColorScheme(themeMerge[prev] ? prev : mode, theme);
        return current === 'dark' ? 'light' : 'dark';
    };
    const toggleTheme = useCallback(() => {
        changed.current = true;
        setSetting(prev => {
            const next = toggle.current(prev);
            AsyncStorage.setItem(THEME_KEY, next);
            return next;
        });
    }, []);
    const value = useMemo(() => ({
        theme: themeMerge[mode], mode, colorScheme, themes: Object.keys(themeMerge), breakpoint, setting, setMode, toggleTheme,
    }), [themeMerge, mode, colorScheme, breakpoint, setting, setMode, toggleTheme]);
    return (<SafeAreaProvider>
            <ThemeContext.Provider value={value}>
                <RootSiblingParent>
                    
                    <View style={{ flex: 1, backgroundColor: value.theme.colors?.background }} {...touchHandlers}>
                        {children}
                    </View>
                </RootSiblingParent>
            </ThemeContext.Provider>
        </SafeAreaProvider>);
};
export const useTheme = () => useContext(ThemeContext);
export const useBreakpoint = () => useContext(ThemeContext).breakpoint;
export const useBreakpointValue = (values) => pickBreakpoint(values, useBreakpoint());
