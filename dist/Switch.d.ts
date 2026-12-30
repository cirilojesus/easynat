import type { BreakpointKey } from "./utils/breakpoints";
import React from "react";
import { SwitchProps as RNSwitchProps } from "react-native";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
import { COLOR_SCHEME } from "./theme";
import { EAButtonProps } from "./Button";
export type EASwitchProps = RNSwitchProps & EADefaultProps & {
    _ios?: Omit<EASwitchProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _android?: Omit<EASwitchProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _web?: Omit<EASwitchProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    /** Props por tamaño de pantalla: se aplican desde ese ancho hacia arriba */
    _xs?: Omit<EASwitchProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _sm?: Omit<EASwitchProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _md?: Omit<EASwitchProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _lg?: Omit<EASwitchProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _xl?: Omit<EASwitchProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _xxl?: Omit<EASwitchProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    scale?: number;
    colorScheme?: COLOR_SCHEME;
    _containerStyle?: EAButtonProps;
    pointerBox?: boolean;
    label?: string;
    variant?: (string & {});
};
export declare const Switch: React.FC<EASwitchProps>;
