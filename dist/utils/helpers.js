import { Text } from "../Text";
import React from "react";
export const calcSize = (size) => {
    const sizes = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6];
    if (typeof size == "number" && sizes.includes(size))
        return size * 4;
    return size;
};
export const mergeTheme = (libTheme, theme) => {
    const mergeMode = (base, ...customs) => {
        const out = { ...base };
        for (const custom of customs) {
            if (!custom)
                continue;
            Object.keys(custom).forEach(key => {
                const v = custom[key];
                const isObject = typeof v == 'object' && v !== null && !Array.isArray(v);
                if (key === 'components' && isObject) {
                    const comps = { ...out.components };
                    Object.keys(v).forEach(name => {
                        const prev = comps[name] ?? {}, next = v[name] ?? {};
                        comps[name] = { ...prev, ...next, ...(prev.variants || next.variants ? { variants: { ...prev.variants, ...next.variants } } : {}) };
                    });
                    out.components = comps;
                }
                else
                    out[key] = isObject ? { ...out[key], ...v } : v;
            });
        }
        return out;
    };
    const lib = libTheme;
    const darkKeys = new Set(Object.keys(lib.dark?.colors ?? {}).filter(k => lib.dark.colors[k] !== lib.light?.colors?.[k]));
    const { light, dark, ...own } = (theme ?? {});
    const fromLight = light ? { ...light, colors: Object.fromEntries(Object.entries(light.colors ?? {}).filter(([k]) => !darkKeys.has(k))) } : undefined;
    const merge = {
        light: mergeMode(lib.light, light),
        dark: mergeMode(lib.dark, fromLight, dark),
    };
    const resolve = (name, seen = []) => {
        if (merge[name])
            return merge[name];
        if (!own[name] || seen.includes(name))
            return merge.light;
        const { extends: parent = 'light', ...custom } = own[name];
        return (merge[name] = mergeMode(resolve(parent, [...seen, name]), custom));
    };
    Object.keys(own).forEach(name => resolve(name));
    return merge;
};
export const getColorScheme = (name, theme) => {
    const seen = new Set();
    while (name !== 'light' && name !== 'dark') {
        if (seen.has(name))
            return 'light';
        seen.add(name);
        name = theme?.[name]?.extends ?? 'light';
    }
    return name;
};
export const renderChild = (children, props) => React.Children.map(children, (child) => {
    if (typeof child === "string" || typeof child === 'number')
        return <Text {...props}>{child}</Text>;
    return child;
});
export function getDeviceLanguage() {
    return Intl.DateTimeFormat().resolvedOptions().locale.split(/[-_]/)[0];
}
export function getDeviceLocaleInfo(options = {}) {
    const formatter = new Intl.DateTimeFormat(undefined, options);
    return formatter.resolvedOptions();
}
const hex6 = (hex) => {
    if (typeof hex !== 'string' || hex[0] !== '#')
        return null;
    let h = hex.slice(1);
    if (h.length === 3 || h.length === 4)
        h = h.split('').map(x => x + x).join('');
    return /^[0-9a-f]{6}/i.test(h) ? h.slice(0, 6) : null;
};
export const withAlpha = (hex, alpha) => {
    const h = hex6(hex);
    return h ? `#${h}${Math.round(Math.max(0, Math.min(1, alpha)) * 255).toString(16).padStart(2, '0')}` : hex;
};
export const readableColor = (hex, dark = '#111111', light = '#ffffff') => {
    const h = hex6(hex);
    if (!h)
        return light;
    const n = parseInt(h, 16);
    return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 > 0.6 ? dark : light;
};
