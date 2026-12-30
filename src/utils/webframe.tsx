// El WebView en web: react-native-webview no funciona ahí, así que los componentes que lo usan (PDFViewer,
// RichTextEditor, ImageEditor, ImageViewer y watermarkImage) cargan su documento en un iframe
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { StyleSheet } from "react-native";

// Lo que el documento espera de un WebView: window.ReactNativeWebView.postMessage y ejecutar el JS que se le manda.
// Va lo primero del documento. Solo acepta órdenes de la página que lo contiene
const BRIDGE = `<script>(function () {
  window.ReactNativeWebView = { postMessage: function (data) { parent.postMessage({ __easynat: 'message', data: String(data) }, '*'); } };
  window.addEventListener('message', function (e) {
    if (e.source === parent && e.data && e.data.__easynat === 'run') (0, eval)(e.data.code);
  });
  // Con el foco aquí dentro, la página no se entera de Escape (cierra modales y visores)
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') parent.postMessage({ __easynat: 'escape' }, '*'); });
  // Los documentos escuchan toques: con ratón, se los damos (tras un toque de verdad, el ratón que simula el navegador no cuenta)
  var target = null, lastTouch = 0, fake = false;
  ['touchstart', 'touchend'].forEach(function (t) { window.addEventListener(t, function () { if (!fake) lastTouch = Date.now(); }, true); });
  function send(type, e, down) {
    var t = { identifier: 1, target: target, clientX: e.clientX, clientY: e.clientY, pageX: e.pageX, pageY: e.pageY, screenX: e.screenX, screenY: e.screenY };
    var ev = new Event(type, { bubbles: true, cancelable: true });
    ev.touches = ev.targetTouches = down ? [t] : []; ev.changedTouches = [t];
    fake = true; target.dispatchEvent(ev); fake = false;
    if (ev.defaultPrevented) e.preventDefault();
  }
  window.addEventListener('mousedown', function (e) {
    if (e.button !== 0 || Date.now() - lastTouch < 1000) return;
    target = e.target; send('touchstart', e, true);
  }, true);
  window.addEventListener('mousemove', function (e) {
    if (!target) return;
    if (e.buttons & 1) send('touchmove', e, true); else { send('touchend', e, false); target = null; }
  }, true);
  window.addEventListener('mouseup', function (e) { if (target) { send('touchend', e, false); target = null; } }, true);
})();</script>`;

/** Mete el puente justo al abrir <head> (o al principio, si no hay) */
export const withBridge = (html: string) => (/<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, tag => tag + BRIDGE) : BRIDGE + html);

type WebFrameProps = {
    source?: { html?: string; uri?: string };
    onMessage?: (e: { nativeEvent: { data: string } }) => void;
    onLoadEnd?: () => void;
    onError?: (e: unknown) => void;
    style?: any;
    accessibilityLabel?: string;
};

export const WebFrame = forwardRef<any, WebFrameProps>(({ source, onMessage, onLoadEnd, onError, style, accessibilityLabel }, ref) => {
    const frame = useRef<any>(null);
    const message = useRef(onMessage);
    message.current = onMessage;
    const html = useMemo(() => (source?.html != null ? withBridge(source.html) : undefined), [source?.html]);

    useEffect(() => {
        const page = globalThis as any;
        const listener = (e: any) => {
            if (e.source !== frame.current?.contentWindow) return;
            if (e.data?.__easynat === 'message') message.current?.({ nativeEvent: { data: e.data.data } });
            else if (e.data?.__easynat === 'escape') page.dispatchEvent(new page.KeyboardEvent('keydown', { key: 'Escape' }));
        };
        page.addEventListener('message', listener);
        return () => page.removeEventListener('message', listener);
    }, []);

    useImperativeHandle(ref, () => ({
        injectJavaScript: (code: string) => frame.current?.contentWindow?.postMessage({ __easynat: 'run', code }, '*'),
        requestFocus: () => frame.current?.focus(),
    }), []);

    return React.createElement('iframe', {
        ref: frame,
        srcDoc: html,
        src: html == null ? source?.uri : undefined,
        // Sin allow-same-origin: el contenido (un HTML pegado, un PDF…) no puede leer las cookies ni los datos de tu web
        sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads',
        title: accessibilityLabel ?? '',
        onLoad: onLoadEnd,
        onError,
        style: { border: 0, width: '100%', minHeight: 0, display: 'block', ...(StyleSheet.flatten(style) as object) },
    });
});
