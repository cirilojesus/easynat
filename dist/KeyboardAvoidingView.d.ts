import React from "react";
import { KeyboardAvoidingViewProps } from "react-native";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
export type EAKeyboardAvoidingProps = KeyboardAvoidingViewProps & EADefaultProps & {
    _ios?: EAKeyboardAvoidingProps;
    _android?: EAKeyboardAvoidingProps;
    _web?: EAKeyboardAvoidingProps;
    /** Props por tamaño de pantalla: se aplican desde ese ancho hacia arriba */
    _xs?: EAKeyboardAvoidingProps;
    _sm?: EAKeyboardAvoidingProps;
    _md?: EAKeyboardAvoidingProps;
    _lg?: EAKeyboardAvoidingProps;
    _xl?: EAKeyboardAvoidingProps;
    _xxl?: EAKeyboardAvoidingProps;
    variant?: (string & {});
};
export declare const KeyboardAvoidingView: React.FC<EAKeyboardAvoidingProps>;
