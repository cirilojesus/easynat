import React, { forwardRef } from "react";
import type { Animation, Corners, Flip, IconName, Variant, Weight } from "youricons";
import { EADefaultProps, DEFAULT_PROPS, withoutStyleProps } from "./utils/DEFAULT_PROPS";
import type { ThemeColor } from "./theme";
import type { BreakpointKey } from "./utils/breakpoints";
import { useThemeProps } from "./utils/useThemeProps";

export type { IconName } from "youricons";

// Con require: youricons/native se publica en TypeScript y, con import, el compilador revisaría su código. Al compilar
// (scripts/build.js) pasa a ser un import, para que en web no entre lo que no se usa
const { YIcon } = require("youricons/native") as { YIcon: React.ComponentType<any> };

/** Un componente de iconos de otra librería (Feather, Lucide…): recibe name, size, color y style */
export type IconFamily = React.ComponentType<any>;

/** Los nombres de iconos que acepta una familia (los que declare en su prop name) */
type FamilyName<F> = F extends React.ComponentType<infer P> ? (P extends { name?: infer N } ? N : string) : string;

type IconOwnProps = Omit<EADefaultProps, 'color'> & {
    /** Tamaño en px. Por defecto 18 */
    size?: number;
    /** Un color del tema ('primary.100', 'text.muted'…) o cualquier otro. Por defecto, el del texto */
    color?: ThemeColor;
    /** El estilo del dibujo ('solid', 'duotone', 'neon'…), una variante de tu tema o las dos separadas por espacios */
    variant?: Variant | (string & {});
    /** Segundo color de duotone, shadow, 3d, neon y gradient */
    secondaryColor?: ThemeColor;
    /** Grosor del trazo: thin, light, regular, bold, heavy o un número */
    weight?: Weight | number;
    /** La forma de las esquinas: sharp, round, soft o rounder */
    corners?: Corners;
    /** Giro en grados, en el sentido del reloj */
    rotate?: number | string;
    /** Le da la vuelta: horizontal, vertical o both */
    flip?: Flip;
    /** Animación: spin, pulse, bounce, shake o draw (se dibuja una vez) */
    animate?: Animation;
    /** "font" usa las fuentes que genera el comando npx youricons. Por defecto "svg" */
    mode?: 'svg' | 'font';
    /** Lo que dicen los lectores de pantalla. Sin él, el icono es un adorno y lo ignoran */
    title?: string;
    accessibilityLabel?: string;
    testID?: string;
    style?: any;
};

/**
 * Props de Icon. Sin `as`, `name` es un icono de youricons (con autocompletado). Con `as`, el componente de otra
 * librería, y `name` es el de esa familia
 */
export type IconProps<F extends IconFamily | undefined = undefined> = IconOwnProps & {
    /** El componente de otra librería de iconos: import { Feather } from '@expo/vector-icons' → as={Feather} */
    as?: F;
    /** El nombre del icono */
    name: F extends IconFamily ? FamilyName<F> : IconName;
} & { [K in BreakpointKey]?: Partial<IconOwnProps> & { name?: string } };

type IconComponent = {
    (props: IconProps<undefined> & { ref?: React.Ref<any> }): React.ReactElement | null;
    <F extends IconFamily>(props: IconProps<F> & { as: F; ref?: React.Ref<any> }): React.ReactElement | null;
};

// Lo sustituyen Metro y los demás empaquetadores (sin depender de los tipos de Node)
declare const process: { env: { NODE_ENV?: string } };

// Los de youricons, escritos aquí: importar su lista metía también los nombres de los 2.500 iconos en la app
const DRAWINGS: Record<Variant, true> = {
    outline: true, solid: true, duotone: true, pixel: true, sketch: true, ink: true, bubble: true, shadow: true, '3d': true, neon: true, gradient: true,
};
let known: Set<string>;
const warned = new Set<string>();
const warnOnce = (message: string) => {
    if (warned.has(message)) return;
    warned.add(message);
    console.warn(message);
};

/**
 * Un icono de youricons (o de otra librería, con `as`) con colores del tema y props de estilo
 * @example <Icon name="heart" variant="duotone" color="danger.100" size={24} />
 * <Icon as={Feather} name="heart" color="danger.100" />
 */
export const Icon = forwardRef<any, IconProps<any>>((rawProps, ref) => {
    // Defaults → theme.components.Icon → variante → props → plataforma
    const [{ variant, as: Family, name, size, color = 'text', style, secondaryColor, ...props }, theme] =
        useThemeProps<any>('Icon', rawProps, { defaults: { size: 18 } });
    const toColor = (value?: string) => theme.colors?.[value] || value;
    const shared = {
        ...withoutStyleProps(props), name, size, color: toColor(color),
        style: [style, ...DEFAULT_PROPS(props, theme)],
    };

    if (Family && typeof Family !== 'string') return <Family {...shared} ref={ref} />;

    if (process.env.NODE_ENV !== 'production') {
        if (typeof Family === 'string') warnOnce(`easynat: <Icon as="${Family}"> ya no existe. Usa <Icon name="…"> (youricons) o pasa el componente: as={${Family}}`);
        known ??= new Set(require("youricons").iconNames);
        if (!known.has(name)) warnOnce(`easynat: el icono "${name}" no está en youricons, no se verá nada`);
    }
    // De "variant", los nombres de youricons son el estilo del dibujo; los del tema ya los aplicó useThemeProps
    const drawing = String(variant ?? '').split(/\s+/).filter(v => DRAWINGS[v as Variant]).pop() as Variant | undefined;
    return <YIcon {...shared} variant={drawing} secondaryColor={toColor(secondaryColor)} />;
}) as unknown as IconComponent;
