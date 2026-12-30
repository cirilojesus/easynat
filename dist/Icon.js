import React, { forwardRef } from "react";
import { DEFAULT_PROPS, withoutStyleProps } from "./utils/DEFAULT_PROPS";
import { useThemeProps } from "./utils/useThemeProps";
import { YIcon } from "youricons/native";
const DRAWINGS = {
    outline: true, solid: true, duotone: true, pixel: true, sketch: true, ink: true, bubble: true, shadow: true, '3d': true, neon: true, gradient: true,
};
let known;
const warned = new Set();
const warnOnce = (message) => {
    if (warned.has(message))
        return;
    warned.add(message);
    console.warn(message);
};
export const Icon = forwardRef((rawProps, ref) => {
    const [{ variant, as: Family, name, size, color = 'text', style, secondaryColor, ...props }, theme] = useThemeProps('Icon', rawProps, { defaults: { size: 18 } });
    const toColor = (value) => theme.colors?.[value] || value;
    const shared = {
        ...withoutStyleProps(props), name, size, color: toColor(color),
        style: [style, ...DEFAULT_PROPS(props, theme)],
    };
    if (Family && typeof Family !== 'string')
        return <Family {...shared} ref={ref}/>;
    if (process.env.NODE_ENV !== 'production') {
        if (typeof Family === 'string')
            warnOnce(`easynat: <Icon as="${Family}"> ya no existe. Usa <Icon name="…"> (youricons) o pasa el componente: as={${Family}}`);
        known ?? (known = new Set(require("youricons").iconNames));
        if (!known.has(name))
            warnOnce(`easynat: el icono "${name}" no está en youricons, no se verá nada`);
    }
    const drawing = String(variant ?? '').split(/\s+/).filter(v => DRAWINGS[v]).pop();
    return <YIcon {...shared} variant={drawing} secondaryColor={toColor(secondaryColor)}/>;
});
