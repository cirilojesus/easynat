import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Keyboard, Platform, Pressable, ScrollView as RNScrollView, View } from "react-native";
import { Box } from "./Box";
import { Button } from "./Button";
import { useFormControl } from "./EAForm";
import { Icon } from "./Icon";
import { Input } from "./Input";
import { Label } from "./Label";
import { Menu } from "./Menu";
import { openModal } from "./Modal";
import { Text } from "./Text";
import { libT } from "./utils/translate";
import { useTapOutside } from "./utils/touches";
import { useThemeProps } from "./utils/useThemeProps";
import { loadWebView, MissingWebView, useWebBridge } from "./utils/webview";
const editorCss = (c) => `
html,body{margin:0;padding:0;background:transparent;-webkit-text-size-adjust:100%;height:100%}
body{color:${c.color};font-family:-apple-system,Roboto,"Segoe UI",sans-serif;font-size:${c.fontSize}px;line-height:${c.lineHeight}}
#editor{outline:none;padding:${c.padding}px;box-sizing:border-box;word-wrap:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text;-webkit-tap-highlight-color:transparent}
#editor.is-empty:before{content:attr(data-placeholder);color:${c.placeholderColor};pointer-events:none;position:absolute}
#editor>*:first-child{margin-top:0}
p,div{margin:0 0 .4em}
h1{font-size:1.6em;margin:.3em 0}h2{font-size:1.35em;margin:.3em 0}h3{font-size:1.15em;margin:.3em 0}
ul,ol{padding-left:1.4em;margin:0 0 .4em}
ul.checklist{list-style:none;padding-left:.1em}
ul.checklist li{position:relative;padding-left:1.7em}
ul.checklist li:before{content:'';position:absolute;left:0;top:.2em;width:1.05em;height:1.05em;border:1.5px solid ${c.mutedColor};border-radius:4px;box-sizing:border-box}
ul.checklist li[data-checked="true"]:before{background:${c.accentColor};border-color:${c.accentColor}}
ul.checklist li[data-checked="true"]:after{content:'';position:absolute;left:.37em;top:.33em;width:.28em;height:.55em;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
ul.checklist li[data-checked="true"]{color:${c.mutedColor}}
blockquote{border-left:3px solid ${c.borderColor};margin:.4em 0;padding-left:.8em;color:${c.mutedColor};font-style:italic}
pre{font-family:Menlo,monospace;font-size:.9em;background:rgba(127,127,127,.12);border-radius:6px;padding:.6em;white-space:pre-wrap;margin:.4em 0}
a{color:${c.linkColor}}
.mention{color:${c.mentionColor};font-weight:600}
img{max-width:100%;height:auto;border-radius:4px}
table{border-collapse:collapse;width:100%;margin:.4em 0;table-layout:fixed}
td,th{border:1px solid ${c.borderColor};padding:4px 6px;vertical-align:top;word-break:break-word}
th{background:rgba(127,127,127,.08);text-align:left}
hr{border:none;border-top:1px solid ${c.borderColor};margin:.8em 0}
${c.css ?? ''}`;
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
const editorDocument = (opts) => `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style id="theme">${opts.css}</style></head>
<body><div id="editor" contenteditable="${opts.disabled ? 'false' : 'true'}"></div>
<script>window.__CFG=${json({ html: opts.html, placeholder: opts.placeholder, trigger: opts.mentionTrigger ?? null, pastePlain: opts.pastePlain, commands: opts.commands ?? {} })};</script>
<script>${EDITOR_SCRIPT}</script></body></html>`;
const EDITOR_SCRIPT = "(function(){var cfg=window.__CFG,ed=document.getElementById(\"editor\"),RN=window.ReactNativeWebView;function post(e){RN&&RN.postMessage(JSON.stringify(e))}function attr(e){return String(e).replace(/&/g,\"&amp;\").replace(/\"/g,\"&quot;\").replace(/</g,\"&lt;\")}function esc(e){return String(e).replace(/[.*+?^${}()|[\\]\\\\]/g,\"\\\\$&\")}var saved=null,last=null,lastH=-1,lastState=\"\",mention=null,mentionQuery=null;function sel(){return window.getSelection()}function closest(e){var t=sel();if(!t.rangeCount)return null;var n=t.anchorNode;for(n&&n.nodeType===3&&(n=n.parentNode);n&&n!==ed;){if(n.matches&&n.matches(e))return n;n=n.parentNode}return null}function isEmpty(){var e=(ed.innerText||\"\").replace(/[​\\s]/g,\"\");return!e&&!ed.querySelector(\"img,hr,iframe,video,li,.mention\")}function current(){return isEmpty()?\"\":ed.innerHTML}function height(){var e=Math.ceil(ed.getBoundingClientRect().height);e!==lastH&&(lastH=e,post({type:\"height\",height:e}))}function normalize(){for(var e=ed.querySelectorAll(\"ul.checklist\"),t=0;t<e.length;t++)for(var n=e[t].children,r=0;r<n.length;r++)n[r].hasAttribute(\"data-checked\")||n[r].setAttribute(\"data-checked\",\"false\");var a=closest(\"ul.checklist > li\");a&&!(a.innerText||\"\").replace(/[​\\s]/g,\"\")&&a.setAttribute(\"data-checked\",\"false\")}function change(){ed.classList.toggle(\"is-empty\",isEmpty());var e=current();e!==last&&(last=e,post({type:\"change\",html:e,text:(ed.innerText||\"\").replace(/​/g,\"\").trim()})),height()}function state(){var e={};[\"bold\",\"italic\",\"underline\",\"strikeThrough\",\"subscript\",\"superscript\",\"insertUnorderedList\",\"insertOrderedList\",\"justifyLeft\",\"justifyCenter\",\"justifyRight\",\"justifyFull\"].forEach(function(i){try{e[i]=document.queryCommandState(i)}catch(s){e[i]=!1}});var t=\"\";try{t=String(document.queryCommandValue(\"formatBlock\")||\"\").toLowerCase()}catch(i){}var n=closest(\"font[size]\"),r=closest(\"a\");e.block=t,e.fontSize=n?n.getAttribute(\"size\"):\"\",e.checkList=!!closest(\"ul.checklist\"),e.checkList&&(e.insertUnorderedList=!1),e.quote=!!closest(\"blockquote\"),e.code=!!closest(\"pre\"),e.table=!!closest(\"table\");var a=closest('[style*=\"line-height\"]'),l=closest('[style*=\"letter-spacing\"]');e.lineHeight=a&&parseFloat(a.style.lineHeight)||null,e.letterSpacing=l&&parseFloat(l.style.letterSpacing)||null,e.link=r?r.getAttribute(\"href\")||\"\":null,e.selection=sel().toString().slice(0,200);var o=JSON.stringify(e);o!==lastState&&(lastState=o,post({type:\"state\",state:e}))}function save(){var e=sel();e.rangeCount&&ed.contains(e.anchorNode)&&(saved=e.getRangeAt(0).cloneRange())}function restore(){if(ed.focus(),saved){var e=sel();e.removeAllRanges(),e.addRange(saved)}}function caretToEnd(){var e=document.createRange();e.selectNodeContents(ed),e.collapse(!1);var t=sel();t.removeAllRanges(),t.addRange(e),saved=e.cloneRange()}function checkMention(){if(cfg.trigger){var e=sel(),t=null;if(e.rangeCount&&e.isCollapsed&&e.anchorNode&&e.anchorNode.nodeType===3&&!closest(\".mention\")){var n=e.anchorNode.textContent.slice(0,e.anchorOffset),r=new RegExp(\"(?:^|[\\\\s\\\\u00a0])\"+esc(cfg.trigger)+\"([^\\\\s\\\\u00a0\"+esc(cfg.trigger)+\"]{0,40})$\").exec(n);r&&(t=r[1],mention={node:e.anchorNode,offset:e.anchorOffset,len:r[1].length+cfg.trigger.length})}t===null&&(mention=null),t!==mentionQuery&&(mentionQuery=t,post({type:\"mention\",query:t}))}}function insertMention(e){if(mention){var t=document.createRange();t.setStart(mention.node,Math.max(0,mention.offset-mention.len)),t.setEnd(mention.node,mention.offset);var n=sel();n.removeAllRanges(),n.addRange(t),document.execCommand(\"insertHTML\",!1,'<span class=\"mention\" contenteditable=\"false\" data-id=\"'+attr(e.id)+'\">'+attr(cfg.trigger+e.label)+\"</span>&nbsp;\"),mention=null,mentionQuery=null,post({type:\"mention\",query:null})}}function toggleChecklist(){var e=closest(\"ul.checklist\");if(e){document.execCommand(\"insertUnorderedList\");return}closest(\"ul\")||document.execCommand(\"insertUnorderedList\");var t=closest(\"ul\");t&&(t.classList.add(\"checklist\"),normalize())}function link(e){var t=closest(\"a\");if(!e||!e.url){if(t){var n=document.createRange();n.selectNode(t);var r=sel();r.removeAllRanges(),r.addRange(n),document.execCommand(\"unlink\")}return}if(t){t.setAttribute(\"href\",e.url),e.text&&(t.textContent=e.text);return}var a=sel();a.isCollapsed||e.text?document.execCommand(\"insertHTML\",!1,'<a href=\"'+attr(e.url)+'\">'+attr(e.text||e.url)+\"</a>&nbsp;\"):document.execCommand(\"createLink\",!1,e.url)}var BLOCKS=\"p,div,h1,h2,h3,h4,h5,h6,li,blockquote,pre\";function blocksInRange(e){var t=sel();if(!t.rangeCount)return[];for(var n=t.getRangeAt(0),r=ed.querySelectorAll(BLOCKS),a=[],l=0;l<r.length;l++)n.intersectsNode(r[l])&&!r[l].querySelector(BLOCKS)&&a.push(r[l]);return!a.length&&!e?(document.execCommand(\"formatBlock\",!1,\"<p>\"),blocksInRange(!0)):a}function setStyle(e,t,n){e.style[t]=n||\"\",e.getAttribute(\"style\")||e.removeAttribute(\"style\")}function lineHeight(e){blocksInRange().forEach(function(t){setStyle(t,\"lineHeight\",e?String(e):\"\")})}function letterSpacing(e){var t=sel();if(t.rangeCount){var n=t.getRangeAt(0),r=e?e+\"px\":\"\";if(n.collapsed){blocksInRange().forEach(function(s){setStyle(s,\"letterSpacing\",r)});return}var a=document.createElement(\"span\");a.appendChild(n.extractContents());for(var l=a.querySelectorAll('[style*=\"letter-spacing\"]'),o=0;o<l.length;o++)setStyle(l[o],\"letterSpacing\",\"\");r&&(a.style.letterSpacing=r),n.insertNode(a);var i=document.createRange();if(i.selectNodeContents(a),t.removeAllRanges(),t.addRange(i),!r){for(;a.firstChild;)a.parentNode.insertBefore(a.firstChild,a);a.parentNode.removeChild(a)}}}function cellHtml(e){return\"<\"+e+\"><br></\"+e+\">\"}function insertTable(e){for(var t=Math.max(1,e&&e.rows||3),n=Math.max(1,e&&e.cols||3),r=\"<table><tbody>\",a=0;a<t;a++){r+=\"<tr>\";for(var l=0;l<n;l++)r+=cellHtml(a===0&&e&&e.header?\"th\":\"td\");r+=\"</tr>\"}document.execCommand(\"insertHTML\",!1,r.replace(\"<table>\",'<table data-new=\"1\">')+\"</tbody></table><p><br></p>\");var o=ed.querySelector(\"table[data-new]\");if(o){o.removeAttribute(\"data-new\");var a=document.createRange();a.selectNodeContents(o.querySelector(\"th,td\")),a.collapse(!0);var i=sel();i.removeAllRanges(),i.addRange(a)}}function tableAction(e){var t=closest(\"td,th\"),n=closest(\"tr\"),r=closest(\"table\");if(r){var a=t?Array.prototype.indexOf.call(n.children,t):0,l=r.querySelectorAll(\"tr\"),o;if(e===\"deleteTable\"){r.parentNode.removeChild(r);return}if(e===\"addRow\"&&n){var i=document.createElement(\"tr\");for(o=0;o<n.children.length;o++)i.innerHTML+=cellHtml(\"td\");n.parentNode.insertBefore(i,n.nextSibling)}if(e===\"deleteRow\"&&n&&(l.length<=1?r.parentNode.removeChild(r):n.parentNode.removeChild(n)),e===\"addColumn\")for(o=0;o<l.length;o++){var s=l[o].children[a],c=document.createElement(s&&s.tagName===\"TH\"?\"th\":\"td\");c.innerHTML=\"<br>\",l[o].insertBefore(c,s?s.nextSibling:null)}if(e===\"deleteColumn\"){if(l[0]&&l[0].children.length<=1){r.parentNode.removeChild(r);return}for(o=0;o<l.length;o++)l[o].children[a]&&l[o].removeChild(l[o].children[a])}}}function clearColor(e){var t=sel();if(t.rangeCount)for(var n=t.getRangeAt(0),r=e?\"background-color\":\"color\",a=ed.querySelectorAll(e?'[style*=\"background\"]':'font[color],[style*=\"color\"]'),l=0;l<a.length;l++){var o=a[l];if(n.intersectsNode(o)&&(!e&&o.tagName===\"FONT\"&&o.removeAttribute(\"color\"),o.style.removeProperty(r),e&&o.style.removeProperty(\"background\"),o.getAttribute(\"style\")||o.removeAttribute(\"style\"),(o.tagName===\"FONT\"||o.tagName===\"SPAN\")&&!o.attributes.length)){for(;o.firstChild;)o.parentNode.insertBefore(o.firstChild,o);o.parentNode.removeChild(o)}}}function color(e,t){if(!t){clearColor(e);return}e?document.execCommand(\"hiliteColor\",!1,t)||document.execCommand(\"backColor\",!1,t):document.execCommand(\"foreColor\",!1,t)}var custom={},api={root:ed,selection:sel,range:function(){var e=sel();return e.rangeCount?e.getRangeAt(0):null},selectedText:function(){return sel().toString()},closest,blocks:function(){return blocksInRange()},exec:function(e,t){return document.execCommand(e,!1,t==null?null:t)},command:function(e,t){window.__cmd(e,t)},insertHTML:function(e){document.execCommand(\"insertHTML\",!1,e)},insertText:function(e){document.execCommand(\"insertText\",!1,e)},wrap:function(e,t){var n=api.range();if(!n||n.collapsed)return null;var r=document.createElement(e);for(var a in t||{})r.setAttribute(a,t[a]);r.appendChild(n.extractContents()),n.insertNode(r);var l=document.createRange();l.selectNodeContents(r);var o=sel();return o.removeAllRanges(),o.addRange(l),r},emit:function(e,t){post({type:\"custom\",event:e,data:t===void 0?null:t})}};window.__defineCommand=function(name,source){try{custom[name]=eval(\"(\"+source+\")\")}catch(e){post({type:\"error\",message:'command \"'+name+'\": '+e.message})}};for(var key in cfg.commands)window.__defineCommand(key,cfg.commands[key]);window.__cmd=function(e,t){if(restore(),custom[e]){try{custom[e](t,api)}catch(a){post({type:\"error\",message:'command \"'+e+'\": '+a.message})}normalize(),save(),change(),state();return}switch(e){case\"heading\":document.execCommand(\"formatBlock\",!1,\"<\"+(t||\"p\")+\">\");break;case\"quote\":document.execCommand(\"formatBlock\",!1,closest(\"blockquote\")?\"<p>\":\"<blockquote>\");break;case\"code\":document.execCommand(\"formatBlock\",!1,closest(\"pre\")?\"<p>\":\"<pre>\");break;case\"checkList\":toggleChecklist();break;case\"insertUnorderedList\":var n=closest(\"ul.checklist\");if(n){n.classList.remove(\"checklist\");for(var r=0;r<n.children.length;r++)n.children[r].removeAttribute(\"data-checked\")}else document.execCommand(\"insertUnorderedList\");break;case\"link\":link(t);break;case\"image\":t&&document.execCommand(\"insertHTML\",!1,'<img src=\"'+attr(t)+'\"><br>');break;case\"table\":insertTable(t);break;case\"tableAction\":tableAction(t);break;case\"lineHeight\":lineHeight(t);break;case\"letterSpacing\":letterSpacing(t);break;case\"textColor\":color(!1,t);break;case\"highlight\":color(!0,t);break;case\"mention\":insertMention(t);break;default:document.execCommand(e,!1,t==null?null:t)}normalize(),save(),change(),state()},window.__setHTML=function(e){ed.innerHTML=e||\"\",normalize(),ed.classList.toggle(\"is-empty\",isEmpty()),last=current(),height()},window.__setCss=function(e){document.getElementById(\"theme\").textContent=e,height()},window.__setPlaceholder=function(e){ed.setAttribute(\"data-placeholder\",e||\"\")},window.__setDisabled=function(e){ed.contentEditable=e?\"false\":\"true\",e&&ed.blur()},window.__focus=function(){ed.focus(),saved?restore():caretToEnd()},window.__blur=function(){ed.blur(),sel().removeAllRanges()},document.addEventListener(\"selectionchange\",function(){save(),state(),checkMention()}),ed.addEventListener(\"input\",function(){normalize(),change(),state(),checkMention()}),ed.addEventListener(\"focus\",function(){post({type:\"focus\"})}),ed.addEventListener(\"blur\",function(){post({type:\"blur\"})}),ed.addEventListener(\"click\",function(e){var t=e.target&&e.target.closest&&e.target.closest(\"ul.checklist > li\");if(t){var n=t.getBoundingClientRect();e.clientX-n.left<parseFloat(getComputedStyle(t).paddingLeft)&&(t.setAttribute(\"data-checked\",t.getAttribute(\"data-checked\")===\"true\"?\"false\":\"true\"),e.preventDefault(),change())}}),document.addEventListener(\"click\",function(e){(e.target===document.body||e.target===document.documentElement)&&ed.isContentEditable&&window.__focus()}),cfg.pastePlain&&ed.addEventListener(\"paste\",function(e){var t=(e.clipboardData||window.clipboardData).getData(\"text/plain\");e.preventDefault(),document.execCommand(\"insertText\",!1,t)});try{document.execCommand(\"defaultParagraphSeparator\",!1,\"p\")}catch(e){}window.ResizeObserver?new ResizeObserver(height).observe(ed):setInterval(height,300),window.__setPlaceholder(cfg.placeholder),window.__setHTML(cfg.html),post({type:\"ready\"})})();";
export const DEFAULT_TOOLBAR = [
    'bold', 'italic', 'underline', 'strike', 'subscript', 'superscript', '|', 'heading', 'fontSize', 'textColor', 'highlight', '|',
    'bulletList', 'orderedList', 'checkList', '|', 'alignLeft', 'alignCenter', 'alignRight', 'alignJustify', 'lineHeight', 'letterSpacing', '|',
    'link', 'image', 'table', 'quote', 'hr', '|', 'undo', 'redo', 'removeFormat',
];
const TEXT_COLORS = ['#111827', '#6B7280', '#DC2626', '#EA580C', '#CA8A04', '#16A34A', '#0891B2', '#2563EB', '#7C3AED', '#DB2777'];
const HIGHLIGHT_COLORS = ['#FEF08A', '#FED7AA', '#FECACA', '#BBF7D0', '#BAE6FD', '#DDD6FE', '#FBCFE8', '#E5E7EB'];
const LINE_HEIGHTS = [1, 1.5, 2, 2.5];
const LETTER_SPACINGS = [0.5, 1, 2, 3];
const TABLE_SIZES = [{ rows: 2, cols: 2 }, { rows: 3, cols: 3 }, { rows: 4, cols: 3 }, { rows: 4, cols: 4 }];
const ICONS = {
    bold: 'text-bold', italic: 'italic', underline: 'underline', strike: 'strikethrough',
    heading: 'heading', fontSize: 'text-size', bulletList: 'list', orderedList: 'list-ordered',
    checkList: 'list-checks', alignLeft: 'align-left', alignCenter: 'align-center', alignRight: 'align-right',
    quote: 'quote', code: 'code', link: 'link', removeFormat: 'remove-formatting', undo: 'undo', redo: 'redo',
    textColor: 'text-color', highlight: 'highlighter', image: 'image', table: 'table', hr: 'minus',
    subscript: 'subscript', superscript: 'superscript', alignJustify: 'align-justify',
    lineHeight: 'line-height', letterSpacing: 'letter-spacing',
};
const SIMPLE = {
    bold: { cmd: 'bold', active: 'bold' }, italic: { cmd: 'italic', active: 'italic' }, underline: { cmd: 'underline', active: 'underline' },
    strike: { cmd: 'strikeThrough', active: 'strikeThrough' }, bulletList: { cmd: 'insertUnorderedList', active: 'insertUnorderedList' },
    orderedList: { cmd: 'insertOrderedList', active: 'insertOrderedList' }, checkList: { cmd: 'checkList', active: 'checkList' },
    alignLeft: { cmd: 'justifyLeft', active: 'justifyLeft' }, alignCenter: { cmd: 'justifyCenter', active: 'justifyCenter' },
    alignRight: { cmd: 'justifyRight', active: 'justifyRight' }, quote: { cmd: 'quote', active: 'quote' }, code: { cmd: 'code', active: 'code' },
    removeFormat: { cmd: 'removeFormat' }, undo: { cmd: 'undo' }, redo: { cmd: 'redo' }, hr: { cmd: 'insertHorizontalRule' },
    subscript: { cmd: 'subscript', active: 'subscript' }, superscript: { cmd: 'superscript', active: 'superscript' },
    alignJustify: { cmd: 'justifyFull', active: 'justifyFull' },
};
const FONT_SIZES = [{ size: '2', key: 'fontSmall' }, { size: '3', key: 'fontNormal' }, { size: '5', key: 'fontLarge' }, { size: '6', key: 'fontHuge' }];
const ToolButton = ({ icon, active, disabled, onPress, accent, _button, label, ...rest }) => (<Pressable {...rest} onPress={onPress ?? rest.onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!active, disabled: !!disabled }} hitSlop={4} style={({ pressed }) => ({ opacity: disabled ? 0.35 : pressed ? 0.5 : 1 })}>
        <Box w={34} h={34} rounded={1.5} alignItems="center" justifyContent="center" bg={active ? 'light.50' : undefined} {..._button}>
            {typeof icon === 'string'
        ? <Icon name={icon} size={20} color={(active ? accent : 'gray.100')}/>
        : icon}
        </Box>
    </Pressable>);
const RichTextEditorBase = forwardRef(({ theme, ...p }, ref) => {
    const { value, defaultValue, onChange, onFocus, onBlur, placeholder, label, isFloat, isRequired, error, disabled = false, minHeight = 120, maxHeight = 320, toolbar = DEFAULT_TOOLBAR, toolbarPosition = 'top', colorScheme = 'primary', mentions, pastePlain = true, onImagePick, textColors = TEXT_COLORS, highlightColors = HIGHLIGHT_COLORS, onStateChange, blurOnOutsidePress = true, commands, onCustomEvent, editorStyle, _editor, _focus, _toolbar, _toolbarButton, _toolbarArrow, _label, _error, _mentionList, _mentionItem, formGroup: _fg, formControl: _fc, variant: _v, ...boxProps } = p;
    const color = (c) => theme.colors?.[c] || c;
    const accent = color(`${colorScheme}.100`);
    const WebView = loadWebView();
    const { web, run, onMessage } = useWebBridge(msg => handle(msg));
    const html = useRef(value ?? defaultValue ?? '');
    const text = useRef('');
    const [contentHeight, setContentHeight] = useState(minHeight);
    const [state, setState] = useState({});
    const [focused, setFocused] = useState(false);
    const [filled, setFilled] = useState(() => !!(value ?? defaultValue));
    const [mentionQuery, setMentionQuery] = useState(null);
    const labelRef = useRef(null);
    const [fieldHeight, setFieldHeight] = useState(0);
    const loaded = useRef(false);
    const js = (v) => JSON.stringify(v ?? null);
    const command = ((name, v) => {
        if (Platform.OS === 'android')
            web.current?.requestFocus?.();
        run(`window.__cmd(${js(name)},${js(v)})`);
    });
    const css = editorCss({
        color: color(editorStyle?.color ?? 'text'),
        fontSize: editorStyle?.fontSize ?? 15,
        lineHeight: editorStyle?.lineHeight ?? 1.45,
        padding: editorStyle?.padding ?? 12,
        placeholderColor: color(editorStyle?.placeholderColor ?? 'silver.100'),
        linkColor: color(editorStyle?.linkColor ?? accent),
        mentionColor: color(editorStyle?.mentionColor ?? accent),
        accentColor: accent,
        mutedColor: color('gray.100'),
        borderColor: color('light.200'),
        css: editorStyle?.css,
    });
    const raised = focused || filled;
    const shownPlaceholder = isFloat && label && !raised ? '' : placeholder ?? '';
    const source = useMemo(() => ({
        html: editorDocument({ css, html: html.current, placeholder: shownPlaceholder, disabled, mentionTrigger: mentions ? mentions.trigger ?? '@' : undefined, pastePlain, commands }),
    }), []);
    const first = useRef(true);
    useEffect(() => { if (!first.current)
        run(`window.__setCss(${js(css)})`); }, [css]);
    useEffect(() => { if (!first.current)
        run(`window.__setDisabled(${disabled})`); }, [disabled]);
    const commandsKey = JSON.stringify(commands ?? {});
    useEffect(() => {
        if (first.current)
            return;
        Object.entries(commands ?? {}).forEach(([name, src]) => run(`window.__defineCommand(${js(name)},${js(src)})`));
    }, [commandsKey]);
    useEffect(() => { if (!first.current)
        run(`window.__setPlaceholder(${js(shownPlaceholder)})`); }, [shownPlaceholder]);
    useEffect(() => { labelRef.current?.animate(raised); }, [raised]);
    useEffect(() => {
        if (first.current || value === undefined || value === html.current)
            return;
        html.current = value;
        setFilled(!!value);
        run(`window.__setHTML(${js(value)})`);
    }, [value]);
    useEffect(() => { first.current = false; }, []);
    const root = useRef(null);
    useTapOutside(root, () => { run('window.__blur()'); Keyboard.dismiss(); }, focused && blurOnOutsidePress);
    useImperativeHandle(ref, () => ({
        focus: () => { web.current?.requestFocus?.(); run('window.__focus()'); },
        blur: () => run('window.__blur()'),
        getHTML: () => html.current,
        getText: () => text.current,
        setHTML: h => { html.current = h; setFilled(!!h); run(`window.__setHTML(${js(h)})`); },
        insertHTML: h => command('insertHTML', h),
        insertText: t => command('insertText', t),
        command,
        clear: () => { html.current = ''; text.current = ''; setFilled(false); run(`window.__setHTML('')`); onChange?.('', ''); },
    }));
    const handle = (msg) => {
        switch (msg.type) {
            case 'change':
                html.current = msg.html;
                text.current = msg.text;
                setFilled(!!msg.html);
                onChange?.(msg.html, msg.text);
                break;
            case 'height':
                setContentHeight(msg.height);
                break;
            case 'state':
                setState(msg.state);
                onStateChange?.(msg.state);
                break;
            case 'focus':
                setFocused(true);
                onFocus?.();
                break;
            case 'blur':
                setFocused(false);
                onBlur?.();
                break;
            case 'mention':
                setMentionQuery(msg.query);
                mentions?.onSearch?.(msg.query);
                break;
            case 'custom':
                onCustomEvent?.(msg.event, msg.data);
                break;
            case 'error':
                console.warn(`[RichTextEditor] ${msg.message}`);
                break;
        }
    };
    const askLink = async () => {
        const current = state.link ?? '';
        const result = await openModal({
            _contentStyle: { h: 'auto', my: 'auto', mx: 6, roundedTop: 16, roundedBottom: 16 },
            children: ({ close }) => <LinkForm initialUrl={current} askText={!state.selection && !current} canRemove={!!current} onDone={close}/>,
        }).result;
        if (result === 'remove')
            command('link', null);
        else if (result?.url)
            command('link', { url: /^[a-z][a-z0-9+.-]*:/i.test(result.url) ? result.url : `https://${result.url}`, text: result.text });
    };
    const askImage = async () => {
        const src = onImagePick
            ? await onImagePick()
            : await openModal({
                _contentStyle: { h: 'auto', my: 'auto', mx: 6, roundedTop: 16, roundedBottom: 16 },
                children: ({ close }) => <ImageForm onDone={close}/>,
            }).result;
        if (src)
            command('image', src);
    };
    const mentionList = useMemo(() => {
        if (!mentions || mentionQuery === null)
            return [];
        const q = mentionQuery.toLowerCase();
        return mentions.data
            .map(m => (typeof m === 'string' ? { id: m, label: m } : m))
            .filter(m => m.label.toLowerCase().includes(q))
            .slice(0, mentions.max ?? 5);
    }, [mentions, mentionQuery]);
    const items = toolbar === false ? [] : toolbar;
    const barRef = useRef(null);
    const [barScroll, setBarScroll] = useState({ x: 0, view: 0, content: 0 });
    const canLeft = barScroll.x > 4;
    const canRight = barScroll.content - barScroll.view - barScroll.x > 4;
    const scrollBar = (dir) => barRef.current?.scrollTo({ x: Math.max(0, barScroll.x + dir * barScroll.view * 0.7), animated: true });
    const onBarScroll = (e) => {
        const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
        const next = { x: Math.round(contentOffset.x), view: Math.round(layoutMeasurement?.width ?? 0), content: Math.round(contentSize?.width ?? 0) };
        setBarScroll(b => {
            const n = { x: next.x, view: next.view || b.view, content: next.content || b.content };
            return n.x === b.x && n.view === b.view && n.content === b.content ? b : n;
        });
    };
    const arrowBg = color(String(_toolbar?.bg ?? _editor?.bg ?? 'surface'));
    const arrow = (dir) => (<Pressable onPress={() => scrollBar(dir)} accessibilityRole="button" accessibilityLabel={dir > 0 ? '→' : '←'} hitSlop={6} style={{ position: 'absolute', top: 0, bottom: 0, [dir > 0 ? 'right' : 'left']: 0, justifyContent: 'center' }}>
            <Box h="100%" justifyContent="center" px={0.5} bg={arrowBg} style={{ shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 4, shadowOffset: { width: -dir * 2, height: 0 }, elevation: 3 }} {..._toolbarArrow}>
                <Icon name={dir > 0 ? 'chevron-right' : 'chevron-left'} size={20} color={'gray.100'}/>
            </Box>
        </Pressable>);
    const bar = items.length > 0 && (<Box flexDir="row" {..._toolbar}>
            <RNScrollView ref={barRef} horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="always" onScroll={onBarScroll} onMomentumScrollEnd={onBarScroll} onScrollEndDrag={onBarScroll} scrollEventThrottle={32} onLayout={e => { const w = Math.round(e.nativeEvent.layout.width); setBarScroll(b => (b.view === w ? b : { ...b, view: w })); }} onContentSizeChange={w => { const c = Math.round(w); setBarScroll(b => (b.content === c ? b : { ...b, content: c })); }} contentContainerStyle={{ alignItems: 'center', gap: 2, paddingVertical: 4 }}>
                {items.map((item, i) => {
            if (item === '|')
                return <View key={i} style={{ width: 1, height: 20, marginHorizontal: 4, backgroundColor: color('light.200') }}/>;
            if (typeof item === 'object') {
                return <ToolButton key={item.key} label={item.key} icon={item.icon} accent={accent} disabled={disabled} _button={_toolbarButton} active={item.isActive?.(state)} onPress={() => item.onPress(api())}/>;
            }
            if (item === 'heading')
                return (<Menu key={i} trigger={t => <ToolButton {...t} label={libT('heading', { n: '' })} icon={ICONS.heading} accent={accent} disabled={disabled} _button={_toolbarButton} active={/^h[1-6]$/.test(state.block ?? '')}/>}>
                            <Menu.Item onPress={() => command('heading', 'p')}>{libT('normal')}</Menu.Item>
                            {[1, 2, 3].map(n => <Menu.Item key={n} onPress={() => command('heading', `h${n}`)} _text={{ fontWeight: '700', fontSize: 20 - n * 2 }}>{libT('heading', { n })}</Menu.Item>)}
                        </Menu>);
            if (item === 'fontSize')
                return (<Menu key={i} trigger={t => <ToolButton {...t} label={libT('fontNormal')} icon={ICONS.fontSize} accent={accent} disabled={disabled} _button={_toolbarButton} active={!!state.fontSize && state.fontSize !== '3'}/>}>
                            {FONT_SIZES.map(f => <Menu.Item key={f.size} onPress={() => command('fontSize', f.size)}>{libT(f.key)}</Menu.Item>)}
                        </Menu>);
            if (item === 'textColor' || item === 'highlight')
                return (<ColorMenu key={i} colors={(item === 'textColor' ? textColors : highlightColors).map(color)} accent={accent} disabled={disabled} icon={ICONS[item]} label={libT(item)} _button={_toolbarButton} onPick={c => command(item, c)}/>);
            if (item === 'table')
                return (<Menu key={i} trigger={t => <ToolButton {...t} label={libT('table')} icon={ICONS.table} accent={accent} disabled={disabled} _button={_toolbarButton} active={!!state.table}/>}>
                            {state.table
                        ? ['addRow', 'addColumn', 'deleteRow', 'deleteColumn', 'deleteTable'].map(a => (<Menu.Item key={a} onPress={() => command('tableAction', a)} _text={a.startsWith('delete') ? { color: 'danger.100' } : undefined}>{libT(a)}</Menu.Item>))
                        : TABLE_SIZES.map(z => (<Menu.Item key={`${z.rows}x${z.cols}`} onPress={() => command('table', { ...z, header: true })}>{libT('insertTable', { size: `${z.cols} × ${z.rows}` })}</Menu.Item>))}
                        </Menu>);
            if (item === 'lineHeight')
                return (<Menu key={i} trigger={t => <ToolButton {...t} label={libT('lineHeight')} icon={ICONS.lineHeight} accent={accent} disabled={disabled} _button={_toolbarButton} active={state.lineHeight != null}/>}>
                            <Menu.Item onPress={() => command('lineHeight', null)} _text={state.lineHeight == null ? { fontWeight: '700', color: `${colorScheme}.100` } : undefined}>{libT('normal')}</Menu.Item>
                            {LINE_HEIGHTS.map(v => (<Menu.Item key={v} onPress={() => command('lineHeight', v)} _text={state.lineHeight === v ? { fontWeight: '700', color: `${colorScheme}.100` } : undefined}>{String(v)}</Menu.Item>))}
                        </Menu>);
            if (item === 'letterSpacing')
                return (<Menu key={i} trigger={t => <ToolButton {...t} label={libT('letterSpacing')} icon={ICONS.letterSpacing} accent={accent} disabled={disabled} _button={_toolbarButton} active={state.letterSpacing != null}/>}>
                            <Menu.Item onPress={() => command('letterSpacing', null)} _text={state.letterSpacing == null ? { fontWeight: '700', color: `${colorScheme}.100` } : undefined}>{libT('normal')}</Menu.Item>
                            {LETTER_SPACINGS.map(v => (<Menu.Item key={v} onPress={() => command('letterSpacing', v)} _text={{ letterSpacing: v, ...(state.letterSpacing === v && { fontWeight: '700', color: `${colorScheme}.100` }) }}>{`${v} px`}</Menu.Item>))}
                        </Menu>);
            if (item === 'image')
                return <ToolButton key={i} label={libT('insertImage')} icon={ICONS.image} accent={accent} disabled={disabled} _button={_toolbarButton} onPress={askImage}/>;
            if (item === 'link')
                return <ToolButton key={i} label={libT('insertLink')} icon={ICONS.link} accent={accent} disabled={disabled} _button={_toolbarButton} active={state.link != null} onPress={askLink}/>;
            const simple = SIMPLE[item];
            if (!simple)
                return null;
            return <ToolButton key={i} label={item} icon={ICONS[item]} accent={accent} disabled={disabled} _button={_toolbarButton} active={simple.active ? !!state[simple.active] : false} onPress={() => command(simple.cmd)}/>;
        })}
            </RNScrollView>
            {canLeft && arrow(-1)}
            {canRight && arrow(1)}
        </Box>);
    const webHeight = Math.min(maxHeight, Math.max(minHeight, contentHeight));
    const editorBox = { ..._editor, ...(focused ? _focus : null) };
    const field = WebView && (<Box borderWidth={1} rounded={1} overflow="hidden" {...editorBox} borderColor={error ? 'danger.100' : focused ? (_focus?.borderColor ?? accent) : (_editor?.borderColor ?? 'light.100')} onLayout={e => setFieldHeight(e.nativeEvent.layout.height)}>
            {toolbarPosition === 'top' && bar}
            {toolbarPosition === 'top' && bar && <View style={{ height: 1, backgroundColor: color('light.100') }}/>}
            <WebView ref={web} originWhitelist={['*']} source={source} onMessage={onMessage} onLoadEnd={() => { loaded.current = true; }} onShouldStartLoadWithRequest={req => !loaded.current || req.url === 'about:blank'} style={{ height: webHeight, backgroundColor: 'transparent' }} containerStyle={{ backgroundColor: 'transparent', flex: 0, height: webHeight }} scrollEnabled={contentHeight > maxHeight} nestedScrollEnabled showsVerticalScrollIndicator={contentHeight > maxHeight} bounces={false} overScrollMode="never" hideKeyboardAccessoryView keyboardDisplayRequiresUserAction={false} automaticallyAdjustContentInsets={false} setSupportMultipleWindows={false} javaScriptEnabled accessibilityLabel={typeof label === 'string' ? label : placeholder}/>
            {toolbarPosition === 'bottom' && bar && <View style={{ height: 1, backgroundColor: color('light.100') }}/>}
            {toolbarPosition === 'bottom' && bar}
        </Box>);
    const api = () => ({
        focus: () => run('window.__focus()'), blur: () => run('window.__blur()'), getHTML: () => html.current, getText: () => text.current,
        setHTML: h => { html.current = h; run(`window.__setHTML(${js(h)})`); }, insertHTML: h => command('insertHTML', h),
        insertText: t => command('insertText', t), command, clear: () => run(`window.__setHTML('')`),
    });
    if (!WebView)
        return <MissingWebView name="RichTextEditor" {...boxProps}/>;
    return (<Box {...boxProps}>
            <View ref={root} collapsable={false}>
            {label ? (<View>
                    <Label ref={labelRef} isFloat={isFloat} isRequired={isRequired} fieldHeight={toolbarPosition === 'top' && bar ? 0 : Math.min(fieldHeight, 44)} {..._label}>{label}</Label>
                    {field}
                </View>) : field}
            {mentionList.length > 0 && (<Box borderWidth={1} borderColor="light.100" rounded={1} mt={1} bg="surface" overflow="hidden" {..._mentionList}>
                    {mentionList.map((m, i) => (<Pressable key={m.id} onPress={() => command('mention', m)} accessibilityRole="button" style={({ pressed }) => ({ paddingHorizontal: 12, paddingVertical: 9, opacity: pressed ? 0.6 : 1, borderTopWidth: i ? 1 : 0, borderColor: color('light.50') })}>
                            <Text {..._mentionItem}>{`${mentions?.trigger ?? '@'}${m.label}`}</Text>
                        </Pressable>))}
                </Box>)}
            {!!error && <Text color="danger.100" fontSize={12} mt={1} {..._error}>{error}</Text>}
            </View>
        </Box>);
});
const ColorMenu = ({ colors, icon, label, accent, disabled, _button, onPick }) => {
    const menu = useRef(null);
    const pick = (c) => { menu.current?.close(); onPick(c); };
    return (<Menu ref={menu} trigger={t => <ToolButton {...t} label={label} icon={icon} accent={accent} disabled={disabled} _button={_button}/>}>
            <Box flexDir="row" flexWrap="wrap" gap={8} p={2.5} w={5 * 30 + 4 * 8 + 20}>
                {colors.map(c => (<Pressable key={c} onPress={() => pick(c)} accessibilityRole="button" accessibilityLabel={c} hitSlop={3} style={({ pressed }) => ({ width: 30, height: 30, borderRadius: 15, backgroundColor: c, opacity: pressed ? 0.6 : 1, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' })}/>))}
            </Box>
            <Menu.Item onPress={() => pick(null)}>{libT('noColor')}</Menu.Item>
        </Menu>);
};
const ImageForm = ({ onDone }) => {
    const [url, setUrl] = useState('');
    return (<Box p={5} gap={12}>
            <Text variant="h5">{libT('insertImage')}</Text>
            <Input label={libT('imageUrl')} value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" autoFocus/>
            <Box flexDir="row" gap={8}>
                <Button flex={1} variant="outline" onPress={() => onDone()}>{libT('cancel')}</Button>
                <Button flex={1} disabled={!/^(https?:|data:image\/)/i.test(url.trim())} onPress={() => onDone(url.trim())}>{libT('done')}</Button>
            </Box>
        </Box>);
};
const LinkForm = ({ initialUrl, askText, canRemove, onDone }) => {
    const [url, setUrl] = useState(initialUrl);
    const [linkText, setLinkText] = useState('');
    return (<Box p={5} gap={12}>
            <Text variant="h5">{libT('insertLink')}</Text>
            <Input label={libT('linkUrl')} value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" autoFocus/>
            {askText && <Input label={libT('linkText')} value={linkText} onChangeText={setLinkText}/>}
            <Box flexDir="row" gap={8}>
                {canRemove && <Button flex={1} variant="outline" colorScheme="danger" onPress={() => onDone('remove')}>{libT('removeLink')}</Button>}
                <Button flex={1} variant="outline" onPress={() => onDone()}>{libT('cancel')}</Button>
                <Button flex={1} disabled={!url.trim()} onPress={() => onDone({ url: url.trim(), text: linkText.trim() })}>{libT('done')}</Button>
            </Box>
        </Box>);
};
const FormRichTextEditor = forwardRef(({ formGroup, formControl, ...p }, ref) => {
    const control = useFormControl(formGroup, formControl);
    return (<RichTextEditorBase ref={ref} {...p} value={control.value ?? ''} error={control.error || p.error} disabled={control.disabled || p.disabled} isRequired={p.isRequired ?? !!control.validation?.required} onChange={(h, t) => { control.setValue(h); p.onChange?.(h, t); }}/>);
});
export const RichTextEditor = forwardRef((props, ref) => {
    const [p, theme] = useThemeProps('RichTextEditor', props);
    return p.formGroup && p.formControl
        ? <FormRichTextEditor ref={ref} {...p} formGroup={p.formGroup} formControl={p.formControl} theme={theme}/>
        : <RichTextEditorBase ref={ref} {...p} theme={theme}/>;
});
