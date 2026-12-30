import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Keyboard, Linking, Pressable, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Box } from "./Box";
import { Icon } from "./Icon";
import { openModal } from "./Modal";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { libT } from "./utils/translate";
import { useThemeProps } from "./utils/useThemeProps";
import { jsValue, loadWebView, MissingWebView, toDataUri, useWebBridge, viewerFlex } from "./utils/webview";
export const PDFJS_VERSION = '3.11.174';
let bundled = null;
export const registerPdfJs = (lib) => { bundled = lib; };
export const getPdfJs = () => bundled;
const cdnBase = (version) => `https://cdn.jsdelivr.net/npm/pdfjs-dist@${version}`;
const viewerDocument = (cfg, lib) => `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
html,body{margin:0;height:100%;background:${cfg.bg};overflow:hidden;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
#scroll{position:absolute;left:0;top:0;right:0;bottom:0;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y}
#pages{position:relative;transform-origin:0 0}
.page{position:relative;margin:0 auto;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.35)}
.page canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.link{position:absolute;display:block;z-index:3}
.hl{position:absolute;background:rgba(255,213,0,.45);mix-blend-mode:multiply;border-radius:2px;pointer-events:none;z-index:1}
.textLayer{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden;opacity:.25;line-height:1;-webkit-text-size-adjust:none;text-size-adjust:none;transform-origin:0 0;z-index:2;-webkit-user-select:text;user-select:text}
.textLayer span,.textLayer br{color:transparent;position:absolute;white-space:pre;cursor:text;transform-origin:0 0}
.textLayer span.markedContent{top:0;height:0}
.textLayer ::selection{background:#0050ff}
.textLayer br::selection{background:transparent}
.textLayer .endOfContent{display:block;position:absolute;left:0;right:0;top:100%;bottom:0;z-index:-1;-webkit-user-select:none;user-select:none}
.textLayer .endOfContent.active{top:0}
.hl.cur{background:rgba(255,120,0,.6)}
</style></head>
<body><div id="scroll"><div id="pages"></div></div>
<script>window.__CFG=${jsValue(cfg)};${lib ? `window.__PDFJS_MAIN=${jsValue(lib.main)};window.__PDFJS_WORKER=${jsValue(lib.worker)};` : ''}</script>
<script>${VIEWER_SCRIPT}</script></body></html>`;
const VIEWER_SCRIPT = "(function(){var u=window.__CFG,V=window.ReactNativeWebView;function f(e){V&&V.postMessage(JSON.stringify(e))}var o=document.getElementById(\"scroll\"),y=document.getElementById(\"pages\"),le=window.devicePixelRatio||1,M=null,k=null,c=[],p=1,T=1,O=[],b=0,A=null,F=!1,_=0,se=16e6;function P(e,t){f({type:\"error\",code:e,message:String(t&&t.message||t||e)})}function R(e){return URL.createObjectURL(new Blob([e],{type:\"text/javascript\"}))}function ce(){var e=document.createElement(\"script\");e.src=u.inline?R(window.__PDFJS_MAIN):u.lib+\"pdf.min.js\",e.onload=function(){if(M=window.pdfjsLib,!M)return P(\"lib\",\"pdf.js no se pudo cargar\");if(u.inline){M.GlobalWorkerOptions.workerSrc=R(window.__PDFJS_WORKER),window.__PDFJS_MAIN=window.__PDFJS_WORKER=null,f({type:\"ready\"});return}fetch(u.lib+\"pdf.worker.min.js\").then(function(t){return t.text()}).then(function(t){M.GlobalWorkerOptions.workerSrc=R(t),f({type:\"ready\"})}).catch(function(t){P(\"lib\",t)})},e.onerror=function(){P(\"lib\",'No se pudo descargar pdf.js (sin internet). Para usarlo sin conexi\\xF3n: import \"easynat/pdfjs\"')},document.head.appendChild(e)}function ue(e){for(var t=atob(e),n=t.length,r=new Uint8Array(n),a=0;a<n;a++)r[a]=t.charCodeAt(a);return r}function fe(){_++,c.forEach(function(e){e.task&&e.task.cancel(),Y(e)}),c=[],y.innerHTML=\"\",N={},m=[],g=-1,k&&(k.destroy(),k=null)}window.__chunk=function(e){O.push(e)},window.__open=function(e){var t=ue(O.join(\"\"));O=[],fe();var n=_,r=M.getDocument({data:t,password:e&&e.password||void 0,isEvalSupported:!1,enableXfa:!1,cMapUrl:u.cmaps,cMapPacked:!0,standardFontDataUrl:u.fonts});r.onPassword=function(a,i){A=a,f({type:\"password\",incorrect:i===2})},r.onProgress=function(a){a.total&&f({type:\"progress\",value:a.loaded/a.total})},r.promise.then(function(a){if(n!==_)return a.destroy();k=a;for(var i=[],d=1;d<=a.numPages;d++)i.push(a.getPage(d));return Promise.all(i).then(function(s){n===_&&(c=s.map(function(l,x){var E=l.getViewport({scale:1}),v=document.createElement(\"div\");return v.className=\"page\",y.appendChild(v),{num:x+1,page:l,w:E.width,h:E.height,el:v,canvas:null,scale:0,task:null,links:!1}}),W(),C(u.initialPage||1),J(),a.getMetadata().then(function(l){f({type:\"loaded\",numPages:a.numPages,title:l&&l.info&&l.info.Title||void 0})}).catch(function(){f({type:\"loaded\",numPages:a.numPages})}))})}).catch(function(a){if(n===_){var i=a&&a.name;P(i===\"PasswordException\"?\"password\":i===\"InvalidPDFException\"||i===\"MissingPDFException\"?\"invalid\":\"unknown\",a)}})},window.__password=function(e){var t=A;A=null,t&&t(e)};function W(){if(c.length){var e=o.clientWidth,t=o.clientHeight,n=u.spacing,r=0;c.forEach(function(i){r=Math.max(r,i.w)}),T=u.fit===\"page\"?Math.min((e-n*2)/r,(t-n*2)/c[0].h):(e-n*2)/r;var a=T*p;y.style.padding=n+\"px 0\",y.style.width=Math.max(e,r*a+n*2)+\"px\",c.forEach(function(i,d){i.el.style.width=Math.floor(i.w*a)+\"px\",i.el.style.height=Math.floor(i.h*a)+\"px\",i.el.style.marginBottom=d<c.length-1?n+\"px\":\"0\"})}}function Y(e){e.canvas&&(e.canvas.width=0,e.canvas.height=0,e.canvas.parentNode&&e.canvas.parentNode.removeChild(e.canvas),e.canvas=null),e.scale=0,B(e)}function B(e){if(e.textTask){try{e.textTask.cancel()}catch(t){}e.textTask=null}e.textLayer&&e.textLayer.parentNode&&e.textLayer.parentNode.removeChild(e.textLayer),e.textLayer=null,e.textScale=0}function q(e){var t=T*p;if(!(!u.text||!M.renderTextLayer||e.textLayer&&Math.abs(e.textScale-t)/t<.01)){B(e);var n=document.createElement(\"div\"),r=e.textScale=t;n.className=\"textLayer\",n.style.setProperty(\"--scale-factor\",String(t)),e.textLayer=n,e.el.appendChild(n),Q(e).then(function(a){if(!(e.textLayer!==n||e.textScale!==r))return e.textTask=M.renderTextLayer({textContentSource:a.tc,container:n,viewport:e.page.getViewport({scale:t}),textDivs:[],isOffscreenCanvasSupported:!1}),e.textTask.promise.then(function(){var i=document.createElement(\"div\");i.className=\"endOfContent\",n.appendChild(i)})}).catch(function(){})}}function he(e){var t=Math.min(T*p*le,Math.sqrt(se/(e.w*e.h)));if(e.scale&&Math.abs(e.scale-t)/t<.05)return q(e);if(e.task){if(Math.abs(e.taskScale-t)/t<.05)return;e.task.cancel()}var n=e.page.getViewport({scale:t}),r=document.createElement(\"canvas\");r.width=Math.floor(n.width),r.height=Math.floor(n.height);var a=e.page.render({canvasContext:r.getContext(\"2d\"),viewport:n});e.task=a,e.taskScale=t,a.promise.then(function(){e.task=null,e.canvas&&e.canvas.parentNode&&(e.canvas.width=0,e.canvas.parentNode.removeChild(e.canvas)),e.el.insertBefore(r,e.el.firstChild),e.canvas=r,e.scale=t}).catch(function(){e.task===a&&(e.task=null)}),e.links||ge(e),q(e)}function J(){if(F=!1,!!c.length){var e=o.scrollTop,t=o.clientHeight,n=e+t/2,r=0,a=1/0;c.forEach(function(i,d){var s=i.el.offsetTop,l=i.el.offsetHeight;s+l>=e-t&&s<=e+t*2?he(i):(s+l<e-t*3||s>e+t*4)&&(i.task&&(i.task.cancel(),i.task=null),Y(i));var x=n<s?s-n:n>s+l?n-s-l:0;x<a&&(a=x,r=d)}),r+1!==b&&(b=r+1,f({type:\"page\",page:b,numPages:c.length}))}}function S(){F||(F=!0,requestAnimationFrame(J))}o.addEventListener(\"scroll\",S,{passive:!0}),window.addEventListener(\"resize\",function(){var e=b;W(),C(e||1),S()});function C(e,t){var n=c[Math.max(0,Math.min(c.length-1,e-1))];n&&(o.scrollTop=n.el.offsetTop-u.spacing/2+(t||0)*n.el.offsetHeight,S())}window.__goTo=function(e){C(e)};function de(e,t){var n=e.page.getViewport({scale:1}),r=n.convertToViewportRectangle(t),a=Math.min(r[0],r[2]),i=Math.min(r[1],r[3]);return{l:a/n.width*100,t:i/n.height*100,w:Math.abs(r[2]-r[0])/n.width*100,h:Math.abs(r[3]-r[1])/n.height*100}}function Z(e,t){e.style.left=t.l+\"%\",e.style.top=t.t+\"%\",e.style.width=t.w+\"%\",e.style.height=t.h+\"%\"}function me(e){(typeof e==\"string\"?k.getDestination(e):Promise.resolve(e)).then(function(t){if(!(!t||!t.length)){var n=t[0];return(typeof n==\"object\"?k.getPageIndex(n):Promise.resolve(n)).then(function(r){var a=c[r],i=0;a&&t[1]&&t[1].name===\"XYZ\"&&t[3]!=null&&(i=Math.max(0,Math.min(1,1-t[3]/a.h))),C(r+1,i)})}}).catch(function(){})}function ge(e){e.links=!0,e.page.getAnnotations({intent:\"display\"}).then(function(t){t.forEach(function(n){if(!(n.subtype!==\"Link\"||!(n.url||n.unsafeUrl||n.dest))){var r=document.createElement(\"a\");r.className=\"link\",Z(r,de(e,n.rect)),r.addEventListener(\"click\",function(a){a.preventDefault(),n.url||n.unsafeUrl?f({type:\"link\",url:n.url||n.unsafeUrl}):me(n.dest)}),e.el.appendChild(r)}})}).catch(function(){})}function j(e,t,n,r,a){e=Math.max(1,Math.min(u.maxZoom,e)),t==null&&(r=o.clientWidth/2,a=o.clientHeight/2,t=o.scrollLeft+r,n=o.scrollTop+a);var i=e/p;p=e,W(),o.scrollLeft=t*i-r,o.scrollTop=n*i-a,S(),f({type:\"zoom\",zoom:p})}window.__setZoom=function(e){j(e)};var h=null,w=null,L=null;function G(e,t){return Math.hypot(e.clientX-t.clientX,e.clientY-t.clientY)}o.addEventListener(\"touchstart\",function(e){if(e.touches.length===2){var t=e.touches[0],n=e.touches[1],r=(t.clientX+n.clientX)/2,a=(t.clientY+n.clientY)/2;h={d0:G(t,n),z0:p,s:1,sx:r,sy:a,fx:o.scrollLeft+r,fy:o.scrollTop+a},y.style.transformOrigin=h.fx+\"px \"+h.fy+\"px\",w=null,e.preventDefault()}else e.touches.length===1&&(w={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()})},{passive:!1}),o.addEventListener(\"touchmove\",function(e){h&&e.touches.length===2?(e.preventDefault(),h.s=Math.max(1/h.z0,Math.min(u.maxZoom/h.z0,G(e.touches[0],e.touches[1])/h.d0)),y.style.transform=\"scale(\"+h.s+\")\"):w&&Math.abs(e.touches[0].clientX-w.x)+Math.abs(e.touches[0].clientY-w.y)>12&&(w=null)},{passive:!1});function K(){var e=h;h=null,y.style.transform=\"\",e&&Math.abs(e.s-1)>.01&&j(e.z0*e.s,e.fx,e.fy,e.sx,e.sy)}o.addEventListener(\"touchend\",function(e){if(h){e.touches.length<2&&K();return}if(!(!w||e.touches.length)){var t=w;w=null,!(Date.now()-t.t>300)&&(L&&Date.now()-L.t<320&&Math.abs(L.x-t.x)+Math.abs(L.y-t.y)<30?(L=null,j(p>1.01?1:u.doubleTap,o.scrollLeft+t.x,o.scrollTop+t.y,t.x,t.y)):L=t)}}),o.addEventListener(\"touchcancel\",function(){h&&K(),w=null});var N={},m=[],g=-1;function U(e){for(var t=\"\",n=0;n<e.length;n++){var r=e.charAt(n);t+=(r.normalize?r.normalize(\"NFD\").charAt(0):r).toLowerCase()}return t}function Q(e){return N[e.num]?Promise.resolve(N[e.num]):e.page.getTextContent().then(function(t){var n=[],r=\"\";return t.items.forEach(function(a){a.str!=null&&(n.push({start:r.length,it:a}),r+=a.str+(a.hasEOL?\" \":\"\"))}),N[e.num]={str:U(r),items:n,styles:t.styles,tc:t}})}var X=document.createElement(\"canvas\").getContext(\"2d\");function H(e,t){return X?(X.font=\"100px \"+(t?\"serif\":\"sans-serif\"),X.measureText(e).width):e.length}function ve(e,t,n,r){var a=e.page.getViewport({scale:1}),i=[],d=t.styles||{};return t.items.forEach(function(s){var l=s.it,x=l.str.length,E=Math.max(n,s.start),v=Math.min(r,s.start+x);if(!(v<=E||!x)){var D=M.Util.transform(a.transform,l.transform),ae=Math.hypot(D[2],D[3]),re=l.width*a.scale,z=d[l.fontName],I=z&&/serif/i.test(z.fontFamily)&&!/sans/i.test(z.fontFamily),ie=H(l.str,I)||1,oe=H(l.str.slice(0,E-s.start),I)/ie*re,we=H(l.str.slice(0,v-s.start),I)/ie*re;i.push({l:(D[4]+oe)/a.width*100,t:(D[5]-ae)/a.height*100,w:(we-oe)/a.width*100,h:ae*1.2/a.height*100})}}),i}function $(){for(var e=y.querySelectorAll(\".hl\"),t=0;t<e.length;t++)e[t].parentNode.removeChild(e[t])}function ee(){for(var e=y.querySelectorAll(\".hl.cur\"),t=0;t<e.length;t++)e[t].className=\"hl\";var n=m[g];if(n){n.els.forEach(function(i){i.className=\"hl cur\"});var r=c[n.page-1],a=n.rects[0];o.scrollTop=r.el.offsetTop+a.t/100*r.el.offsetHeight-o.clientHeight/3,o.scrollLeft=Math.max(0,r.el.offsetLeft+a.l/100*r.el.offsetWidth-o.clientWidth/3),f({type:\"search\",count:m.length,index:g})}}window.__search=function(e,t){$(),m=[],g=-1;var n=U(String(e||\"\").trim()),r=_;if(!n||!k)return f({type:\"search\",id:t,count:0,index:-1});var a=Promise.resolve();c.forEach(function(i){a=a.then(function(){return Q(i).then(function(d){for(var s=d.str.indexOf(n);s>=0;s=d.str.indexOf(n,s+n.length)){var l=ve(i,d,s,s+n.length);if(l.length){var x=l.map(function(E){var v=document.createElement(\"div\");return v.className=\"hl\",Z(v,E),i.el.appendChild(v),v});m.push({page:i.num,rects:l,els:x})}}})})}),a.then(function(){r===_&&(g=m.length?0:-1,g>=0&&ee(),f({type:\"search\",id:t,count:m.length,index:g}))})},window.__searchStep=function(e){m.length&&(g=(g+e+m.length)%m.length,ee())},window.__clearSearch=function(){$(),m=[],g=-1};var te=null,ne=\"\";document.addEventListener(\"selectionchange\",function(){clearTimeout(te),te=setTimeout(function(){var e=String(window.getSelection?window.getSelection():\"\");e!==ne&&(ne=e,f({type:\"selection\",text:e}))},250)}),window.__clearSelection=function(){window.getSelection&&window.getSelection().removeAllRanges()},window.__pure={fold:U},window.__state=function(){return{zoom:p,page:b,numPages:c.length,rendered:c.filter(function(e){return e.canvas}).map(function(e){return e.num}),text:c.filter(function(e){return e.textLayer}).map(function(e){return e.num}),matches:m.length,cur:g}},ce()})();";
const CHUNK = 512 * 1024;
const RoundButton = ({ icon, onPress, label, active }) => (<Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={8} style={({ pressed }) => ({ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.55)', opacity: pressed ? 0.6 : 1 })}>
        <Icon name={icon} size={22} color={'white'}/>
    </Pressable>);
const sourceKey = (s) => (typeof s === 'string' ? s : 'uri' in s ? `${s.uri}|${JSON.stringify(s.headers ?? {})}` : `b64:${s.base64.length}:${s.base64.slice(0, 64)}`);
const readSource = async (s) => {
    if (typeof s === 'object' && 'base64' in s)
        return s.base64.replace(/^data:[^,]*,/, '');
    const uri = typeof s === 'string' ? s : s.uri, data = await toDataUri(uri, typeof s === 'string' ? undefined : s.headers);
    return data.slice(data.indexOf(',') + 1);
};
export const PDFViewer = forwardRef((rawProps, ref) => {
    const [p] = useThemeProps('PDFViewer', rawProps);
    const { source, password, initialPage = 1, fit = 'width', spacing = 8, maxZoom = 5, doubleTapZoom = 2.5, showPageIndicator = true, showSearch = true, backgroundColor = '#525659', pdfjsUrl, textSelection = true, onTextSelect, onLoad, onPageChange, onError, onLinkPress, onClose, variant: _v, ...boxProps } = p;
    const WebView = loadWebView();
    const insets = useSafeAreaInsets();
    const { web, run, onMessage } = useWebBridge(msg => handle(msg));
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState(null);
    const [progress, setProgress] = useState(0);
    const [page, setPage] = useState({ page: 0, numPages: 0 });
    const [wrongPassword, setWrongPassword] = useState(false);
    const [typedPassword, setTypedPassword] = useState('');
    const passwordInput = useRef(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [found, setFound] = useState(null);
    const searches = useRef(new Map());
    const searchId = useRef(0);
    const [attempt, setAttempt] = useState(0);
    const latest = useRef({ onLoad, onPageChange, onError, onLinkPress, onTextSelect });
    latest.current = { onLoad, onPageChange, onError, onLinkPress, onTextSelect };
    const html = useMemo(() => {
        const lib = bundled, base = pdfjsUrl?.replace(/\/$/, '') ?? cdnBase(lib?.version ?? PDFJS_VERSION);
        return { html: viewerDocument({ inline: !!lib, lib: `${base}/legacy/build/`, cmaps: `${base}/cmaps/`, fonts: `${base}/standard_fonts/`, spacing, fit, maxZoom, doubleTap: doubleTapZoom, bg: backgroundColor, initialPage, text: textSelection }, lib) };
    }, []);
    const fail = (e) => { setError(e); setStatus('error'); latest.current.onError?.(e); };
    useEffect(() => {
        let alive = true;
        setStatus('loading');
        setError(null);
        setProgress(0);
        setFound(null);
        setWrongPassword(false);
        readSource(source).then(b64 => {
            if (!alive)
                return;
            for (let i = 0; i < b64.length; i += CHUNK)
                run(`window.__chunk(${jsValue(b64.slice(i, i + CHUNK))})`);
            run(`window.__open(${jsValue({ password })})`);
        }).catch(e => { if (alive)
            fail({ code: 'network', message: String(e?.message ?? e) }); });
        return () => { alive = false; };
    }, [sourceKey(source), attempt]);
    const search = (q) => new Promise(resolve => {
        const id = ++searchId.current;
        searches.current.set(id, resolve);
        run(`window.__search(${jsValue(q)},${id})`);
    });
    useImperativeHandle(ref, () => ({
        goToPage: n => run(`window.__goTo(${Number(n) || 1})`),
        search,
        searchNext: () => run('window.__searchStep(1)'),
        searchPrev: () => run('window.__searchStep(-1)'),
        clearSearch: () => { run('window.__clearSearch()'); setFound(null); },
        setZoom: z => run(`window.__setZoom(${Number(z) || 1})`),
        clearSelection: () => run('window.__clearSelection()'),
    }));
    const handle = (msg) => {
        switch (msg.type) {
            case 'progress':
                setProgress(msg.value);
                break;
            case 'password':
                setStatus('password');
                setWrongPassword(!!msg.incorrect);
                setTypedPassword('');
                setTimeout(() => passwordInput.current?.focus(), 150);
                break;
            case 'loaded':
                setStatus('ready');
                setPage(prev => ({ page: prev.page || initialPage, numPages: msg.numPages }));
                latest.current.onLoad?.({ numPages: msg.numPages, title: msg.title });
                break;
            case 'page':
                setPage({ page: msg.page, numPages: msg.numPages });
                latest.current.onPageChange?.(msg.page, msg.numPages);
                break;
            case 'link':
                if (latest.current.onLinkPress?.(msg.url) !== false && /^(https?:|mailto:|tel:)/i.test(msg.url))
                    Linking.openURL(msg.url).catch(() => { });
                break;
            case 'search':
                setFound({ count: msg.count, index: msg.index });
                if (msg.id) {
                    searches.current.get(msg.id)?.(msg.count);
                    searches.current.delete(msg.id);
                }
                break;
            case 'selection':
                latest.current.onTextSelect?.(msg.text ?? '');
                break;
            case 'error':
                fail({ code: msg.code, message: msg.message });
                break;
        }
    };
    if (!WebView)
        return <MissingWebView name="PDFViewer" {...boxProps}/>;
    const top = onClose ? insets.top : 0;
    const submitPassword = () => { Keyboard.dismiss(); setStatus('loading'); run(`window.__password(${jsValue(typedPassword)})`); };
    return (<Box flex={viewerFlex(boxProps)} style={{ backgroundColor, paddingTop: top }} overflow="hidden" {...boxProps}>
            <WebView ref={web} originWhitelist={['*']} source={html} onMessage={onMessage} style={{ flex: 1, backgroundColor }} containerStyle={{ backgroundColor }} bounces={false} overScrollMode="never" nestedScrollEnabled setSupportMultipleWindows={false} javaScriptEnabled/>
            {status === 'loading' && (<View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 8 }]}>
                    <Spinner color={'white'}/>
                    {progress > 0 && progress < 1 && <Text color="white" fontSize={13}>{`${Math.round(progress * 100)} %`}</Text>}
                </View>)}
            {status === 'error' && (<View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 }]}>
                    <Icon name={'file-warning'} size={42} color={'white'}/>
                    <Text color="white" textAlign="center">{libT('pdfError')}</Text>
                    {!!error?.message && <Text fontSize={12} textAlign="center" style={{ color: '#ddd' }} numberOfLines={3}>{error.message}</Text>}
                    {error?.code !== 'invalid' && (<Pressable onPress={() => setAttempt(a => a + 1)} accessibilityRole="button" accessibilityLabel="retry" style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.18)' }}>
                            <Text color="white">{libT('retry')}</Text>
                        </Pressable>)}
                </View>)}
            {status === 'password' && (<View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.35)' }]}>
                    <View style={{ width: '100%', maxWidth: 340, backgroundColor: '#fff', borderRadius: 14, padding: 18, gap: 12 }}>
                        <Text fontWeight="600">{libT('pdfPassword')}</Text>
                        <TextInput ref={passwordInput} value={typedPassword} onChangeText={setTypedPassword} secureTextEntry autoFocus placeholder={libT('password')} accessibilityLabel="password" onSubmitEditing={submitPassword} style={{ borderWidth: 1, borderColor: wrongPassword ? '#ef4444' : '#d1d5db', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, color: '#111' }}/>
                        {wrongPassword && <Text fontSize={12} style={{ color: '#ef4444' }}>{libT('wrongPassword')}</Text>}
                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
                            {onClose && <Pressable onPress={() => { Keyboard.dismiss(); onClose(); }} accessibilityRole="button" accessibilityLabel="cancelPassword" style={{ padding: 8 }}><Text>{libT('cancel')}</Text></Pressable>}
                            <Pressable onPress={submitPassword} accessibilityRole="button" accessibilityLabel="submitPassword" style={{ padding: 8 }}><Text fontWeight="600" color="primary.100">{libT('open')}</Text></Pressable>
                        </View>
                    </View>
                </View>)}
            
            <View pointerEvents="box-none" style={{ position: 'absolute', top: top + 8, left: 8 + (onClose ? insets.left : 0), right: 8 + (onClose ? insets.right : 0), zIndex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {onClose && <RoundButton icon="x" label="close" onPress={onClose}/>}
                <View style={{ flex: 1 }} pointerEvents="box-none"/>
                {showSearch && status === 'ready' && (searchOpen ? (<View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 20, paddingLeft: 12, flexShrink: 1, flexGrow: 1, maxWidth: 420 }}>
                        <TextInput value={query} onChangeText={q => setQuery(q.replace(/\s*\n\s*/g, ' '))} numberOfLines={1} autoFocus returnKeyType="search" placeholder={libT('search')} placeholderTextColor="rgba(255,255,255,0.6)" accessibilityLabel="searchInput" onSubmitEditing={() => { if (found && found.count && query.trim())
            run('window.__searchStep(1)');
        else
            search(query); }} style={{ flex: 1, color: '#fff', paddingVertical: 8 }}/>
                        {found && <Text fontSize={12} style={{ color: '#ddd', marginHorizontal: 4 }}>{found.count ? `${found.index + 1}/${found.count}` : libT('noResults')}</Text>}
                        <RoundButton icon="chevron-up" label="searchPrev" onPress={() => run('window.__searchStep(-1)')}/>
                        <RoundButton icon="chevron-down" label="searchNext" onPress={() => (found ? run('window.__searchStep(1)') : search(query))}/>
                        <RoundButton icon="x" label="closeSearch" onPress={() => { setSearchOpen(false); setQuery(''); setFound(null); run('window.__clearSearch()'); }}/>
                    </View>) : <RoundButton icon="search" label="openSearch" onPress={() => setSearchOpen(true)}/>)}
            </View>
            
            <SearchReset query={query} onChange={() => setFound(null)}/>
            {showPageIndicator && status === 'ready' && page.numPages > 0 && (<View pointerEvents="none" style={{ position: 'absolute', bottom: (onClose ? insets.bottom : 0) + 14, left: 0, right: 0, alignItems: 'center' }}>
                    <Text color="white" fontSize={13} style={{ backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' }}>
                        {`${page.page || 1} / ${page.numPages}`}
                    </Text>
                </View>)}
        </Box>);
});
const SearchReset = ({ query, onChange }) => {
    const first = useRef(true);
    useEffect(() => { if (first.current) {
        first.current = false;
        return;
    } onChange(); }, [query]);
    return null;
};
export const openPDFViewer = (source, options) => openModal({
    animationType: 'slideUp',
    buttonClose: false,
    safeAreaLeft: false,
    safeAreaRight: false,
    _contentStyle: { h: '100%', my: 0, roundedTop: 0, roundedBottom: 0, bg: (options?.backgroundColor ?? '#525659') },
    children: ({ close }) => <PDFViewer source={source} onClose={() => close()} {...options}/>,
});
