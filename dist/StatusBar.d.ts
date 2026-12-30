import React from "react";
import { StatusBarProps as RNStatusBarProps } from "react-native";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
export type EAStatusBarProps = RNStatusBarProps & EADefaultProps & {
    _ios?: EAStatusBarProps;
    _android?: EAStatusBarProps;
    _web?: EAStatusBarProps;
    /** Props por tamaño de pantalla: se aplican desde ese ancho hacia arriba */
    _xs?: EAStatusBarProps;
    _sm?: EAStatusBarProps;
    _md?: EAStatusBarProps;
    _lg?: EAStatusBarProps;
    _xl?: EAStatusBarProps;
    _xxl?: EAStatusBarProps;
    variant?: (string & {});
};
export declare const StatusBar: React.FC<EAStatusBarProps>;
