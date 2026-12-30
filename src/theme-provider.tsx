import React, { createContext, useContext, ReactNode, useState, useEffect, useMemo, useCallback, useRef } from "react";
import { CustomTheme, defaultTheme, theme as libTheme, Theme } from "./theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getColorScheme, mergeTheme } from "./utils/helpers";
import { Breakpoint, getBreakpoint, pickBreakpoint } from "./utils/breakpoints";
import { RootSiblingParent } from "react-native-root-siblings";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Appearance, View, useColorScheme, useWindowDimensions } from "react-native";
import { touchHandlers } from "./utils/touches";

const THEME_KEY = "@app_theme";

export type ThemeType = typeof libTheme

/** Tus temas: light, dark y los que quieras añadir con otro nombre */
export type ThemesInput = Partial<ThemeType> & { [name: string]: CustomTheme };

/** El tema que se ve: 'light', 'dark' o el nombre de uno tuyo */
export type ThemeMode = 'light' | 'dark' | (string & {});
/** Lo que se elige: claro, oscuro, uno tuyo o el del sistema (sigue al móvil en vivo) */
export type ThemeModeSetting = ThemeMode | 'system';

export type ThemeContextValue = {
    theme: Theme;
    /** El tema que se ve ahora (con 'system', el del móvil) */
    mode: ThemeMode;
    /** Si el tema que se ve es claro u oscuro. En uno tuyo, según de cuál parte (extends) */
    colorScheme: 'light' | 'dark';
    /** Los nombres de todos los temas (p. ej. para un selector) */
    themes: ThemeMode[];
    /** El tamaño de pantalla actual: xs, sm, md, lg, xl o xxl */
    breakpoint: Breakpoint;
    /** Lo elegido: 'light', 'dark', 'system' o el nombre de uno tuyo */
    setting: ThemeModeSetting;
    /** Cambia el modo y lo recuerda para la próxima vez */
    setMode: (mode: ThemeModeSetting) => void;
    /** Alterna entre claro y oscuro (desde uno tuyo, pasa al contrario de su colorScheme) */
    toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({ theme: defaultTheme, mode: 'light', colorScheme: 'light', themes: ['light', 'dark'], breakpoint: 'xs', setting: 'light', setMode: () => null, toggleTheme: () => null });

export type ThemeProviderProps = {
    children: ReactNode;
    /**
     * Tus temas: colores, sombras, fuentes, breakpoints y components de cada uno ({ light, dark, ocean… }). El oscuro
     * hereda lo de light; los tuyos, lo del que digan en extends ('light' por defecto)
     */
    theme?: ThemesInput;
    /**
     * Modo con el que empieza si el usuario no ha elegido otro (lo elegido con setMode se recuerda). 'system' sigue al
     * móvil; también vale el nombre de un tema tuyo. Por defecto 'light'
     */
    defaultMode?: ThemeModeSetting;
};

/**
 * Envuelve la app: el tema (claro y oscuro), el área segura y la capa donde se pintan modales, menús, avisos y spinners
 * @example <ThemeProvider defaultMode="system" theme={{ light: { colors: { 'primary.100': '#0EA5E9' } } }}>…</ThemeProvider>
 */
export const ThemeProvider = ({ children, theme, defaultMode = 'light' }: ThemeProviderProps) => {
    const [setting, setSetting] = useState<ThemeModeSetting>(defaultMode);
    const system = useColorScheme();
    const { width } = useWindowDimensions();
    const themeMerge = useMemo(() => mergeTheme(libTheme, theme), [theme]);

    const toMode = (value: ThemeModeSetting): ThemeMode => (value === 'system' ? (system === 'dark' ? 'dark' : 'light') : value);
    // El guardado puede ser de un tema que ya no existe: entonces, el modo por defecto
    const mode = [toMode(setting), toMode(defaultMode)].find(name => themeMerge[name]) ?? 'light';
    const colorScheme = getColorScheme(mode, theme);
    const breakpoint = getBreakpoint(width, themeMerge[mode].breakpoints);
    // Si se cambia el modo antes de leer el guardado, lo guardado no lo pisa
    const changed = useRef(false);

    useEffect(() => {
        (async () => {
            const saved = await AsyncStorage.getItem(THEME_KEY);
            if (!changed.current && saved) setSetting(saved);
        })();
    }, []);

    const setMode = useCallback((next: ThemeModeSetting) => {
        changed.current = true;
        setSetting(next);
        AsyncStorage.setItem(THEME_KEY, next);
    }, []);
    // En un ref: toggleTheme es estable y dos llamadas seguidas alternan dos veces
    const toggle = useRef<(prev: ThemeModeSetting) => ThemeMode>(null);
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

    // Valor estable: si se creara en cada render, todos los componentes de la app se re-renderizarían
    // cada vez que se re-renderiza el ThemeProvider (aunque el tema no haya cambiado). Del ancho solo depende el
    // breakpoint: al girar o redimensionar, nada se vuelve a pintar hasta pasar de un tamaño a otro
    const value = useMemo(() => ({
        theme: themeMerge[mode], mode, colorScheme, themes: Object.keys(themeMerge), breakpoint, setting, setMode, toggleTheme,
    }), [themeMerge, mode, colorScheme, breakpoint, setting, setMode, toggleTheme])

    return (
        <SafeAreaProvider>
            <ThemeContext.Provider value={value}>
                <RootSiblingParent>
                    {/* Avisa de los toques (sin quedárselos) para cerrar cosas al tocar fuera. Los menús se pintan
                        fuera de esta vista: tocarlos no cuenta como "fuera" (los modales avisan por su cuenta) */}
                    <View style={{ flex: 1, backgroundColor: value.theme.colors?.background }} {...touchHandlers}>
                        {children}
                    </View>
                </RootSiblingParent>
            </ThemeContext.Provider>
        </SafeAreaProvider>
    );
};

/**
 * Hook: el tema actual (colores, sombras, fuentes y components), cuál es (mode: 'light', 'dark' o uno tuyo) y cómo
 * cambiarlo (setMode('dark' | 'light' | 'system' | 'ocean'…) o toggleTheme()). Lo elegido se recuerda entre sesiones
 * @example const { theme, mode, setMode, toggleTheme } = useTheme();
 * <View style={{ backgroundColor: theme.colors['primary.100'] }} />
 */
export const useTheme = () => useContext(ThemeContext);

/**
 * Hook: el tamaño de pantalla actual (xs, sm, md, lg, xl o xxl). Solo vuelve a pintar al pasar de un tamaño a otro
 * @example const isPhone = useBreakpoint() === 'xs';
 */
export const useBreakpoint = (): Breakpoint => useContext(ThemeContext).breakpoint;

/**
 * Hook: un valor según el tamaño de pantalla. Si el actual no está, usa el del anterior más cercano
 * @example const columnas = useBreakpointValue({ xs: 1, md: 2, xl: 4 });
 */
export const useBreakpointValue = <T,>(values: Partial<Record<Breakpoint, T>>): T | undefined => pickBreakpoint(values, useBreakpoint());
