import type { BreakpointKey, PlatformProps } from "./utils/breakpoints";
import React from "react";
import { ThemeColor } from "./theme";
import { EABoxProps } from "./Box";
import { EAButtonProps } from "./Button";
export type EACheckBoxProps = PlatformProps<EACheckBoxProps> & Omit<EAButtonProps, '_ios' | '_android' | '_web' | BreakpointKey> & {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    pointerBox?: boolean;
    label?: string;
    color?: ThemeColor;
    variant?: (string & {});
    size?: 'sm' | 'md' | 'lg' | 'xl';
    _containerIcon?: EABoxProps;
};
export declare const CheckBox: React.FC<EACheckBoxProps>;
