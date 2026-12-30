import type { PlatformProps } from "./utils/breakpoints";
import React from "react";
import { EADefaultProps } from "./utils/DEFAULT_PROPS";
import { ThemeColor } from "./theme";
import { EABoxProps } from "./Box";
export type EAProgressBarProps = PlatformProps<EAProgressBarProps> & EABoxProps & EADefaultProps & {
    progress: number;
    color?: ThemeColor;
    text?: boolean | string;
};
export declare const ProgressBar: React.FC<EAProgressBarProps>;
