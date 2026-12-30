import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { StyleSheet } from "react-native";
const BRIDGE = `<script>(function(){window.ReactNativeWebView={postMessage:function(e){parent.postMessage({__easynat:"message",data:String(e)},"*")}},window.addEventListener("message",function(e){e.source===parent&&e.data&&e.data.__easynat==="run"&&(0,eval)(e.data.code)}),window.addEventListener("keydown",function(e){e.key==="Escape"&&parent.postMessage({__easynat:"escape"},"*")});var t=null,o=0,u=!1;["touchstart","touchend"].forEach(function(e){window.addEventListener(e,function(){u||(o=Date.now())},!0)});function s(e,n,r){var i={identifier:1,target:t,clientX:n.clientX,clientY:n.clientY,pageX:n.pageX,pageY:n.pageY,screenX:n.screenX,screenY:n.screenY},a=new Event(e,{bubbles:!0,cancelable:!0});a.touches=a.targetTouches=r?[i]:[],a.changedTouches=[i],u=!0,t.dispatchEvent(a),u=!1,a.defaultPrevented&&n.preventDefault()}window.addEventListener("mousedown",function(e){e.button!==0||Date.now()-o<1e3||(t=e.target,s("touchstart",e,!0))},!0),window.addEventListener("mousemove",function(e){t&&(e.buttons&1?s("touchmove",e,!0):(s("touchend",e,!1),t=null))},!0),window.addEventListener("mouseup",function(e){t&&(s("touchend",e,!1),t=null)},!0)})();</script>`;
export const withBridge = (html) => (/<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, tag => tag + BRIDGE) : BRIDGE + html);
export const WebFrame = forwardRef(({ source, onMessage, onLoadEnd, onError, style, accessibilityLabel }, ref) => {
    const frame = useRef(null);
    const message = useRef(onMessage);
    message.current = onMessage;
    const html = useMemo(() => (source?.html != null ? withBridge(source.html) : undefined), [source?.html]);
    useEffect(() => {
        const page = globalThis;
        const listener = (e) => {
            if (e.source !== frame.current?.contentWindow)
                return;
            if (e.data?.__easynat === 'message')
                message.current?.({ nativeEvent: { data: e.data.data } });
            else if (e.data?.__easynat === 'escape')
                page.dispatchEvent(new page.KeyboardEvent('keydown', { key: 'Escape' }));
        };
        page.addEventListener('message', listener);
        return () => page.removeEventListener('message', listener);
    }, []);
    useImperativeHandle(ref, () => ({
        injectJavaScript: (code) => frame.current?.contentWindow?.postMessage({ __easynat: 'run', code }, '*'),
        requestFocus: () => frame.current?.focus(),
    }), []);
    return React.createElement('iframe', {
        ref: frame,
        srcDoc: html,
        src: html == null ? source?.uri : undefined,
        sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads',
        title: accessibilityLabel ?? '',
        onLoad: onLoadEnd,
        onError,
        style: { border: 0, width: '100%', minHeight: 0, display: 'block', ...StyleSheet.flatten(style) },
    });
});
