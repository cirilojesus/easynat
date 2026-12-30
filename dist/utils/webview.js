import React, { useRef } from "react";
import { Platform } from "react-native";
import { Box } from "../Box";
import { Text } from "../Text";
import { WebFrame } from "./webframe";
let WebViewComponent = null;
export const loadWebView = () => {
    if (Platform.OS === 'web')
        return WebFrame;
    if (!WebViewComponent) {
        try {
            WebViewComponent = require('react-native-webview').WebView ?? null;
        }
        catch {
            WebViewComponent = null;
        }
    }
    return WebViewComponent;
};
export const isWebViewAvailable = () => !!loadWebView();
const warned = new Set();
export const MissingWebView = ({ name, ...props }) => {
    if (!warned.has(name)) {
        warned.add(name);
        console.warn(`[${name}] Necesita react-native-webview: npx expo install react-native-webview`);
    }
    return (<Box borderWidth={1} borderColor="warning.100" rounded={1} p={3} {...props}>
            <Text fontSize={13} color="gray">{`${name} necesita react-native-webview:`}</Text>
            <Text fontSize={13} fontWeight="700">npx expo install react-native-webview</Text>
        </Box>);
};
export const useWebBridge = (handle) => {
    const web = useRef(null);
    const ready = useRef(false);
    const queue = useRef([]);
    const run = (js) => {
        const code = `${js};true;`;
        if (ready.current)
            web.current?.injectJavaScript(code);
        else
            queue.current.push(code);
    };
    const onMessage = (e) => {
        let msg;
        try {
            msg = JSON.parse(e.nativeEvent.data);
        }
        catch {
            return;
        }
        if (msg.type !== 'ready')
            return handle(msg);
        ready.current = true;
        queue.current.splice(0).forEach(code => web.current?.injectJavaScript(code));
    };
    return { web, run, onMessage };
};
export const jsValue = (v) => JSON.stringify(v ?? null).replace(/</g, '\\u003c');
export const toDataUri = async (uri, headers) => {
    if (uri.startsWith('data:'))
        return uri;
    const res = await fetch(uri, headers ? { headers } : undefined);
    if (res.status >= 400)
        throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer el archivo'));
        reader.readAsDataURL(blob);
    });
};
export const webViewCanLoad = (uri) => /^(https?:|data:)/i.test(uri);
export const viewerFlex = ({ h, height }) => (Platform.OS === 'web' && (h ?? height) != null ? undefined : 1);
