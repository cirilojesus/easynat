import type { BreakpointKey } from "./utils/breakpoints";
import React from "react";
import { ThemeColor } from "./theme";
import { EABoxProps } from "./Box";
import { EAButtonProps } from "./Button";
export type EACheckBoxProps = Omit<EAButtonProps, '_ios' | '_android' | '_web' | BreakpointKey> & {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    pointerBox?: boolean;
    label?: string;
    color?: ThemeColor;
    variant?: (string & {});
    size?: 'sm' | 'md' | 'lg' | 'xl';
    _containerIcon?: EABoxProps;
    _ios?: Omit<EACheckBoxProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _android?: Omit<EACheckBoxProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _web?: Omit<EACheckBoxProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    /** Props por tamaño de pantalla: se aplican desde ese ancho hacia arriba */
    _xs?: Omit<EACheckBoxProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _sm?: Omit<EACheckBoxProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _md?: Omit<EACheckBoxProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _lg?: Omit<EACheckBoxProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _xl?: Omit<EACheckBoxProps, '_ios' | '_android' | '_web' | BreakpointKey>;
    _xxl?: Omit<EACheckBoxProps, '_ios' | '_android' | '_web' | BreakpointKey>;
};
export declare const CheckBox: React.FC<EACheckBoxProps>;
