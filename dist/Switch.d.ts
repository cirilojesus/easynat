import type { PlatformProps } from "./utils/breakpoints";
import React from "react";
import { SwitchProps as RNSwitchProps } from "react-native";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
import { COLOR_SCHEME } from "./theme";
import { EAButtonProps } from "./Button";
export type EASwitchProps = PlatformProps<EASwitchProps> & RNSwitchProps & EADefaultProps & {
    scale?: number;
    colorScheme?: COLOR_SCHEME;
    _containerStyle?: EAButtonProps;
    pointerBox?: boolean;
    label?: string;
    variant?: (string & {});
};
export declare const Switch: React.FC<EASwitchProps>;
