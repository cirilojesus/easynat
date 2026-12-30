import type { PlatformProps } from "./utils/breakpoints";
import React from "react";
import { ThemeColor } from "./theme";
import { EABoxProps } from "./Box";
import { EAButtonProps } from "./Button";
export type EARadioProps = PlatformProps<EARadioProps> & EAButtonProps & {
    checked?: boolean;
    value?: any;
    onChange?: (value: any) => void;
    pointerBox?: boolean;
    label?: string | number;
    color?: ThemeColor;
    /** Estilo del círculo */
    _containerIcon?: EABoxProps;
};
export declare const Radio: React.FC<EARadioProps>;
