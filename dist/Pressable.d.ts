import type { BreakpointKey } from "./utils/breakpoints";
import React from "react";
import { PressableProps } from "react-native";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
import { EATextProps } from "./Text";
export type EAPressableProps = PressableProps & EADefaultProps & {
    _text?: EATextProps;
    _ios?: Omit<EAPressableProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _android?: Omit<EAPressableProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _web?: Omit<EAPressableProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    /** Props por tamaño de pantalla: se aplican desde ese ancho hacia arriba */
    _xs?: Omit<EAPressableProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _sm?: Omit<EAPressableProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _md?: Omit<EAPressableProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _lg?: Omit<EAPressableProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _xl?: Omit<EAPressableProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _xxl?: Omit<EAPressableProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _pressed?: Omit<EAPressableProps, '_pressed' | '_ios' | '_android' | '_web' | BreakpointKey>;
    variant?: (string & {});
};
export declare const Pressable: React.FC<EAPressableProps>;
