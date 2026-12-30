import { onBack } from "./utils/back";
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Image as RNImage, Keyboard, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Box } from "./Box";
import { Icon } from "./Icon";
import { Menu } from "./Menu";
import { openModal } from "./Modal";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { libT } from "./utils/translate";
import { readableColor } from "./utils/helpers";
import { useThemeProps } from "./utils/useThemeProps";
import { jsValue, loadWebView, MissingWebView, toDataUri, useWebBridge, viewerFlex } from "./utils/webview";
export const IMAGE_EDITOR_TOOLS = [
    'move', 'pencil', 'highlighter', 'line', 'arrow', 'doubleArrow', 'square', 'rounded', 'circle', 'triangle', 'star', 'bubble',
    'text', 'sticker', 'fill', 'pixelate', 'blur', 'eraser',
];
export const IMAGE_EDITOR_FONTS = [
    { id: 'sans', label: 'Clásica', css: '-apple-system, Roboto, "Helvetica Neue", Arial, sans-serif', weight: 700, android: 'sans-serif' },
    { id: 'serif', label: 'Serif', css: 'Georgia, "Times New Roman", serif', weight: 700, ios: 'Georgia', android: 'serif' },
    { id: 'condensed', label: 'Titular', css: '"Futura-CondensedExtraBold", Impact, "sans-serif-condensed", "Arial Narrow", sans-serif', weight: 800, ios: 'Futura-CondensedExtraBold', android: 'sans-serif-condensed' },
    { id: 'mono', label: 'Máquina', css: '"Courier New", Courier, monospace', weight: 700, ios: 'Courier New', android: 'monospace' },
    { id: 'hand', label: 'A mano', css: '"Marker Felt", "Chalkboard SE", casual, "Comic Sans MS", cursive', weight: 400, ios: 'Marker Felt', android: 'casual' },
    { id: 'script', label: 'Cursiva', css: '"Snell Roundhand", "Dancing Script", cursive', weight: 700, ios: 'Snell Roundhand', android: 'cursive' },
];
export const IMAGE_EDITOR_ADJUSTMENTS = ['exposure', 'brightness', 'contrast', 'saturation', 'vibrance', 'warmth', 'tint', 'highlights', 'shadows', 'vignette'];
export const IMAGE_EDITOR_FILTERS = [
    { id: 'original', label: 'Original', adjust: {} },
    { id: 'mono', label: 'B/N', adjust: { mono: 100, contrast: 12 } },
    { id: 'sepia', label: 'Sepia', adjust: { sepia: 100, contrast: 5 } },
    { id: 'vivid', label: 'Vívido', adjust: { saturation: 30, vibrance: 25, contrast: 15 } },
    { id: 'warm', label: 'Cálido', adjust: { warmth: 35, saturation: 10 } },
    { id: 'cool', label: 'Frío', adjust: { warmth: -35, tint: 5 } },
    { id: 'vintage', label: 'Vintage', adjust: { sepia: 35, contrast: -10, vignette: 40, highlights: -15 } },
    { id: 'fade', label: 'Suave', adjust: { contrast: -25, shadows: 25, saturation: -20 } },
    { id: 'drama', label: 'Drama', adjust: { contrast: 35, shadows: -20, highlights: -20, vignette: 30 } },
];
const COLORS = ['#ffffff', '#111827', '#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899'];
const LINE_WIDTHS = [3, 6, 10, 16, 24];
const SHAPE_TOOLS = ['line', 'arrow', 'doubleArrow', 'square', 'rounded', 'circle', 'triangle', 'star', 'bubble'];
const PRIVACY_TOOLS = ['pixelate', 'blur'];
const CLOSED_TOOLS = ['square', 'rounded', 'circle', 'triangle', 'star', 'bubble'];
const ICONS = {
    move: 'move', pencil: 'pencil-line', highlighter: 'highlighter', line: 'minus', arrow: 'arrow-up-right', doubleArrow: 'arrows-left-right',
    square: 'square', rounded: 'rounded-corner', circle: 'circle', triangle: 'triangle', star: 'star',
    bubble: 'message', text: 'type', sticker: 'sticker', fill: 'paint-bucket', pixelate: 'grid-3x3', blur: 'blur',
    eraser: 'eraser', crop: 'crop', shapes: 'shapes', privacy: 'eye-off', adjust: 'sliders',
};
const ADJUST_ICONS = {
    exposure: 'sun', brightness: 'brightness', contrast: 'contrast', saturation: 'droplet', vibrance: 'sparkles', warmth: 'thermometer',
    tint: 'palette', highlights: 'sun-dim', shadows: 'moon', vignette: 'circle-dot',
};
const TEXT_PX = 30;
const STICKER_PX = 120;
const readable = (hex) => readableColor(hex);
const stickerUri = (u) => (typeof u === 'number' ? RNImage.resolveAssetSource?.(u)?.uri ?? '' : typeof u === 'string' ? u : u?.uri ?? '');
const stickerOf = (s) => (typeof s === 'object' ? s : { uri: s });
const sameAdjust = (a, b) => {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    return [...keys].every(k => (a[k] ?? 0) === (b[k] ?? 0));
};
const editorDocument = (cfg) => `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
html,body{margin:0;height:100%;background:${cfg.bg};overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}
#base,#draw{position:absolute;left:0;top:0}
#crop{position:absolute;display:none;border:2px dashed #fff;box-shadow:0 0 0 9999px rgba(0,0,0,.55);pointer-events:none}
</style></head>
<body><canvas id="base"></canvas><canvas id="draw"></canvas><div id="crop"></div>
<script>window.__CFG=${jsValue(cfg)};</script>
<script>${EDITOR_SCRIPT}</script></body></html>`;
const EDITOR_SCRIPT = "(function(){var V=window.__CFG,Xt=window.ReactNativeWebView;function F(t){Xt&&Xt.postMessage(JSON.stringify(t))}var Ft=document.getElementById(\"base\"),Ut=document.getElementById(\"draw\"),nt=document.getElementById(\"crop\"),B=Ft.getContext(\"2d\"),c=Ut.getContext(\"2d\"),Yt=document.createElement(\"canvas\").getContext(\"2d\"),mt=document.createElement(\"canvas\"),ut=document.createElement(\"canvas\"),Ct=ut.getContext(\"2d\"),E=null,at=null,Rt=\"\",P=window.devicePixelRatio||1,y=1,v=1,Y=0,G=0,w=1,z=0,O=0,d={rot:0,crop:{x:0,y:0,w:1,h:1},adjust:{},ops:[]},Z=[],q=[],p=V.tool,R={color:V.color,width:V.width,fill:\"none\",dash:\"solid\",fillMode:\"drawing\"},D=null,k=null,x=-1,Q=-1,h=null,X=null,rt=null,jt=!1,wt={},st={},xt=[],Gt={pencil:1,highlighter:1,eraser:1},gt={line:1,arrow:1,doubleArrow:1},$={pixelate:1,blur:1},it={square:1,rounded:1,circle:1,triangle:1,star:1,bubble:1},ve={text:1,sticker:1},me=1.25,Zt=13,we=900;function W(t){return JSON.parse(JSON.stringify(t))}function L(t,e){return Math.sqrt(t*e)}function Kt(t){var e=String(t).replace(\"#\",\"\");return e.length===3&&(e=e[0]+e[0]+e[1]+e[1]+e[2]+e[2]),parseInt(e.slice(0,6),16)}function Vt(t){var e=Kt(t);return isNaN(e)?[0,0,0]:[e>>16&255,e>>8&255,e&255]}function xe(t,e){var a=Kt(t);return isNaN(a)?t:\"rgba(\"+(a>>16&255)+\",\"+(a>>8&255)+\",\"+(a&255)+\",\"+e+\")\"}function qt(t){var e=Vt(t);return(.299*e[0]+.587*e[1]+.114*e[2])/255>.6?\"#111111\":\"#ffffff\"}function ge(t,e,a){return\"#\"+[t,e,a].map(function(n){var r=Math.round(n).toString(16);return r.length<2?\"0\"+r:r}).join(\"\")}function Qt(){var t=E.naturalWidth,e=E.naturalHeight;return d.rot%2?{w:e,h:t}:{w:t,h:e}}function Mt(){var t=Qt();return{x:d.crop.x*t.w,y:d.crop.y*t.h,w:d.crop.w*t.w,h:d.crop.h*t.h}}function Me(t){return t?{type:t.type,color:t.color,fill:t.fill,dash:t.dash,text:t.type===\"text\"?t.text:void 0,hasWidth:t.width!=null&&t.type!==\"eraser\",closed:!!it[t.type],dashable:!!(gt[t.type]||it[t.type]||t.type===\"pencil\")}:null}function T(){F({type:\"state\",canUndo:Z.length>0,canRedo:q.length>0,hasSelection:!!k,changed:Z.length>0,selected:x>=0?Me(d.ops[x]):null,adjust:d.adjust,zoom:w})}function J(t){Z.push(W(d)),q=[],t()}function $t(t){for(var e in t)if(t[e]&&e!==\"vignette\")return!1;return!0}function At(t,e){for(var a=Math.pow(2,(e.exposure||0)/100*1.2),n=(e.brightness||0)*.6,r=(e.contrast||0)*1.28,i=259*(r+255)/(255*(259-r)),l=1+(e.saturation||0)/100,u=(e.vibrance||0)/100,f=(e.warmth||0)/100,o=(e.tint||0)/100,s=(e.highlights||0)/100,m=(e.shadows||0)/100,M=(e.mono||0)/100,C=(e.sepia||0)/100,g=0;g<t.length;g+=4){var I=t[g]*a+n+30*f+12*o,_=t[g+1]*a+n-24*o,b=t[g+2]*a+n-30*f+12*o;if(s||m){var j=Math.max(0,Math.min(1,(.299*I+.587*_+.114*b)/255)),A=s*90*j*j+m*90*(1-j)*(1-j);I+=A,_+=A,b+=A}if(r&&(I=(I-128)*i+128,_=(_-128)*i+128,b=(b-128)*i+128),l!==1||u){var N=.299*I+.587*_+.114*b,tt=l;if(u){var ot=Math.max(I,_,b),Pt=Math.min(I,_,b),ft=ot>0?(ot-Pt)/Math.max(ot,1):0;tt*=1+u*(1-Math.min(1,ft))}I=N+(I-N)*tt,_=N+(_-N)*tt,b=N+(b-N)*tt}if(M){var et=.299*I+.587*_+.114*b;I+=(et-I)*M,_+=(et-_)*M,b+=(et-b)*M}if(C){var vt=.393*I+.769*_+.189*b,Dt=.349*I+.686*_+.168*b,ht=.272*I+.534*_+.131*b;I+=(vt-I)*C,_+=(Dt-_)*C,b+=(ht-b)*C}t[g]=I,t[g+1]=_,t[g+2]=b}}function Nt(t,e,a){var n=d.adjust.vignette||0;if(n){var r=Math.sqrt(e*e+a*a)/2,i=t.createRadialGradient(e/2,a/2,r*.35,e/2,a/2,r),l=n>0?\"0,0,0\":\"255,255,255\";i.addColorStop(0,\"rgba(\"+l+\",0)\"),i.addColorStop(1,\"rgba(\"+l+\",\"+Math.abs(n)/100*.75+\")\"),t.save(),t.fillStyle=i,t.fillRect(0,0,e,a),t.restore()}}function Wt(){var t=JSON.stringify(d.adjust);if(t===Rt&&at)return!1;if(Rt=t,$t(d.adjust))return at=E,!0;var e=Math.min(1,2e3/Math.max(E.naturalWidth,E.naturalHeight)),a=document.createElement(\"canvas\");a.width=Math.max(1,Math.round(E.naturalWidth*e)),a.height=Math.max(1,Math.round(E.naturalHeight*e));var n=a.getContext(\"2d\");n.drawImage(E,0,0,a.width,a.height);var r=n.getImageData(0,0,a.width,a.height);return At(r.data,d.adjust),n.putImageData(r,0,0),at=a,!0}function pt(t,e,a,n){var r=Qt(),i=Mt();t.save(),t.scale(e/i.w,a/i.h),t.translate(-i.x,-i.y),d.rot===1?(t.translate(r.w,0),t.rotate(Math.PI/2)):d.rot===2?(t.translate(r.w,r.h),t.rotate(Math.PI)):d.rot===3&&(t.translate(0,r.h),t.rotate(-Math.PI/2)),t.drawImage(n||E,0,0,E.naturalWidth,E.naturalHeight),t.restore()}function Ht(t,e,a,n,r,i){i=Math.max(0,Math.min(i,n/2,r/2)),t.moveTo(e+i,a),t.arcTo(e+n,a,e+n,a+r,i),t.arcTo(e+n,a+r,e,a+r,i),t.arcTo(e,a+r,e,a,i),t.arcTo(e,a,e+n,a,i),t.closePath()}function te(t,e){return(t.weight||700)+\" \"+e+\"px \"+t.font}function ee(t,e,a){var n=t.size*L(e,a);Yt.font=te(t,n);var r=String(t.text).split(\"\\n\"),i=r.map(function(f){return Yt.measureText(f).width}),l=Math.max.apply(null,i.concat([n*.5])),u=n*me;return{px:n,lines:r,widths:i,w:l,h:r.length*u,lh:u,pad:t.bg===\"solid\"||t.bg===\"soft\"?n*.35:n*.12}}function ne(t,e,a,n){var r=e.widths[a];return t.align===\"left\"?n-e.w/2:t.align===\"right\"?n+e.w/2-r:n-r/2}function U(t,e,a){if(t.type===\"text\"){var n=ee(t,e,a);return{x:t.x*e-n.w/2-n.pad,y:t.y*a-n.h/2,w:n.w+n.pad*2,h:n.h}}if(t.type===\"sticker\"){var r=t.size*L(e,a),i=r*t.aspect;return{x:t.x*e-r/2,y:t.y*a-i/2,w:r,h:i}}if(t.type===\"fill\")return{x:t.x*e,y:t.y*a,w:0,h:0};var l=1/0,u=1/0,f=-1/0,o=-1/0;(t.points||[t.a,t.b]).forEach(function(m){l=Math.min(l,m.x),u=Math.min(u,m.y),f=Math.max(f,m.x),o=Math.max(o,m.y)});var s=$[t.type]?0:t.width*L(e,a)/2;return{x:l*e-s,y:u*a-s,w:(f-l)*e+s*2,h:(o-u)*a+s*2}}function dt(t){return{x:t.x+t.w/2,y:t.y+t.h/2}}function pe(t){return t.dx||t.dy||t.s&&t.s!==1||t.rot}function _e(t,e,a,n){if(pe(e)){var r=dt(U(e,a,n));t.translate(r.x+(e.dx||0)*a,r.y+(e.dy||0)*n),e.rot&&t.rotate(e.rot),e.s&&e.s!==1&&t.scale(e.s,e.s),t.translate(-r.x,-r.y)}}function be(t,e){var a=dt(U(t,y,v)),n=e.x-a.x-(t.dx||0)*y,r=e.y-a.y-(t.dy||0)*v,i=-(t.rot||0),l=t.s||1;return{x:(n*Math.cos(i)-r*Math.sin(i))/l+a.x,y:(n*Math.sin(i)+r*Math.cos(i))/l+a.y}}function ae(t,e){var a=dt(U(t,y,v)),n=t.s||1,r=t.rot||0,i=(e.x-a.x)*n,l=(e.y-a.y)*n;return{x:i*Math.cos(r)-l*Math.sin(r)+a.x+(t.dx||0)*y,y:i*Math.sin(r)+l*Math.cos(r)+a.y+(t.dy||0)*v}}function re(t,e,a){var n=a.x-e.x,r=a.y-e.y,i=n*n+r*r,l=i?Math.max(0,Math.min(1,((t.x-e.x)*n+(t.y-e.y)*r)/i)):0;return Math.hypot(t.x-e.x-n*l,t.y-e.y-r*l)}function ct(t){return{x:t.x*y,y:t.y*v}}function Te(t,e,a,n){if(t.moveTo(e[0].x*a,e[0].y*n),e.length<3){var r=e[e.length-1];t.lineTo(r.x*a+(e.length===1?.01:0),r.y*n);return}for(var i=1;i<e.length-1;i++)t.quadraticCurveTo(e[i].x*a,e[i].y*n,(e[i].x+e[i+1].x)/2*a,(e[i].y+e[i+1].y)/2*n);var l=e[e.length-1];t.lineTo(l.x*a,l.y*n)}function ie(t,e,a,n,r,i){var l=Math.atan2(r-a,n-e);t.moveTo(n-i*Math.cos(l-.5),r-i*Math.sin(l-.5)),t.lineTo(n,r),t.lineTo(n-i*Math.cos(l+.5),r-i*Math.sin(l+.5))}function Se(t,e,a,n){var r=e.a.x*a,i=e.a.y*n,l=e.b.x*a,u=e.b.y*n,f=e.type,o=Math.min(r,l),s=Math.min(i,u),m=Math.abs(l-r),M=Math.abs(u-i);if(gt[f])t.moveTo(r,i),t.lineTo(l,u);else if(f===\"square\")t.rect(o,s,m,M);else if(f===\"rounded\")Ht(t,o,s,m,M,Math.min(m,M)*.2);else if(f===\"circle\")t.ellipse(o+m/2,s+M/2,m/2,M/2,0,0,Math.PI*2);else if(f===\"triangle\")t.moveTo(o+m/2,s),t.lineTo(o+m,s+M),t.lineTo(o,s+M),t.closePath();else if(f===\"star\"){for(var C=0;C<10;C++){var g=-Math.PI/2+C*Math.PI/5,I=C%2?.45:1,_=o+m/2+Math.cos(g)*m/2*I,b=s+M/2+Math.sin(g)*M/2*I;C?t.lineTo(_,b):t.moveTo(_,b)}t.closePath()}else if(f===\"bubble\"){var j=M*.78,A=s+j,N=Math.max(0,Math.min(m/2,j/2,Math.min(m,j)*.25));t.moveTo(o+N,s),t.arcTo(o+m,s,o+m,A,N),t.arcTo(o+m,A,o,A,N),t.lineTo(o+m*.42,A),t.lineTo(o+m*.18,s+M),t.lineTo(o+m*.26,A),t.arcTo(o,A,o,s,N),t.arcTo(o,s,o+m,s,N),t.closePath()}}function Ie(t,e,a,n){var r=e.width*L(a,n),i=e.type;if(t.lineCap=\"round\",t.lineJoin=\"round\",t.lineWidth=r,i===\"eraser\"?(t.globalCompositeOperation=\"destination-out\",t.strokeStyle=\"#000\"):t.strokeStyle=e.color,i===\"highlighter\"&&(t.globalAlpha=.42,t.lineCap=\"square\"),e.dash===\"dashed\"?t.setLineDash([r*3,r*2.2]):e.dash===\"dotted\"&&t.setLineDash([.001,r*2]),t.beginPath(),e.points?Te(t,e.points,a,n):Se(t,e,a,n),it[i]&&e.fill&&e.fill!==\"none\"&&(t.fillStyle=e.fill===\"soft\"?xe(e.color,.35):e.color,t.fill()),t.stroke(),i===\"arrow\"||i===\"doubleArrow\"){var l=r*3+L(a,n)*.015,u=e.a.x*a,f=e.a.y*n,o=e.b.x*a,s=e.b.y*n;t.setLineDash([]),t.beginPath(),ie(t,u,f,o,s,l),i===\"doubleArrow\"&&ie(t,o,s,u,f,l),t.stroke()}}function Ee(t,e,a,n){var r=ee(e,a,n),i=e.x*a,l=e.y*n-r.h/2,u=e.color,f=null;t.font=te(e,r.px),t.textBaseline=\"middle\",t.textAlign=\"left\",t.lineJoin=\"round\",e.bg===\"solid\"?(f=e.color,u=qt(e.color)):e.bg===\"soft\"&&(f=\"rgba(0,0,0,0.55)\"),f&&(t.fillStyle=f,r.lines.forEach(function(o,s){o&&(t.beginPath(),Ht(t,ne(e,r,s,i)-r.pad,l+s*r.lh,r.widths[s]+r.pad*2,r.lh,r.px*.28),t.fill())})),r.lines.forEach(function(o,s){var m=ne(e,r,s,i),M=l+s*r.lh+r.lh/2;e.bg===\"outline\"&&(t.strokeStyle=qt(e.color),t.lineWidth=r.px*.16,t.strokeText(o,m,M)),t.fillStyle=u,t.fillText(o,m,M)})}function ke(t,e,a,n){var r=wt[e.id];if(r){var i=U(e,a,n);t.drawImage(r,i.x,i.y,i.w,i.h)}}function Pe(t,e,a){var n=U(t,e,a),r=t.s||1,i=n.x+n.w/2+(t.dx||0)*e,l=n.y+n.h/2+(t.dy||0)*a,u=Math.max(0,i-n.w*r/2),f=Math.max(0,l-n.h*r/2),o=Math.min(e,i+n.w*r/2),s=Math.min(a,l+n.h*r/2);return{x:u,y:f,w:o-u,h:s-f}}function De(t,e,a,n,r){var i=Pe(e,a,n);if(!(i.w<1||i.h<1||!r)){var l=Math.max(2,e.block*L(a,n)*(e.type===\"blur\"?1.6:1)),u=Math.max(1,Math.round(i.w/l)),f=Math.max(1,Math.round(i.h/l)),o=r.width/a,s=r.height/n;mt.width=u,mt.height=f;var m=mt.getContext(\"2d\");m.imageSmoothingEnabled=!0,m.drawImage(r,i.x*o,i.y*s,i.w*o,i.h*s,0,0,u,f),t.save(),t.imageSmoothingEnabled=e.type===\"blur\",t.drawImage(mt,0,0,u,f,i.x,i.y,i.w,i.h),t.restore()}}function le(t,e,a,n,r){if(n<0||r<0||n>=e||r>=a||t[r*e+n])return null;for(var i=new Uint8Array(e*a),l=[n,r];l.length;){var u=l.pop(),f=l.pop(),o=u*e+f;if(!i[o]){for(;f>0&&!t[o-1]&&!i[o-1];)f--,o--;for(var s=!1,m=!1;f<e&&!t[o]&&!i[o];f++,o++){if(i[o]=1,u>0){var M=o-e;!t[M]&&!i[M]?s||(l.push(f,u-1),s=!0):s=!1}if(u<a-1){var C=o+e;!t[C]&&!i[C]?m||(l.push(f,u+1),m=!0):m=!1}}}}return i}function zt(t,e,a,n,r){for(var i=0;i<n;i++){for(var l=new Uint8Array(t),u=0;u<a;u++)for(var f=0;f<e;f++){var o=u*e+f;t[o]||r&&!r[o]||(f>0&&t[o-1]||f<e-1&&t[o+1]||u>0&&t[o-e]||u<a-1&&t[o+e])&&(l[o]=1)}t=l}return t}function Ce(t,e){var a=JSON.stringify([d.rot,d.crop,t,d.ops.slice(0,e)]);if(st[a]!==void 0)return st[a];var n=Mt(),r=we/Math.max(n.w,n.h),i=Math.max(1,Math.round(n.w*r)),l=Math.max(1,Math.round(n.h*r)),u=document.createElement(\"canvas\");u.width=i,u.height=l;for(var f=u.getContext(\"2d\"),o=0;o<e;o++){var s=d.ops[o];s.type!==\"fill\"&&!$[s.type]&&_t(f,s,i,l,null,o)}var m=f.getImageData(0,0,i,l).data,M=i*l,C=new Uint8Array(M),g;for(g=0;g<M;g++)C[g]=m[g*4+3]>=100?1:0;var I=zt(C,i,l,1),_=Math.floor(t.x*i),b=Math.floor(t.y*l);if(t.mode===\"image\"&&_>=0&&b>=0&&_<i&&b<l){f.clearRect(0,0,i,l),pt(f,i,l,E);var j=f.getImageData(0,0,i,l).data,A=(b*i+_)*4,N=(t.tol||40)*(t.tol||40)*3;for(g=0;g<M;g++){var tt=j[g*4]-j[A],ot=j[g*4+1]-j[A+1],Pt=j[g*4+2]-j[A+2];tt*tt+ot*ot+Pt*Pt>N&&(I[g]=1)}}var ft=le(I,i,l,_,b),et=null;if(ft){ft=zt(ft,i,l,2,t.mode===\"image\"?null:I);var vt=Vt(t.color),Dt=f.createImageData(i,l),ht=Dt.data;for(g=0;g<M;g++)ft[g]&&(ht[g*4]=vt[0],ht[g*4+1]=vt[1],ht[g*4+2]=vt[2],ht[g*4+3]=255);f.clearRect(0,0,i,l),f.putImageData(Dt,0,0),et=u}return st[a]=et,xt.push(a),xt.length>24&&delete st[xt.shift()],et}function Re(t,e,a,n,r){var i=Ce(e,r);i&&(t.save(),t.imageSmoothingEnabled=!0,t.drawImage(i,0,0,a,n),t.restore())}function _t(t,e,a,n,r,i){if($[e.type])return De(t,e,a,n,r);if(e.type===\"fill\")return Re(t,e,a,n,i);t.save(),_e(t,e,a,n),e.type===\"text\"?Ee(t,e,a,n):e.type===\"sticker\"?ke(t,e,a,n):Ie(t,e,a,n),t.restore()}function oe(t){t.setTransform(P*w,0,0,P*w,(Y+z)*P,(G+O)*P)}function fe(){ut.width=Math.max(1,Math.round(y*P)),ut.height=Math.max(1,Math.round(v*P)),Ct.setTransform(P,0,0,P,0,0),pt(Ct,y,v,at),Nt(Ct,y,v)}function yt(){B.setTransform(P,0,0,P,0,0),B.clearRect(0,0,innerWidth,innerHeight),oe(B),B.save(),B.beginPath(),B.rect(0,0,y,v),B.clip(),pt(B,y,v,at),Nt(B,y,v),B.restore()}function je(){var t=d.ops[x];if(!(!t||x===Q)){var e=U(t,y,v),a=6/w,n=1/w,r=[[e.x-a,e.y-a],[e.x+e.w+a,e.y-a],[e.x+e.w+a,e.y+e.h+a],[e.x-a,e.y+e.h+a]].map(function(l){return ae(t,{x:l[0],y:l[1]})});c.save(),c.beginPath(),r.forEach(function(l,u){u?c.lineTo(l.x,l.y):c.moveTo(l.x,l.y)}),c.closePath(),c.strokeStyle=\"rgba(0,0,0,0.45)\",c.lineWidth=3*n,c.stroke(),c.setLineDash([6*n,4*n]),c.strokeStyle=\"#ffffff\",c.lineWidth=1.5*n,c.stroke(),c.setLineDash([]);var i=r[2];c.beginPath(),c.arc(i.x,i.y,Zt*n,0,Math.PI*2),c.fillStyle=\"#ffffff\",c.fill(),c.strokeStyle=\"rgba(0,0,0,0.3)\",c.lineWidth=n,c.stroke(),c.beginPath(),c.arc(i.x,i.y,6*n,-Math.PI*.85,Math.PI*.55),c.strokeStyle=\"#111111\",c.lineWidth=1.8*n,c.stroke(),c.restore()}}function S(){E&&(c.setTransform(P,0,0,P,0,0),c.clearRect(0,0,innerWidth,innerHeight),oe(c),c.save(),c.beginPath(),c.rect(0,0,y,v),c.clip(),d.ops.forEach(function(t,e){e!==Q&&_t(c,t,y,v,ut,e)}),D&&_t(c,D,y,v,ut,d.ops.length),c.restore(),X&&(X.v||X.h)&&(c.save(),c.strokeStyle=\"#ec4899\",c.lineWidth=1/w,c.beginPath(),X.v&&(c.moveTo(y/2,0),c.lineTo(y/2,v)),X.h&&(c.moveTo(0,v/2),c.lineTo(y,v/2)),c.stroke(),c.restore()),je())}function he(t,e,a,n){return e>=a?Math.min(-n,Math.max(a-e-n,t)):(a-e)/2-n}function bt(){if(w=Math.max(1,Math.min(V.maxZoom||8,w)),w<=1.001){w=1,z=0,O=0;return}z=he(z,y*w,innerWidth,Y),O=he(O,v*w,innerHeight,G)}function lt(){if(E){var t=Mt(),e=V.padding,a=innerWidth,n=innerHeight,r=Math.min((a-e*2)/t.w,(n-e*2)/t.h);y=Math.max(1,Math.round(t.w*r)),v=Math.max(1,Math.round(t.h*r)),Y=Math.round((a-y)/2),G=Math.round((n-v)/2),[Ft,Ut].forEach(function(i){i.width=a*P,i.height=n*P,i.style.width=a+\"px\",i.style.height=n+\"px\"}),Wt(),bt(),fe(),yt(),S(),K()}}function ue(){Wt()&&(fe(),yt(),S())}function Ot(){return k?{x:Math.min(k.a.x,k.b.x),y:Math.min(k.a.y,k.b.y),w:Math.abs(k.b.x-k.a.x),h:Math.abs(k.b.y-k.a.y)}:null}function K(){var t=Ot();if(!t){nt.style.display=\"none\";return}nt.style.display=\"block\",nt.style.left=Y+z+t.x*y*w+\"px\",nt.style.top=G+O+t.y*v*w+\"px\",nt.style.width=t.w*y*w+\"px\",nt.style.height=t.h*v*w+\"px\"}function Tt(t,e){return{x:(t.x-e.x)/e.w,y:(t.y-e.y)/e.h}}window.__applyCrop=function(){var t=Ot();!t||t.w<.02||t.h<.02||(J(function(){var e=Math.sqrt(t.w*t.h);d.ops.forEach(function(n){if(n.points&&(n.points=n.points.map(function(i){return Tt(i,t)})),n.a&&(n.a=Tt(n.a,t),n.b=Tt(n.b,t)),n.x!=null){var r=Tt({x:n.x,y:n.y},t);n.x=r.x,n.y=r.y}n.size!=null&&(n.size/=e),n.width!=null&&(n.width/=e),n.block!=null&&(n.block/=e),n.dx&&(n.dx/=t.w),n.dy&&(n.dy/=t.h)});var a=d.crop;d.crop={x:a.x+t.x*a.w,y:a.y+t.y*a.h,w:t.w*a.w,h:t.h*a.h}}),k=null,x=-1,w=1,lt(),T())},window.__cancelCrop=function(){k=null,K(),T()};function St(t){return{x:1-t.y,y:t.x}}window.__rotate=function(t){E&&(J(function(){for(var e=t<0?3:1,a=0;a<e;a++){d.ops.forEach(function(r){if(r.points&&(r.points=r.points.map(St)),r.a&&(r.a=St(r.a),r.b=St(r.b)),r.x!=null){var i=St({x:r.x,y:r.y});r.x=i.x,r.y=i.y}if(ve[r.type]&&(r.rot=(r.rot||0)+Math.PI/2),r.dx||r.dy){var l=r.dx||0;r.dx=-(r.dy||0),r.dy=l}});var n=d.crop;d.crop={x:1-(n.y+n.h),y:n.x,w:n.h,h:n.w},d.rot=(d.rot+1)%4}}),k=null,x=-1,w=1,lt(),T())};function Ae(t,e){for(var a=d.ops.length-1;a>=0;a--){var n=d.ops[a];if(!(n.type===\"eraser\"||n.type===\"fill\"||e&&n.type!==\"text\")){var r=be(n,t),i=U(n,y,v),l=10/w/(n.s||1);if(!(r.x<i.x-l||r.x>i.x+i.w+l||r.y<i.y-l||r.y>i.y+i.h+l)){if(n.points||gt[n.type]){for(var u=n.points||[n.a,n.b],f=n.width*L(y,v)/2+l,o=!1,s=0;s<u.length&&!o;s++)o=re(r,ct(u[s]),ct(u[Math.min(s+1,u.length-1)]))<=f;if(!o)continue}return a}}}return-1}function se(t){var e=U(t,y,v),a=6/w;return ae(t,{x:e.x+e.w+a,y:e.y+e.h+a})}function Ne(t){var e=dt(U(t,y,v));return{x:e.x+(t.dx||0)*y,y:e.y+(t.dy||0)*v}}function Lt(t,e,a){var n=d.ops[x];h={type:t,p0:e,t0:Date.now(),moved:!1,pre:a||W(d),dx:n.dx||0,dy:n.dy||0,s:n.s||1,rot:n.rot||0},t===\"handle\"&&(h.c=Ne(n),h.v0={x:e.x-h.c.x,y:e.y-h.c.y})}function de(t,e,a){t.s=Math.max(.1,Math.min(20,e)),$[t.type]||(t.rot=a)}function ce(t,e,a){var n=dt(U(t,y,v)),r=7/w;X={v:!1,h:!1},V.snap&&Math.abs(n.x+e*y-y/2)<r&&(e=(y/2-n.x)/y,X.v=!0),V.snap&&Math.abs(n.y+a*v-v/2)<r&&(a=(v/2-n.y)/v,X.h=!0),t.dx=e,t.dy=a}function Jt(t){t&&t.moved&&t.pre&&(Z.push(t.pre),q=[])}function It(){return p===\"move\"||p===\"text\"}function ze(t){for(var e=Math.round(t.clientX*P)-2,a=Math.round(t.clientY*P)-2,n=B.getImageData(e,a,5,5).data,r=c.getImageData(e,a,5,5).data,i=0,l=0,u=0,f=0,o=0;o<n.length;o+=4){var s=r[o+3]/255;i+=r[o]*s+n[o]*(1-s),l+=r[o+1]*s+n[o+1]*(1-s),u+=r[o+2]*s+n[o+2]*(1-s),f++}F({type:\"pick\",color:ge(i/f,l/f,u/f)})}function Et(t){return{x:(t.clientX-Y-z)/w,y:(t.clientY-G-O)/w}}function H(t){return{x:Math.min(1,Math.max(0,t.x/y)),y:Math.min(1,Math.max(0,t.y/v))}}function kt(t,e){var a=t.touches[0],n=t.touches[1],r=e?{x:a.clientX,y:a.clientY}:Et(a),i=e?{x:n.clientX,y:n.clientY}:Et(n);return{d:Math.max(1,Math.hypot(i.x-r.x,i.y-r.y)),a:Math.atan2(i.y-r.y,i.x-r.x),m:{x:(r.x+i.x)/2,y:(r.y+i.y)/2}}}document.addEventListener(\"touchstart\",function(t){if(E){if(t.touches.length===2){if(D=null,p===\"crop\"&&(k=null,K()),x>=0&&It()){var e=h&&h.pre?h.pre:null,a=kt(t);Lt(\"pinch\",a.m,e),h.d0=a.d,h.a0=a.a,h.m0=a.m}else{var n=kt(t,!0);h={type:\"view\",d0:n.d,m0:n.m,z0:w,vx0:z,vy0:O}}S();return}if(t.touches.length===1){var r=Et(t.touches[0]);if(p===\"picker\"){ze(t.touches[0]);return}if(p===\"crop\"){var i=H(r);k={a:i,b:i},K();return}if(p===\"fill\"){h={type:\"fillTap\",p0:r,t0:Date.now()};return}if(It()){var l=d.ops[x];if(l&&Math.hypot(r.x-se(l).x,r.y-se(l).y)<=(Zt+8)/w){Lt(\"handle\",r);return}var u=Ae(r,p===\"text\"),f=u>=0&&u===x;u>=0?(x=u,Lt(\"drag\",r),h.was=f):(x=-1,h={type:\"tap\",p0:r,t0:Date.now(),s0:{x:t.touches[0].clientX,y:t.touches[0].clientY},vx0:z,vy0:O}),T(),S();return}if(!(!Gt[p]&&!gt[p]&&!it[p]&&!$[p])){var o=H(r),s=(p===\"highlighter\"?R.width*2.5:R.width)/w/L(y,v);$[p]?D={type:p,a:o,b:o,block:14/w/L(y,v)}:Gt[p]?D={type:p,color:R.color,width:s,dash:p===\"pencil\"?R.dash:\"solid\",points:[o]}:D={type:p,color:R.color,width:s,fill:it[p]?R.fill:\"none\",dash:R.dash,a:o,b:o},S()}}}},{passive:!1}),document.addEventListener(\"touchmove\",function(t){if(E){if(t.preventDefault(),h&&h.type===\"view\"){if(t.touches.length<2)return;var e=kt(t,!0),a=Math.max(1,Math.min(V.maxZoom||8,h.z0*e.d/h.d0)),n=(h.m0.x-Y-h.vx0)/h.z0,r=(h.m0.y-G-h.vy0)/h.z0;w=a,z=e.m.x-Y-n*a,O=e.m.y-G-r*a,bt(),yt(),S(),K();return}var i=Et(t.touches[0]);if(p===\"crop\"){k&&(k.b=H(i),K());return}if(h){if(h.type===\"tap\"||h.type===\"fillTap\"){if(h.type===\"tap\"&&p===\"move\"&&w>1){z=h.vx0+t.touches[0].clientX-h.s0.x,O=h.vy0+t.touches[0].clientY-h.s0.y,bt(),yt(),S();return}Math.abs(i.x-h.p0.x)+Math.abs(i.y-h.p0.y)>10/w&&(h=null);return}var l=d.ops[x];if(!l)return;if(h.type===\"pinch\"&&t.touches.length>=2){var u=kt(t);de(l,h.s*u.d/h.d0,h.rot+u.a-h.a0),ce(l,h.dx+(u.m.x-h.m0.x)/y,h.dy+(u.m.y-h.m0.y)/v),h.moved=!0}else if(h.type===\"drag\"&&t.touches.length===1){if(!h.moved&&Math.abs(i.x-h.p0.x)+Math.abs(i.y-h.p0.y)<6/w)return;h.moved=!0,ce(l,h.dx+(i.x-h.p0.x)/y,h.dy+(i.y-h.p0.y)/v)}else if(h.type===\"handle\"){var f={x:i.x-h.c.x,y:i.y-h.c.y},o=Math.max(1,Math.hypot(h.v0.x,h.v0.y));de(l,h.s*Math.hypot(f.x,f.y)/o,h.rot+Math.atan2(f.y,f.x)-Math.atan2(h.v0.y,h.v0.x)),h.moved=!0}S();return}if(D){var s=H(i);if(D.points){var m=D.points[D.points.length-1];if((Math.abs(m.x-s.x)*y+Math.abs(m.y-s.y)*v)*w<1.5)return;D.points.push(s)}else D.b=s;S()}}},{passive:!1});function Oe(t,e){if(t.length<3)return t;var a=[];a[0]=a[t.length-1]=!0;for(var n=[[0,t.length-1]];n.length;){for(var r=n.pop(),i=r[0],l=r[1],u=0,f=-1,o=i+1;o<l;o++){var s=re(ct(t[o]),ct(t[i]),ct(t[l]));s>u&&(u=s,f=o)}u>e&&(a[f]=!0,n.push([i,f],[f,l]))}return t.filter(function(m,M){return a[M]})}function Le(t){if(E){if(h&&h.type===\"view\"){t.touches.length<2&&(h=null,T());return}if(p===\"crop\"){var e=Ot();e&&(e.w<.02||e.h<.02)&&(k=null),K(),T();return}if(h){if(h.type===\"pinch\"&&t.touches.length===1){Jt(h),h=null,X=null,S(),T();return}if(t.touches.length)return;var a=h,n=d.ops[x];if(h=null,X=null,a.type===\"fillTap\"){if(a.p0.x>=0&&a.p0.y>=0&&a.p0.x<=y&&a.p0.y<=v){var r=H(a.p0);J(function(){d.ops.push({type:\"fill\",x:r.x,y:r.y,color:R.color,mode:R.fillMode})})}}else a.type===\"tap\"?p===\"text\"&&Date.now()-a.t0<400&&F({type:\"newText\",x:H(a.p0).x,y:H(a.p0).y}):a.type===\"drag\"&&!a.moved&&n&&n.type===\"text\"&&(a.was||p===\"text\")&&window.__editSelected();Jt(a),S(),T();return}if(!(!D||t.touches.length)){var i=D;D=null,i.points&&(i.points=Oe(i.points,.75/w));var l=($[i.type]?8:3)/w,u=i.a&&Math.abs(i.a.x-i.b.x)*y<l&&Math.abs(i.a.y-i.b.y)*v<l;u||J(function(){d.ops.push(i)}),S(),T()}}}document.addEventListener(\"touchend\",Le),document.addEventListener(\"touchcancel\",function(){D=null,h&&(Jt(h),h=null,X=null),S(),T()}),window.__load=function(t){var e=new Image;e.onload=function(){E=e,at=null,Rt=\"\",d={rot:0,crop:{x:0,y:0,w:1,h:1},adjust:{},ops:[]},Z=[],q=[],k=null,x=-1,Q=-1,w=1,z=0,O=0,st={},xt=[],lt(),T(),F({type:\"loaded\",width:E.naturalWidth,height:E.naturalHeight})},e.onerror=function(){F({type:\"error\",message:\"No se pudo abrir la imagen\"})},e.src=t},window.__setTool=function(t){p=t,t!==\"crop\"&&(k=null,K()),It()||(x=-1),S(),T()};function Bt(t){var e=d.ops[x];!e||!It()||(J(function(){t(e)}),S(),T())}window.__setColor=function(t){R.color=t,Bt(function(e){e.color!=null&&(e.color=t)})},window.__setWidth=function(t){R.width=t,Bt(function(e){e.width!=null&&e.type!==\"eraser\"&&(e.width=(e.type===\"highlighter\"?t*2.5:t)/L(y,v)/(e.s||1))})},window.__setStyle=function(t){t.fill&&(R.fill=t.fill),t.dash&&(R.dash=t.dash),t.fillMode&&(R.fillMode=t.fillMode),Bt(function(e){t.fill&&it[e.type]&&(e.fill=t.fill),t.dash&&e.dash!=null&&e.type!==\"highlighter\"&&(e.dash=t.dash)})};function ye(){return{x:Math.min(1,Math.max(0,(innerWidth/2-Y-z)/w/y)),y:Math.min(1,Math.max(0,(innerHeight/2-G-O)/w/v))}}window.__addText=function(t){if(!(!E||!t||!t.text)){var e=ye(),a={type:\"text\",text:t.text,color:t.color||R.color,bg:t.bg||\"none\",font:t.font,fontId:t.fontId,weight:t.weight||700,align:t.align||\"center\",size:(t.px||30)/w/L(y,v),x:t.x==null?e.x:t.x,y:t.y==null?e.y:t.y,dx:0,dy:0,s:1,rot:0};J(function(){d.ops.push(a)}),x=d.ops.length-1,S(),T()}},window.__addSticker=function(t){if(!E||!t||!t.src)return;function e(n){var r=ye(),i=(t.px||120)/w,l={type:\"sticker\",id:t.id,aspect:n.naturalHeight/Math.max(1,n.naturalWidth),size:i/L(y,v),x:r.x,y:r.y,dx:0,dy:0,s:1,rot:0};J(function(){d.ops.push(l)}),x=d.ops.length-1,S(),T()}if(wt[t.id])return e(wt[t.id]);var a=new Image;a.onload=function(){wt[t.id]=a,e(a)},a.onerror=function(){F({type:\"stickerError\",id:t.id})},a.src=t.src},window.__updateText=function(t,e){var a=d.ops[t];Q=-1,a&&(!e||!e.text?(J(function(){d.ops.splice(t,1)}),x=-1):J(function(){[\"text\",\"color\",\"bg\",\"font\",\"fontId\",\"weight\",\"align\"].forEach(function(n){e[n]!=null&&(a[n]=e[n])})})),S(),T()},window.__editSelected=function(){var t=d.ops[x];!t||t.type!==\"text\"||(Q=x,S(),F({type:\"editText\",index:x,op:{text:t.text,color:t.color,bg:t.bg,font:t.fontId,align:t.align}}))},window.__endEdit=function(){Q=-1,S(),T()},window.__select=function(t){x=d.ops[t]?t:-1,S(),T()},window.__deleteSelected=function(){if(!(x<0)){var t=x;J(function(){d.ops.splice(t,1)}),x=-1,S(),T()}},window.__duplicate=function(){var t=d.ops[x];if(t){var e=W(t);e.dx=(t.dx||0)+.04,e.dy=(t.dy||0)+.04,J(function(){d.ops.push(e)}),x=d.ops.length-1,S(),T()}},window.__adjustBegin=function(){rt||(rt=W(d))},window.__setAdjust=function(t){d.adjust=t||{},!jt&&(jt=!0,requestAnimationFrame(function(){jt=!1,ue()}))},window.__adjustEnd=function(){rt&&JSON.stringify(rt.adjust)!==JSON.stringify(d.adjust)&&(Z.push(rt),q=[]),rt=null,ue(),T()},window.__resetZoom=function(){w=1,bt(),yt(),S(),K(),T()},window.__undo=function(){Z.length&&(q.push(W(d)),d=Z.pop(),k=null,x=-1,Q=-1,lt(),T())},window.__redo=function(){q.length&&(Z.push(W(d)),d=q.pop(),k=null,x=-1,Q=-1,lt(),T())},window.__clear=function(){d.ops.length&&(J(function(){d.ops=[]}),x=-1,S(),T())},window.__export=function(t){try{var e=Mt(),a=t.maxSize?Math.min(1,t.maxSize/Math.max(e.w,e.h)):1,n=Math.max(1,Math.round(e.w*a)),r=Math.max(1,Math.round(e.h*a)),i=document.createElement(\"canvas\");i.width=n,i.height=r;var l=i.getContext(\"2d\");if(t.format===\"jpeg\"&&(l.fillStyle=\"#fff\",l.fillRect(0,0,n,r)),pt(l,n,r,E),!$t(d.adjust)){var u=l.getImageData(0,0,n,r);At(u.data,d.adjust),l.putImageData(u,0,0)}Nt(l,n,r);var f=document.createElement(\"canvas\");f.width=n,f.height=r;var o=f.getContext(\"2d\");d.ops.forEach(function(s,m){_t(o,s,n,r,i,m)}),l.drawImage(f,0,0),F({type:\"export\",id:t.id,dataUri:i.toDataURL(t.format===\"jpeg\"?\"image/jpeg\":\"image/png\",t.quality),width:n,height:r})}catch(s){F({type:\"export\",id:t.id,error:String(s&&s.message||s)})}},window.__state=function(){return{st:W(d),selected:x,tool:p,dw:y,dh:v,zoom:w,vx:z,vy:O,ox:Y,oy:G}},window.__pure={flood:le,grow:zt,adjustPixels:At},window.addEventListener(\"resize\",lt),F({type:\"ready\"})})();";
const ToolButton = ({ icon, active, disabled, onPress, label, color = 'white', activeBg = 'rgba(255,255,255,0.18)' }) => (<Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!active, disabled: !!disabled }} hitSlop={4} style={({ pressed }) => ({ width: 38, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? activeBg : 'transparent', opacity: disabled ? 0.35 : pressed ? 0.6 : 1 })}>
        <Icon name={icon} size={22} color={color}/>
    </Pressable>);
const Separator = () => <View style={{ width: 1, height: 22, backgroundColor: '#444', marginHorizontal: 4 }}/>;
const MENU_ICON = '#1f2937';
const MENU_ACTIVE = '#e5e7eb';
const fontFamilyOf = (f) => (f ? Platform.select({ ios: f.ios, android: f.android, default: undefined }) : undefined);
const AdjustSlider = ({ value, onStart, onChange, onEnd }) => {
    const width = useRef(1);
    const start = useRef({ x: 0, v: 0 });
    const clamp = (v) => Math.round(Math.max(-100, Math.min(100, v)));
    return (<View accessibilityRole="adjustable" accessibilityValue={{ min: -100, max: 100, now: value }} onLayout={e => { width.current = Math.max(1, e.nativeEvent.layout.width); }} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={e => {
            const v = clamp(-100 + Math.max(0, Math.min(1, e.nativeEvent.locationX / width.current)) * 200);
            start.current = { x: e.nativeEvent.pageX, v };
            onStart();
            onChange(v);
        }} onResponderMove={e => onChange(clamp(start.current.v + (e.nativeEvent.pageX - start.current.x) / width.current * 200))} onResponderRelease={onEnd} onResponderTerminate={onEnd} style={{ height: 36, justifyContent: 'center', marginHorizontal: 18 }}>
            <View pointerEvents="none" style={{ height: 3, borderRadius: 2, backgroundColor: '#555' }}/>
            <View pointerEvents="none" style={{ position: 'absolute', left: '50%', marginLeft: -1, width: 2, height: 12, backgroundColor: '#888' }}/>
            <View pointerEvents="none" style={{ position: 'absolute', left: `${(value + 100) / 2}%`, marginLeft: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' }}/>
        </View>);
};
const BG_ORDER = ['none', 'outline', 'solid', 'soft'];
const BG_ICON = { none: 'type', outline: 'square', solid: 'square-dashed', soft: 'paint-bucket' };
const ALIGN_ORDER = ['center', 'left', 'right'];
const TextComposer = ({ initial, colors, fonts, insets, onDone, onCancel }) => {
    const [v, setV] = useState(initial);
    const set = (patch) => setV(prev => ({ ...prev, ...patch }));
    const font = fonts.find(f => f.id === v.font) ?? fonts[0];
    const textColor = v.bg === 'solid' ? readable(v.color) : v.color;
    return (<View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.72)', paddingTop: insets.top + 4, paddingLeft: insets.left, paddingRight: insets.right }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6 }}>
                <ToolButton icon="x" label={libT('cancel')} onPress={onCancel}/>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                    <ToolButton icon={`align-${v.align}`} label={`align-${v.align}`} onPress={() => set({ align: ALIGN_ORDER[(ALIGN_ORDER.indexOf(v.align) + 1) % 3] })}/>
                    <ToolButton icon={BG_ICON[v.bg]} label={`bg-${v.bg}`} active={v.bg !== 'none'} onPress={() => set({ bg: BG_ORDER[(BG_ORDER.indexOf(v.bg) + 1) % 4] })}/>
                </View>
                <ToolButton icon="check" label={libT('done')} color="#22c55e" onPress={() => onDone(v)}/>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="always" style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 12, paddingVertical: 8 }}>
                {fonts.map(f => (<Pressable key={f.id} onPress={() => set({ font: f.id })} accessibilityRole="button" accessibilityLabel={`font-${f.id}`} accessibilityState={{ selected: f.id === font.id }} style={{ paddingHorizontal: 12, height: 32, borderRadius: 16, justifyContent: 'center', backgroundColor: f.id === font.id ? '#ffffff' : 'rgba(255,255,255,0.15)' }}>
                        <Text style={{ fontFamily: fontFamilyOf(f), fontWeight: String(f.weight ?? 700), color: f.id === font.id ? '#111' : '#fff', fontSize: 14 }}>{f.label}</Text>
                    </Pressable>))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="always" style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 12, paddingBottom: 8 }}>
                {colors.map(c => (<Pressable key={c} onPress={() => set({ color: c })} accessibilityRole="button" accessibilityLabel={c} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c, borderWidth: c === v.color ? 3 : 1.5, borderColor: c === v.color ? '#3b82f6' : '#fff' }}/>))}
            </ScrollView>
            
            <View style={{ paddingHorizontal: 16, paddingTop: 24, alignItems: v.align === 'left' ? 'flex-start' : v.align === 'right' ? 'flex-end' : 'center' }}>
                <TextInput value={v.text} onChangeText={text => set({ text })} multiline autoFocus placeholder={libT('typeText')} placeholderTextColor="rgba(255,255,255,0.55)" accessibilityLabel="text" style={{
            fontSize: TEXT_PX, color: textColor, textAlign: v.align, fontFamily: fontFamilyOf(font), fontWeight: String(font.weight ?? 700),
            backgroundColor: v.bg === 'solid' ? v.color : v.bg === 'soft' ? 'rgba(0,0,0,0.55)' : 'transparent',
            borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, minWidth: 40, maxWidth: '100%',
            ...(v.bg === 'outline' ? { textShadowColor: readable(v.color), textShadowRadius: 4, textShadowOffset: { width: 0, height: 0 } } : null),
        }}/>
            </View>
        </View>);
};
export const ImageEditor = forwardRef((rawProps, ref) => {
    const [p] = useThemeProps('ImageEditor', rawProps);
    const { source, tools: toolsProp = IMAGE_EDITOR_TOOLS, rotate = true, crop = true, adjust: adjustProp = true, filters = IMAGE_EDITOR_FILTERS, eyedropper = true, snapGuides = false, maxZoom = 8, colors = COLORS, lineWidths = LINE_WIDTHS, fonts = IMAGE_EDITOR_FONTS, stickers = [], defaultTool = toolsProp.includes('pencil') ? 'pencil' : toolsProp[0] ?? 'pencil', defaultColor = '#ef4444', defaultLineWidth = 6, format = 'jpeg', quality = 0.9, maxSize, onSave, onCancel, backgroundColor = '#111', _toolbar, variant: _v, ...boxProps } = p;
    const tools = stickers.length ? toolsProp : toolsProp.filter(t => t !== 'sticker');
    const adjustKeys = adjustProp === true ? IMAGE_EDITOR_ADJUSTMENTS : adjustProp || [];
    const WebView = loadWebView();
    const insets = useSafeAreaInsets();
    const { web, run, onMessage } = useWebBridge(msg => handle(msg));
    const [tool, setToolState] = useState(defaultTool);
    const prevTool = useRef(defaultTool);
    const [color, setColor] = useState(defaultColor);
    const [lineWidth, setLineWidth] = useState(defaultLineWidth);
    const [shapeStyle, setShapeStyle] = useState({ fill: 'none', dash: 'solid', fillMode: 'drawing' });
    const [state, setState] = useState({ canUndo: false, canRedo: false, hasSelection: false, changed: false, selected: null, zoom: 1 });
    const [adjust, setAdjustState] = useState({});
    const [adjustKey, setAdjustKey] = useState(adjustKeys[0] ?? 'brightness');
    const adjusting = useRef(false);
    const [status, setStatus] = useState('loading');
    const [saving, setSaving] = useState(false);
    const [composer, setComposer] = useState(null);
    const lastText = useRef({ color: '#ffffff', bg: 'solid', font: fonts[0]?.id ?? 'sans', align: 'center' });
    const shapeTools = tools.filter(t => SHAPE_TOOLS.includes(t));
    const privacyTools = tools.filter(t => PRIVACY_TOOLS.includes(t));
    const [lastShape, setLastShape] = useState(SHAPE_TOOLS.includes(defaultTool) ? defaultTool : shapeTools.includes('arrow') ? 'arrow' : shapeTools[0] ?? 'arrow');
    const [lastPrivacy, setLastPrivacy] = useState(privacyTools[0] ?? 'pixelate');
    const pendingExports = useRef(new Map());
    const exportId = useRef(0);
    const htmlSource = useMemo(() => ({ html: editorDocument({ tool: defaultTool, color: defaultColor, width: defaultLineWidth, bg: backgroundColor, padding: 12, snap: snapGuides, maxZoom }) }), []);
    useEffect(() => {
        let alive = true;
        setStatus('loading');
        toDataUri(source).then(data => { if (alive)
            run(`window.__load(${jsValue(data)})`); }).catch(() => { if (alive)
            setStatus('error'); });
        return () => { alive = false; };
    }, [source]);
    const setTool = (t) => {
        if ((t === 'picker' || t === 'adjust') && tool !== 'picker' && tool !== 'adjust')
            prevTool.current = tool;
        setToolState(t);
        if (SHAPE_TOOLS.includes(t))
            setLastShape(t);
        if (PRIVACY_TOOLS.includes(t))
            setLastPrivacy(t);
        run(`window.__setTool(${jsValue(t === 'adjust' ? 'none' : t)})`);
    };
    const fontById = (id) => fonts.find(f => f.id === id) ?? fonts[0];
    const textPayload = (v) => {
        const f = fontById(v.font);
        return { text: v.text, color: v.color, bg: v.bg, align: v.align, font: f?.css ?? 'sans-serif', fontId: f?.id, weight: f?.weight ?? 700 };
    };
    const addText = (text, o = {}) => {
        const v = { ...lastText.current, ...o, text };
        run(`window.__addText(${jsValue({ ...textPayload(v), px: o.size ?? o.px ?? TEXT_PX, x: o.x, y: o.y })})`);
    };
    const openNewText = (x, y) => setComposer({ mode: 'new', x, y, initial: { ...lastText.current, text: '' } });
    const addSticker = async (s) => {
        const uri = stickerUri(stickerOf(s).uri);
        if (!uri)
            return;
        try {
            const data = await toDataUri(uri);
            run(`window.__addSticker(${jsValue({ id: uri, src: data, px: STICKER_PX })})`);
            setTool('move');
        }
        catch { }
    };
    const applyAdjust = (a) => {
        setAdjustState(a);
        run('window.__adjustBegin()');
        run(`window.__setAdjust(${jsValue(a)})`);
        run('window.__adjustEnd()');
    };
    const save = () => new Promise((resolve, reject) => {
        const id = ++exportId.current;
        pendingExports.current.set(id, { resolve, reject });
        run(`window.__export(${jsValue({ id, format, quality, maxSize })})`);
    });
    const rotateTo = (dir = 'right') => run(`window.__rotate(${dir === 'left' ? -1 : 1})`);
    useImperativeHandle(ref, () => ({
        save, setTool, rotate: rotateTo, undo: () => run('window.__undo()'), redo: () => run('window.__redo()'), clear: () => run('window.__clear()'),
        addText: (text, options) => { addText(text, options); setTool('move'); }, addSticker, setAdjust: applyAdjust,
        deleteSelected: () => run('window.__deleteSelected()'), resetZoom: () => run('window.__resetZoom()'),
    }));
    const handle = (msg) => {
        switch (msg.type) {
            case 'loaded':
                setStatus('ready');
                break;
            case 'error':
                setStatus('error');
                break;
            case 'state':
                setState({ canUndo: msg.canUndo, canRedo: msg.canRedo, hasSelection: msg.hasSelection, changed: msg.changed, selected: msg.selected ?? null, zoom: msg.zoom ?? 1 });
                if (!adjusting.current && msg.adjust)
                    setAdjustState(msg.adjust);
                break;
            case 'pick':
                setColor(msg.color);
                run(`window.__setColor(${jsValue(msg.color)})`);
                setTool(prevTool.current);
                break;
            case 'newText':
                openNewText(msg.x, msg.y);
                break;
            case 'editText':
                setComposer({ mode: 'edit', index: msg.index, initial: { text: msg.op.text ?? '', color: msg.op.color ?? '#ffffff', bg: msg.op.bg ?? 'none', font: msg.op.font ?? fonts[0]?.id, align: msg.op.align ?? 'center' } });
                break;
            case 'export': {
                const pending = pendingExports.current.get(msg.id);
                pendingExports.current.delete(msg.id);
                if (!pending)
                    break;
                if (msg.error)
                    pending.reject(new Error(msg.error));
                else
                    pending.resolve({ dataUri: msg.dataUri, base64: String(msg.dataUri).split(',')[1] ?? '', mimeType: format === 'png' ? 'image/png' : 'image/jpeg', width: msg.width, height: msg.height });
                break;
            }
        }
    };
    const onComposerDone = (v) => {
        const c = composer;
        Keyboard.dismiss();
        setComposer(null);
        if (!c)
            return;
        const { text: _t, ...rest } = v;
        lastText.current = rest;
        if (c.mode === 'edit')
            run(`window.__updateText(${c.index},${jsValue(v.text.trim() ? textPayload(v) : null)})`);
        else if (v.text.trim())
            addText(v.text, { ...rest, x: c.x, y: c.y });
    };
    const onComposerCancel = () => { Keyboard.dismiss(); if (composer?.mode === 'edit')
        run('window.__endEdit()'); setComposer(null); };
    const [discardHint, setDiscardHint] = useState(false);
    const armed = useRef(null);
    useEffect(() => () => { if (armed.current)
        clearTimeout(armed.current); }, []);
    useEffect(() => {
        const sub = onBack(() => {
            if (composer) {
                onComposerCancel();
                return true;
            }
            if (tool === 'adjust' || tool === 'picker') {
                setTool(prevTool.current);
                return true;
            }
            if (tool === 'crop') {
                run('window.__cancelCrop()');
                setTool(defaultTool);
                return true;
            }
            if (state.selected) {
                run('window.__select(-1)');
                return true;
            }
            if (state.changed && !armed.current) {
                setDiscardHint(true);
                armed.current = setTimeout(() => { armed.current = null; setDiscardHint(false); }, 2500);
                return true;
            }
            if (onCancel) {
                onCancel();
                return true;
            }
            return false;
        });
        return () => sub.remove();
    }, [status, composer, tool, state.selected, state.changed, onCancel]);
    const onSavePress = async () => {
        if (!onSave || saving)
            return;
        setSaving(true);
        try {
            onSave(await save());
        }
        finally {
            setSaving(false);
        }
    };
    const colorMenu = useRef(null);
    const widthMenu = useRef(null);
    const styleMenu = useRef(null);
    const shapeMenu = useRef(null);
    const privacyMenu = useRef(null);
    const stickerMenu = useRef(null);
    if (!WebView)
        return <MissingWebView name="ImageEditor" {...boxProps}/>;
    const cropping = tool === 'crop';
    const sel = state.selected;
    const isShapeTool = SHAPE_TOOLS.includes(tool);
    const drawsLines = isShapeTool || tool === 'pencil' || tool === 'highlighter' || tool === 'eraser';
    const showColor = sel ? sel.color != null : !['eraser', 'pixelate', 'blur', 'crop', 'picker'].includes(tool);
    const showWidth = sel ? sel.hasWidth : drawsLines;
    const showStyle = sel ? sel.dashable : isShapeTool || tool === 'pencil' || tool === 'fill';
    const styleFill = sel ? sel.fill ?? 'none' : shapeStyle.fill;
    const styleDash = sel ? sel.dash ?? 'solid' : shapeStyle.dash;
    const styleClosed = sel ? sel.closed : CLOSED_TOOLS.includes(tool);
    const shownColor = sel?.color ?? color;
    const barStyle = { flexDirection: 'row', alignItems: 'center', paddingLeft: insets.left + 6, paddingRight: insets.right + 6, backgroundColor: '#1b1b1b' };
    const hint = cropping && !state.hasSelection ? libT('cropHint') : tool === 'picker' ? libT('pickHint') : tool === 'fill' ? libT('fillHint') : null;
    const row1 = [];
    const seen = new Set();
    tools.forEach(t => {
        if (SHAPE_TOOLS.includes(t)) {
            if (seen.has('shapes'))
                return;
            seen.add('shapes');
            row1.push(<Menu key="shapes" ref={shapeMenu} trigger={tr => <ToolButton icon={ICONS[isShapeTool ? tool : lastShape]} label="shapes" active={isShapeTool} onPress={tr.onPress}/>}>
                    <Box flexDir="row" flexWrap="wrap" w={4 * 42 + 16} p={2}>
                        {shapeTools.map(s => <ToolButton key={s} icon={ICONS[s]} label={s} color={MENU_ICON} activeBg={MENU_ACTIVE} active={tool === s} onPress={() => { setTool(s); shapeMenu.current?.close(); }}/>)}
                    </Box>
                </Menu>);
        }
        else if (PRIVACY_TOOLS.includes(t)) {
            if (seen.has('privacy'))
                return;
            seen.add('privacy');
            const active = PRIVACY_TOOLS.includes(tool);
            row1.push(<Menu key="privacy" ref={privacyMenu} trigger={tr => <ToolButton icon={ICONS[active ? tool : lastPrivacy]} label="privacy" active={active} onPress={tr.onPress}/>}>
                    {privacyTools.map(s => (<Pressable key={s} onPress={() => { setTool(s); privacyMenu.current?.close(); }} accessibilityRole="button" accessibilityLabel={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: tool === s ? MENU_ACTIVE : 'transparent' }}>
                            <Icon name={ICONS[s]} size={20} color={MENU_ICON}/>
                            <Text>{libT(s === 'pixelate' ? 'pixelate' : 'blur')}</Text>
                        </Pressable>))}
                </Menu>);
        }
        else if (t === 'sticker') {
            row1.push(<Menu key="sticker" ref={stickerMenu} trigger={tr => <ToolButton icon={ICONS.sticker} label="sticker" onPress={tr.onPress}/>}>
                    <ScrollView style={{ maxHeight: 260 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', width: 4 * 64 + 16, padding: 8 }}>
                        {stickers.map((s, i) => {
                    const o = stickerOf(s);
                    return (<Pressable key={i} onPress={() => { stickerMenu.current?.close(); addSticker(s); }} accessibilityRole="button" accessibilityLabel={o.label ?? `sticker-${i}`} style={({ pressed }) => ({ width: 64, height: 64, padding: 6, opacity: pressed ? 0.5 : 1 })}>
                                    <RNImage source={{ uri: stickerUri(o.thumbnail ?? o.uri) }} style={{ width: '100%', height: '100%' }} resizeMode="contain"/>
                                </Pressable>);
                })}
                    </ScrollView>
                </Menu>);
        }
        else if (t === 'text') {
            row1.push(<ToolButton key="text" icon={ICONS.text} label="text" active={tool === 'text'} onPress={() => { setTool('text'); openNewText(); }}/>);
        }
        else {
            row1.push(<ToolButton key={t} icon={ICONS[t]} label={t} active={tool === t} onPress={() => setTool(t)}/>);
        }
    });
    return (<Box flex={viewerFlex(boxProps)} style={{ backgroundColor }} {...boxProps}>
            
            <View style={[barStyle, { paddingTop: insets.top + 4, paddingBottom: 4, justifyContent: 'space-between' }]}>
                {onCancel ? <ToolButton icon="x" label={libT('cancel')} onPress={onCancel}/> : <View style={{ width: 40 }}/>}
                <View style={{ flexDirection: 'row', gap: 4 }}>
                    <ToolButton icon="undo" label="undo" disabled={!state.canUndo} onPress={() => run('window.__undo()')}/>
                    <ToolButton icon="redo" label="redo" disabled={!state.canRedo} onPress={() => run('window.__redo()')}/>
                    {state.zoom > 1.01 && <ToolButton icon="zoom-out" label="resetZoom" onPress={() => run('window.__resetZoom()')}/>}
                </View>
                {onSave
            ? (saving ? <View style={{ width: 40, alignItems: 'center' }}><Spinner color={'white'}/></View>
                : <ToolButton icon="check" label={libT('done')} color="#22c55e" disabled={status !== 'ready'} onPress={onSavePress}/>)
            : <View style={{ width: 40 }}/>}
            </View>

            <View style={{ flex: 1 }}>
                <WebView ref={web} originWhitelist={['*']} source={htmlSource} onMessage={onMessage} style={{ flex: 1, backgroundColor }} containerStyle={{ backgroundColor }} scrollEnabled={false} bounces={false} overScrollMode="never" setSupportMultipleWindows={false} javaScriptEnabled/>
                {status !== 'ready' && (<View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
                        {status === 'loading' ? <Spinner color={'white'}/> : <Text color="white">{libT('loadError')}</Text>}
                    </View>)}
            </View>

            <Box style={[barStyle, { paddingBottom: insets.bottom + 6, paddingTop: 6 }]} {..._toolbar}>
                {tool === 'adjust' ? (<View style={{ flex: 1, gap: 4 }}>
                        {filters.length > 0 && (<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 6 }}>
                                {filters.map(f => {
                    const active = sameAdjust(adjust, f.adjust);
                    return (<Pressable key={f.id} onPress={() => applyAdjust({ ...f.adjust })} accessibilityRole="button" accessibilityLabel={`filter-${f.id}`} accessibilityState={{ selected: active }} style={{ paddingHorizontal: 12, height: 28, borderRadius: 14, justifyContent: 'center', backgroundColor: active ? '#fff' : 'rgba(255,255,255,0.12)' }}>
                                            <Text fontSize={13} style={{ color: active ? '#111' : '#fff' }}>{f.label}</Text>
                                        </Pressable>);
                })}
                            </ScrollView>)}
                        {adjustKeys.length > 0 && (<View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text fontSize={12} style={{ color: '#ccc', width: 96, paddingLeft: 10 }} numberOfLines={1}>{`${libT(adjustKey)} ${adjust[adjustKey] ?? 0}`}</Text>
                                <View style={{ flex: 1 }}>
                                    <AdjustSlider value={adjust[adjustKey] ?? 0} onStart={() => { adjusting.current = true; run('window.__adjustBegin()'); }} onChange={v => { const next = { ...adjust, [adjustKey]: v }; setAdjustState(next); run(`window.__setAdjust(${jsValue(next)})`); }} onEnd={() => { adjusting.current = false; run('window.__adjustEnd()'); }}/>
                                </View>
                            </View>)}
                        
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ alignItems: 'center', gap: 2, paddingHorizontal: 4 }}>
                                {adjustKeys.map(k => (<View key={k}>
                                        <ToolButton icon={ADJUST_ICONS[k]} label={k} active={adjustKey === k} onPress={() => setAdjustKey(k)}/>
                                        {!!adjust[k] && <View pointerEvents="none" style={{ position: 'absolute', bottom: 2, left: 17, width: 4, height: 4, borderRadius: 2, backgroundColor: '#3b82f6' }}/>}
                                    </View>))}
                            </ScrollView>
                            <Separator />
                            <ToolButton icon="rotate-ccw" label="resetAdjust" disabled={sameAdjust(adjust, {})} onPress={() => applyAdjust({})}/>
                            <ToolButton icon="check" label="closeAdjust" color="#22c55e" onPress={() => setTool(prevTool.current)}/>
                        </View>
                    </View>) : cropping && state.hasSelection ? (<View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, height: 84 }}>
                        <ToolButton icon="x" label={libT('cancel')} onPress={() => run('window.__cancelCrop()')}/>
                        <ToolButton icon="check" label={libT('apply')} color="#22c55e" onPress={() => { run('window.__applyCrop()'); setTool(defaultTool); }}/>
                    </View>) : (<View style={{ flex: 1, gap: 4 }}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', gap: 2, flexGrow: 1, justifyContent: 'center' }}>
                            {row1}
                        </ScrollView>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 40 }}>
                            {showColor && (<Menu ref={colorMenu} trigger={tr => (<Pressable {...tr} accessibilityRole="button" accessibilityLabel="color" hitSlop={4} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: shownColor, borderWidth: 2, borderColor: '#fff' }}/>
                                    </Pressable>)}>
                                    <Box p={2.5} gap={8} w={5 * 30 + 4 * 8 + 20}>
                                        <Box flexDir="row" flexWrap="wrap" gap={8}>
                                            {colors.map(c => (<Pressable key={c} onPress={() => { setColor(c); run(`window.__setColor(${jsValue(c)})`); colorMenu.current?.close(); }} accessibilityRole="button" accessibilityLabel={c} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c, borderWidth: c === shownColor ? 3 : 1, borderColor: c === shownColor ? '#3b82f6' : 'rgba(0,0,0,0.15)' }}/>))}
                                        </Box>
                                        {eyedropper && (<Pressable onPress={() => { colorMenu.current?.close(); setTool('picker'); }} accessibilityRole="button" accessibilityLabel="picker" style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4, opacity: pressed ? 0.5 : 1 })}>
                                                <Icon name="eye-dropper" size={20} color={MENU_ICON}/>
                                                <Text fontSize={13}>{libT('pickColor')}</Text>
                                            </Pressable>)}
                                    </Box>
                                </Menu>)}
                            {showWidth && (<Menu ref={widthMenu} trigger={tr => (<Pressable {...tr} accessibilityRole="button" accessibilityLabel="width" hitSlop={4} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                                        <View style={{ width: 22, height: Math.min(14, Math.max(2, lineWidth / 1.6)), borderRadius: 7, backgroundColor: '#fff' }}/>
                                    </Pressable>)}>
                                    {lineWidths.map(w => (<Pressable key={w} onPress={() => { setLineWidth(w); run(`window.__setWidth(${w})`); widthMenu.current?.close(); }} accessibilityRole="button" accessibilityLabel={`${w}`} style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
                                            <View style={{ width: 70, height: w, borderRadius: w / 2, backgroundColor: w === lineWidth ? '#3b82f6' : '#333' }}/>
                                        </Pressable>))}
                                </Menu>)}
                            {showStyle && (<Menu ref={styleMenu} trigger={tr => <ToolButton icon="palette" label="style" onPress={tr.onPress}/>}>
                                    <Box p={2.5} gap={10}>
                                        {tool === 'fill' && !sel ? (['drawing', 'image'].map(m => (<Pressable key={m} accessibilityRole="button" accessibilityLabel={`fillMode-${m}`} onPress={() => { setShapeStyle(s => ({ ...s, fillMode: m })); run(`window.__setStyle(${jsValue({ fillMode: m })})`); styleMenu.current?.close(); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8, paddingVertical: 8, borderRadius: 8, backgroundColor: shapeStyle.fillMode === m ? MENU_ACTIVE : 'transparent' }}>
                                                    <Icon name={(m === 'drawing' ? 'vector-square' : 'focus')} size={20} color={MENU_ICON}/>
                                                    <Text fontSize={13}>{libT(m === 'drawing' ? 'fillInside' : 'fillByColor')}</Text>
                                                </Pressable>))) : (<>
                                                {styleClosed && (<View style={{ flexDirection: 'row', gap: 8 }}>
                                                        {['none', 'solid', 'soft'].map(f => (<Pressable key={f} accessibilityRole="button" accessibilityLabel={`fill-${f}`} onPress={() => { setShapeStyle(s => ({ ...s, fill: f })); run(`window.__setStyle(${jsValue({ fill: f })})`); styleMenu.current?.close(); }} style={{ width: 44, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: styleFill === f ? MENU_ACTIVE : 'transparent' }}>
                                                                <View style={{ width: 26, height: 20, borderRadius: 4, borderWidth: 2, borderColor: shownColor === '#ffffff' ? '#9ca3af' : shownColor, backgroundColor: f === 'none' ? 'transparent' : f === 'solid' ? shownColor : `${shownColor}59` }}/>
                                                            </Pressable>))}
                                                    </View>)}
                                                <View style={{ flexDirection: 'row', gap: 8 }}>
                                                    {['solid', 'dashed', 'dotted'].map(d => (<Pressable key={d} accessibilityRole="button" accessibilityLabel={`dash-${d}`} onPress={() => { setShapeStyle(s => ({ ...s, dash: d })); run(`window.__setStyle(${jsValue({ dash: d })})`); styleMenu.current?.close(); }} style={{ width: 44, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: styleDash === d ? MENU_ACTIVE : 'transparent' }}>
                                                            <View style={{ width: 30, height: 0, borderTopWidth: 3, borderStyle: d, borderColor: MENU_ICON }}/>
                                                        </Pressable>))}
                                                </View>
                                            </>)}
                                    </Box>
                                </Menu>)}
                            {(showColor || showWidth || showStyle) && <Separator />}
                            {sel ? (<>
                                    {sel.type === 'text' && <ToolButton icon="square-pen" label="editText" onPress={() => run('window.__editSelected()')}/>}
                                    <ToolButton icon="copy" label="duplicate" onPress={() => run('window.__duplicate()')}/>
                                    <ToolButton icon="trash" label="delete" color="#f87171" onPress={() => run('window.__deleteSelected()')}/>
                                </>) : (<>
                                    {(adjustKeys.length > 0 || filters.length > 0) && <ToolButton icon={ICONS.adjust} label="adjust" active={!sameAdjust(adjust, {})} onPress={() => setTool('adjust')}/>}
                                    {rotate && <ToolButton icon="rotate-cw" label="rotate" onPress={() => rotateTo('right')}/>}
                                    {crop && <ToolButton icon={ICONS.crop} label="crop" active={cropping} onPress={() => setTool(cropping ? defaultTool : 'crop')}/>}
                                </>)}
                        </View>
                    </View>)}
            </Box>
            {hint && (<View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 60, left: 0, right: 0, alignItems: 'center' }}>
                    <Text color="white" fontSize={13} style={{ backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 }}>{hint}</Text>
                </View>)}
            {discardHint && (<View pointerEvents="none" style={{ position: 'absolute', bottom: insets.bottom + 110, left: 0, right: 0, alignItems: 'center' }}>
                    <Text color="white" fontSize={13} style={{ backgroundColor: 'rgba(0,0,0,0.75)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>{libT('discardHint')}</Text>
                </View>)}
            {composer && (<TextComposer key={composer.mode === 'edit' ? `e${composer.index}` : 'new'} initial={composer.initial} colors={colors} fonts={fonts} insets={insets} onDone={onComposerDone} onCancel={onComposerCancel}/>)}
        </Box>);
});
export const openImageEditor = (source, options) => openModal({
    buttonClose: false,
    static: true,
    safeAreaLeft: false,
    safeAreaRight: false,
    _contentStyle: { h: '100%', my: 0, roundedTop: 0, roundedBottom: 0, bg: (options?.backgroundColor ?? '#111') },
    children: ({ close }) => <ImageEditor source={source} onSave={r => close(r)} onCancel={() => close(null)} {...options}/>,
}).result.then(r => r ?? null);
