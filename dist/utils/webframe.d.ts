import React from "react";
/** Mete el puente justo al abrir <head> (o al principio, si no hay) */
export declare const withBridge: (html: string) => string;
type WebFrameProps = {
    source?: {
        html?: string;
        uri?: string;
    };
    onMessage?: (e: {
        nativeEvent: {
            data: string;
        };
    }) => void;
    onLoadEnd?: () => void;
    onError?: (e: unknown) => void;
    style?: any;
    accessibilityLabel?: string;
};
export declare const WebFrame: React.ForwardRefExoticComponent<WebFrameProps & React.RefAttributes<any>>;
export {};
