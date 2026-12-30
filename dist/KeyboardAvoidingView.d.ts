import type { PlatformProps } from "./utils/breakpoints";
import React from "react";
import { KeyboardAvoidingViewProps } from "react-native";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
export type EAKeyboardAvoidingProps = PlatformProps<EAKeyboardAvoidingProps> & KeyboardAvoidingViewProps & EADefaultProps & {
    variant?: (string & {});
};
export declare const KeyboardAvoidingView: React.FC<EAKeyboardAvoidingProps>;
