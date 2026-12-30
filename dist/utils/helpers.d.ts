import { DimensionValue } from "react-native";
import type { ThemesInput, ThemeType } from "../theme-provider";
import { EATextProps } from "../Text";
import type { Theme } from "../theme";
import React from "react";
export declare const calcSize: (size: DimensionValue) => DimensionValue;
/**
 * Junta el tema de la librería con el tuyo (lo hace el ThemeProvider). Por cada modo, tus colores, sombras y components
 * se mezclan con los de la librería en vez de reemplazarlos. El modo oscuro hereda lo que pongas en `light` (tus colores
 * de marca, fuentes, components…) salvo los colores que tienen versión oscura (semánticos y grises), y encima lo de `dark`.
 * Los demás nombres son temas propios: parten del que digan en `extends` ('light' si no dicen nada)
 * @example mergeTheme(libTheme, { light: { colors: { 'primary.100': '#0EA5E9' } } }) // primary también en oscuro
 */
export declare const mergeTheme: (libTheme: ThemeType, theme?: ThemesInput) => ThemeType & Record<string, Theme>;
/**
 * Si un tema es claro u oscuro: el propio light / dark o, en uno tuyo, el del que parte (extends)
 * @example getColorScheme('ocean', { ocean: { extends: 'dark' } }); // 'dark'
 */
export declare const getColorScheme: (name: string, theme?: ThemesInput) => "light" | "dark";
export declare const renderChild: (children: React.ReactNode, props: EATextProps) => (bigint | Iterable<React.ReactNode> | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode>> | React.JSX.Element)[];
/**
 * El idioma del dispositivo, sin la región ('es-MX' → 'es'). Es el idioma inicial de las traducciones
 * @example getDeviceLanguage(); // 'es'
 */
export declare function getDeviceLanguage(): string;
/**
 * La configuración regional del dispositivo según Intl: locale, calendario, sistema de números y zona horaria
 * @example getDeviceLocaleInfo().timeZone; // 'Europe/Madrid'
 */
export declare function getDeviceLocaleInfo(options?: Intl.DateTimeFormatOptions): Intl.ResolvedDateTimeFormatOptions;
