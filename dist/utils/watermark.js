import React from "react";
import { View } from "react-native";
import RootSiblings from "react-native-root-siblings";
import { jsValue, loadWebView, toDataUri } from "./webview";
const HTML = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width"></head><body><script>(function(){var h=function(r){window.ReactNativeWebView.postMessage(JSON.stringify(r))};window.__wm=function(r){var i=new Image;i.onerror=function(){h({type:"error",message:"No se pudo leer la imagen"})},i.onload=function(){try{var e=i.naturalWidth,t=i.naturalHeight;if(r.maxSize&&Math.max(e,t)>r.maxSize){var N=r.maxSize/Math.max(e,t);e=Math.round(e*N),t=Math.round(t*N)}var p=document.createElement("canvas");p.width=e,p.height=t;var a=p.getContext("2d");a.drawImage(i,0,0,e,t);var u=r.lines,o=r.fontSize||Math.max(10,Math.round(Math.min(e,t)*.035)),R=function(n){return(r.bold?"bold ":"")+n+"px sans-serif"};a.font=R(o);var T=function(){return Math.max.apply(null,u.map(function(n){return a.measureText(n).width}))},v=T();r.position!=="tile"&&v>e*.9&&(o=Math.max(8,Math.floor(o*e*.9/v)),a.font=R(o),v=T());var d=Math.round(o*1.25),m=r.margin!=null?r.margin:Math.round(o/2);if(a.textBaseline="top",r.position==="tile"){a.save(),a.translate(e/2,t/2),a.rotate((r.angle==null?-30:r.angle)*Math.PI/180),a.fillStyle=r.color,a.textAlign="center";for(var f=Math.sqrt(e*e+t*t),s=v+o*3,q=d*u.length+o*3,S=-f/2;S<f/2;S+=q)for(var U=Math.round((S+f)/q)%2*s/2,g=-f/2-s+U;g<f/2+s;g+=s)u.forEach(function(n,I){a.fillText(n,g,S+I*d)});a.restore()}else{var M=v+m*2,O=d*u.length+m*2-(d-o),l=r.position,y=l==="center"?(e-M)/2:l.indexOf("left")>=0?0:e-M,A=l==="center"?(t-O)/2:l.indexOf("top")===0?0:t-O;r.background&&(a.fillStyle=r.background,a.fillRect(y,A,M,O)),a.fillStyle=r.color;var E=l==="center"?"center":l.indexOf("left")>=0?"left":"right";a.textAlign=E;var W=E==="center"?y+M/2:E==="left"?y+m:y+M-m;u.forEach(function(n,I){a.fillText(n,W,A+m+I*d)})}var _=r.format==="png"?"image/png":"image/jpeg";h({type:"done",dataUri:p.toDataURL(_,r.quality),width:e,height:t})}catch(n){h({type:"error",message:String(n&&n.message||n)})}},i.src=r.src},h({type:"ready"})})();</script></body></html>`;
export const watermarkImage = async (source, options) => {
    const WebView = loadWebView();
    if (!WebView)
        throw new Error('watermarkImage necesita react-native-webview: npx expo install react-native-webview');
    const { text, date, position = 'bottom-right', fontSize, color = '#000000b3', background = '#dddddd77', bold, margin, angle, maxSize, format = 'jpeg', quality = 0.9, headers, timeout = 30000, } = options;
    const lines = (Array.isArray(text) ? text : String(text ?? '').split('\n')).filter(l => l !== '');
    if (date)
        lines.push(new Date().toLocaleString());
    const src = await toDataUri(source, headers);
    const cfg = { src, lines, position, fontSize, color, background, bold, margin, angle, maxSize, format, quality };
    return new Promise((resolve, reject) => {
        let sibling = null;
        let ref = null;
        let done = false;
        const finish = (fn) => {
            if (done)
                return;
            done = true;
            clearTimeout(timer);
            fn();
            setTimeout(() => sibling?.destroy());
        };
        const timer = setTimeout(() => finish(() => reject(new Error('watermarkImage: tiempo agotado'))), timeout);
        const onMessage = (e) => {
            let msg;
            try {
                msg = JSON.parse(e.nativeEvent.data);
            }
            catch {
                return;
            }
            if (msg.type === 'ready')
                ref?.injectJavaScript(`window.__wm(${jsValue(cfg)});true;`);
            else if (msg.type === 'error')
                finish(() => reject(new Error(msg.message)));
            else if (msg.type === 'done') {
                const dataUri = msg.dataUri;
                finish(() => resolve({
                    dataUri,
                    base64: dataUri.slice(dataUri.indexOf(',') + 1),
                    mimeType: format === 'png' ? 'image/png' : 'image/jpeg',
                    width: msg.width,
                    height: msg.height,
                }));
            }
        };
        sibling = new RootSiblings(<View pointerEvents="none" style={{ position: 'absolute', left: -10, top: -10, width: 1, height: 1, opacity: 0 }}>
                <WebView ref={(r) => { ref = r; }} source={{ html: HTML }} originWhitelist={['*']} javaScriptEnabled onMessage={onMessage} onError={() => finish(() => reject(new Error('watermarkImage: no se pudo cargar el WebView')))}/>
            </View>);
    });
};
