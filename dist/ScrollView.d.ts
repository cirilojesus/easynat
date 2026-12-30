import type { PlatformProps } from "./utils/breakpoints";
import React from "react";
import { ScrollViewProps } from "react-native";
import { EATextProps } from "./Text";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
export type EAScrollViewProps = PlatformProps<EAScrollViewProps> & ScrollViewProps & EADefaultProps & {
    _text?: EATextProps;
    _contentContainerStyle?: EAScrollViewProps;
    variant?: (string & {});
};
export declare const ScrollView: React.FC<EAScrollViewProps>;
