import React, { ReactNode } from "react";
import { CustomTheme, theme as libTheme, Theme } from "./theme";
import { Breakpoint } from "./utils/breakpoints";
export type ThemeType = typeof libTheme;
/** Tus temas: light, dark y los que quieras añadir con otro nombre */
export type ThemesInput = Partial<ThemeType> & {
    [name: string]: CustomTheme;
};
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
export declare const ThemeProvider: ({ children, theme, defaultMode }: ThemeProviderProps) => React.JSX.Element;
/**
 * Hook: el tema actual (colores, sombras, fuentes y components), cuál es (mode: 'light', 'dark' o uno tuyo) y cómo
 * cambiarlo (setMode('dark' | 'light' | 'system' | 'ocean'…) o toggleTheme()). Lo elegido se recuerda entre sesiones
 * @example const { theme, mode, setMode, toggleTheme } = useTheme();
 * <View style={{ backgroundColor: theme.colors['primary.100'] }} />
 */
export declare const useTheme: () => ThemeContextValue;
/**
 * Hook: el tamaño de pantalla actual (xs, sm, md, lg, xl o xxl). Solo vuelve a pintar al pasar de un tamaño a otro
 * @example const isPhone = useBreakpoint() === 'xs';
 */
export declare const useBreakpoint: () => Breakpoint;
/**
 * Hook: un valor según el tamaño de pantalla. Si el actual no está, usa el del anterior más cercano
 * @example const columnas = useBreakpointValue({ xs: 1, md: 2, xl: 4 });
 */
export declare const useBreakpointValue: <T>(values: Partial<Record<Breakpoint, T>>) => T | undefined;
