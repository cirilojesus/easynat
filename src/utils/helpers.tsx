import { DimensionValue } from "react-native"
import type { ThemesInput, ThemeType } from "../theme-provider"
import { EATextProps, Text } from "../Text"
import type { CustomTheme, Theme } from "../theme"
import React from "react"

export const calcSize = (size: DimensionValue) => {
    const sizes = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6]
    if (typeof size == "number" && sizes.includes(size)) return size * 4
    return size
}

/**
 * Junta el tema de la librería con el tuyo (lo hace el ThemeProvider). Por cada modo, tus colores, sombras y components
 * se mezclan con los de la librería en vez de reemplazarlos. El modo oscuro hereda lo que pongas en `light` (tus colores
 * de marca, fuentes, components…) salvo los colores que tienen versión oscura (semánticos y grises), y encima lo de `dark`.
 * Los demás nombres son temas propios: parten del que digan en `extends` ('light' si no dicen nada)
 * @example mergeTheme(libTheme, { light: { colors: { 'primary.100': '#0EA5E9' } } }) // primary también en oscuro
 */
export const mergeTheme = (libTheme: ThemeType, theme?: ThemesInput): ThemeType & Record<string, Theme> => {
    const mergeMode = (base: any, ...customs: any[]) => {
        const out = { ...base };
        for (const custom of customs) {
            if (!custom) continue;
            Object.keys(custom).forEach(key => {
                const v = custom[key];
                const isObject = typeof v == 'object' && v !== null && !Array.isArray(v);
                if (key === 'components' && isObject) {
                    // Por componente y por variante: Box en dark no borra el Box de light (ni sus variantes)
                    const comps = { ...out.components };
                    Object.keys(v).forEach(name => {
                        const prev = comps[name] ?? {}, next = v[name] ?? {};
                        comps[name] = { ...prev, ...next, ...(prev.variants || next.variants ? { variants: { ...prev.variants, ...next.variants } } : {}) };
                    });
                    out.components = comps;
                } else out[key] = isObject ? { ...out[key], ...v } : v;
            });
        }
        return out;
    };
    const lib = libTheme as any;
    // Los colores que el oscuro de la librería redefine: no se heredan de light
    const darkKeys = new Set(Object.keys(lib.dark?.colors ?? {}).filter(k => lib.dark.colors[k] !== lib.light?.colors?.[k]));
    const { light, dark, ...own } = (theme ?? {}) as Record<string, any>;
    const fromLight = light ? { ...light, colors: Object.fromEntries(Object.entries(light.colors ?? {}).filter(([k]) => !darkKeys.has(k))) } : undefined;
    const merge: Record<string, Theme> = {
        light: mergeMode(lib.light, light),
        dark: mergeMode(lib.dark, fromLight, dark),
    };
    // Los propios, después de aquel del que parten. Si no existe (o se extienden en círculo), parten de light
    const resolve = (name: string, seen: string[] = []): Theme => {
        if (merge[name]) return merge[name];
        if (!own[name] || seen.includes(name)) return merge.light;
        const { extends: parent = 'light', ...custom } = own[name];
        return (merge[name] = mergeMode(resolve(parent, [...seen, name]), custom));
    };
    Object.keys(own).forEach(name => resolve(name));
    return merge as ThemeType & Record<string, Theme>;
}

/**
 * Si un tema es claro u oscuro: el propio light / dark o, en uno tuyo, el del que parte (extends)
 * @example getColorScheme('ocean', { ocean: { extends: 'dark' } }); // 'dark'
 */
export const getColorScheme = (name: string, theme?: ThemesInput): 'light' | 'dark' => {
    const seen = new Set<string>();
    while (name !== 'light' && name !== 'dark') {
        if (seen.has(name)) return 'light';
        seen.add(name);
        name = (theme?.[name] as CustomTheme | undefined)?.extends ?? 'light';
    }
    return name;
}

export const renderChild = (children: React.ReactNode, props: EATextProps) => React.Children.map(children, (child) => {
    if (typeof child === "string" || typeof child === 'number') return <Text {...props}>{child}</Text>;
    return child;
})

/**
 * El idioma del dispositivo, sin la región ('es-MX' → 'es'). Es el idioma inicial de las traducciones
 * @example getDeviceLanguage(); // 'es'
 */
export function getDeviceLanguage(): string {
    return Intl.DateTimeFormat().resolvedOptions().locale.split(/[-_]/)[0];
}

/**
 * La configuración regional del dispositivo según Intl: locale, calendario, sistema de números y zona horaria
 * @example getDeviceLocaleInfo().timeZone; // 'Europe/Madrid'
 */
export function getDeviceLocaleInfo(
    options: Intl.DateTimeFormatOptions = {}
) {
    const formatter = new Intl.DateTimeFormat(undefined, options);
    return formatter.resolvedOptions()
}

/** Normaliza #rgb / #rrggbb / #rrggbbaa a 6 dígitos (sin #); null si no es un hex */
const hex6 = (hex: string) => {
    if (typeof hex !== 'string' || hex[0] !== '#') return null;
    let h = hex.slice(1);
    if (h.length === 3 || h.length === 4) h = h.split('').map(x => x + x).join('');
    return /^[0-9a-f]{6}/i.test(h) ? h.slice(0, 6) : null;
};

/**
 * El mismo color con otra transparencia (0-1). Si no es un hex, se devuelve tal cual
 * @example withAlpha('#4F46E5', 0.12) // '#4F46E51f'
 */
export const withAlpha = (hex: string, alpha: number) => {
    const h = hex6(hex);
    return h ? `#${h}${Math.round(Math.max(0, Math.min(1, alpha)) * 255).toString(16).padStart(2, '0')}` : hex;
};

/**
 * Negro o blanco, el que mejor se lea encima de ese color (p. ej. el texto de un botón o una etiqueta)
 * @example readableColor('#facc15') // '#111111'
 */
export const readableColor = (hex: string, dark = '#111111', light = '#ffffff') => {
    const h = hex6(hex);
    if (!h) return light;
    const n = parseInt(h, 16);
    return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 > 0.6 ? dark : light;
};
