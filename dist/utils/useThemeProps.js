import React from "react";
import { Platform } from "react-native";
import { useTheme } from "../theme-provider";
import { BREAKPOINT_KEYS, BREAKPOINT_NAMES } from "./breakpoints";
const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v) && !React.isValidElement(v)
    && Object.getPrototypeOf(v) === Object.prototype;
export const mergeProps = (...sources) => mergeWith(undefined, sources);
const mergeWith = (mergeKeys, sources) => {
    const result = {};
    for (const source of sources) {
        if (!source)
            continue;
        for (const key in source) {
            const value = source[key];
            if (value === undefined)
                continue;
            const prev = result[key];
            result[key] = (key[0] === "_" || mergeKeys?.includes(key)) && isPlainObject(value) && isPlainObject(prev)
                ? mergeProps(prev, value)
                : value;
        }
    }
    return result;
};
const applyBreakpoints = (source, current, mergeKeys) => {
    if (!source || !BREAKPOINT_KEYS.some(key => key in source))
        return source;
    const base = { ...source };
    BREAKPOINT_KEYS.forEach(key => delete base[key]);
    const active = BREAKPOINT_KEYS.slice(0, BREAKPOINT_NAMES.indexOf(current) + 1);
    return mergeWith(mergeKeys, [base, ...active.map(key => source[key])]);
};
export const useThemeProps = (name, rawProps, options) => {
    const { theme, breakpoint } = useTheme();
    const { variants: themeVariants, ...themeDefaults } = (theme?.components?.[name] ?? {});
    const keys = options?.mergeKeys;
    const responsive = (source) => applyBreakpoints(source, breakpoint, keys);
    const props = responsive(rawProps);
    const base = mergeWith(keys, [responsive(options?.defaults), responsive(themeDefaults)]);
    const variant = props.variant ?? base.variant;
    const size = props.size ?? base.size;
    const libVariants = typeof options?.variants === 'function'
        ? options.variants(theme, mergeWith(keys, [base, props]))
        : options?.variants;
    const names = typeof variant === 'string' ? variant.split(/\s+/).filter(Boolean) : variant != null ? [variant] : [];
    const merged = mergeWith(keys, [
        base,
        ...names.flatMap(n => [responsive(libVariants?.[n]), responsive(themeVariants?.[n])]),
        size != null && responsive(options?.sizes?.[size]),
        props,
    ]);
    const platform = responsive(merged[`_${Platform.OS}`]);
    return [(platform ? mergeWith(keys, [merged, platform]) : merged), theme];
};
