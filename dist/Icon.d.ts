import React from "react";
import type { Animation, Corners, Flip, IconName, Variant, Weight } from "youricons";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
import type { ThemeColor } from "./theme";
import type { BreakpointKey } from "./utils/breakpoints";
export type { IconName } from "youricons";
/** Un componente de iconos de otra librería (Feather, Lucide…): recibe name, size, color y style */
export type IconFamily = React.ComponentType<any>;
/** Los nombres de iconos que acepta una familia (los que declare en su prop name) */
type FamilyName<F> = F extends React.ComponentType<infer P> ? (P extends {
    name?: infer N;
} ? N : string) : string;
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
} & {
    [K in BreakpointKey]?: Partial<IconOwnProps> & {
        name?: string;
    };
};
type IconComponent = {
    (props: IconProps<undefined> & {
        ref?: React.Ref<any>;
    }): React.ReactElement | null;
    <F extends IconFamily>(props: IconProps<F> & {
        as: F;
        ref?: React.Ref<any>;
    }): React.ReactElement | null;
};
/**
 * Un icono de youricons (o de otra librería, con `as`) con colores del tema y props de estilo
 * @example <Icon name="heart" variant="duotone" color="danger.100" size={24} />
 * <Icon as={Feather} name="heart" color="danger.100" />
 */
export declare const Icon: IconComponent;
