import React from "react";
import { EAButtonProps } from "../Button";
import { EABoxProps } from "../Box";
/** Degradado sobre el final de un contenido recortado, hasta el color del fondo */
export declare const FadeOut: ({ id, color, height }: {
    id: string;
    color: string;
    height?: number;
}) => React.JSX.Element;
type CheckControlProps = EAButtonProps & {
    role: 'checkbox' | 'radio';
    checked: boolean;
    pointerBox?: boolean;
    label?: string | number;
    /** Fondo del icono al pulsar */
    pressedBg?: string;
    /** La caja o el círculo, y lo que lleva dentro si está marcado */
    _mark: EABoxProps;
    mark: React.ReactNode;
    onToggle: () => void;
};
/** Lo común de CheckBox y Radio: un botón sin estilo con la marca a la izquierda y el texto */
export declare const CheckControl: ({ role, checked, pointerBox, label, pressedBg, _mark, mark, onToggle, ...rest }: CheckControlProps) => React.JSX.Element;
export {};
