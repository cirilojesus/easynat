import type { BreakpointKey, PlatformProps } from "./utils/breakpoints";
import React from "react";
import { PressableProps } from "react-native";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
import { EATextProps } from "./Text";
export type EAPressableProps = PlatformProps<EAPressableProps> & PressableProps & EADefaultProps & {
    _text?: EATextProps;
    _pressed?: Omit<EAPressableProps, '_pressed' | '_ios' | '_android' | '_web' | BreakpointKey>;
    variant?: (string & {});
};
export declare const Pressable: React.FC<EAPressableProps>;
