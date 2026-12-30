"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebFrame = exports.withBridge = void 0;
// El WebView en web: react-native-webview no funciona ahí, así que los componentes que lo usan (PDFViewer,
// RichTextEditor, ImageEditor, ImageViewer y watermarkImage) cargan su documento en un iframe
const react_1 = __importStar(require("react"));
const react_native_1 = require("react-native");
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
const withBridge = (html) => (/<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, tag => tag + BRIDGE) : BRIDGE + html);
exports.withBridge = withBridge;
exports.WebFrame = (0, react_1.forwardRef)(({ source, onMessage, onLoadEnd, onError, style, accessibilityLabel }, ref) => {
    const frame = (0, react_1.useRef)(null);
    const message = (0, react_1.useRef)(onMessage);
    message.current = onMessage;
    const html = (0, react_1.useMemo)(() => ((source === null || source === void 0 ? void 0 : source.html) != null ? (0, exports.withBridge)(source.html) : undefined), [source === null || source === void 0 ? void 0 : source.html]);
    (0, react_1.useEffect)(() => {
        const page = globalThis;
        const listener = (e) => {
            var _a, _b, _c, _d;
            if (e.source !== ((_a = frame.current) === null || _a === void 0 ? void 0 : _a.contentWindow))
                return;
            if (((_b = e.data) === null || _b === void 0 ? void 0 : _b.__easynat) === 'message')
                (_c = message.current) === null || _c === void 0 ? void 0 : _c.call(message, { nativeEvent: { data: e.data.data } });
            else if (((_d = e.data) === null || _d === void 0 ? void 0 : _d.__easynat) === 'escape')
                page.dispatchEvent(new page.KeyboardEvent('keydown', { key: 'Escape' }));
        };
        page.addEventListener('message', listener);
        return () => page.removeEventListener('message', listener);
    }, []);
    (0, react_1.useImperativeHandle)(ref, () => ({
        injectJavaScript: (code) => { var _a, _b; return (_b = (_a = frame.current) === null || _a === void 0 ? void 0 : _a.contentWindow) === null || _b === void 0 ? void 0 : _b.postMessage({ __easynat: 'run', code }, '*'); },
        requestFocus: () => { var _a; return (_a = frame.current) === null || _a === void 0 ? void 0 : _a.focus(); },
    }), []);
    return react_1.default.createElement('iframe', {
        ref: frame,
        srcDoc: html,
        src: html == null ? source === null || source === void 0 ? void 0 : source.uri : undefined,
        // Sin allow-same-origin: el contenido (un HTML pegado, un PDF…) no puede leer las cookies ni los datos de tu web
        sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads',
        title: accessibilityLabel !== null && accessibilityLabel !== void 0 ? accessibilityLabel : '',
        onLoad: onLoadEnd,
        onError,
        style: Object.assign({ border: 0, width: '100%', minHeight: 0, display: 'block' }, react_native_1.StyleSheet.flatten(style)),
    });
});
