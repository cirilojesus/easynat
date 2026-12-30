import React, { useEffect, useMemo, useRef, useState } from "react";
import { Image as RNImage, Linking, Platform, Pressable, ScrollView as RNScrollView, StyleSheet, View } from "react-native";
import { FadeOut } from "./utils/shared";
import { Button } from "./Button";
import { Collapse } from "./Collapse";
import { libT } from "./utils/translate";
import { ScrollView } from "./ScrollView";
import { Text } from "./Text";
import { Box } from "./Box";
import { mergeProps, useThemeProps } from "./utils/useThemeProps";
const NAMED_ENTITIES = {
    nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
    copy: '©', reg: '®', trade: '™', hellip: '…', mdash: '—', ndash: '–', bull: '•', middot: '·',
    laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', sbquo: '‚', bdquo: '„',
    euro: '€', pound: '£', yen: '¥', cent: '¢', deg: '°', plusmn: '±', times: '×', divide: '÷',
    iexcl: '¡', iquest: '¿', sect: '§', para: '¶', ordf: 'ª', ordm: 'º', frac12: '½', frac14: '¼', frac34: '¾',
    aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', yacute: 'ý',
    Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Yacute: 'Ý',
    agrave: 'à', egrave: 'è', igrave: 'ì', ograve: 'ò', ugrave: 'ù', Agrave: 'À', Egrave: 'È', Igrave: 'Ì', Ograve: 'Ò', Ugrave: 'Ù',
    acirc: 'â', ecirc: 'ê', icirc: 'î', ocirc: 'ô', ucirc: 'û', Acirc: 'Â', Ecirc: 'Ê', Icirc: 'Î', Ocirc: 'Ô', Ucirc: 'Û',
    auml: 'ä', euml: 'ë', iuml: 'ï', ouml: 'ö', uuml: 'ü', yuml: 'ÿ', Auml: 'Ä', Euml: 'Ë', Iuml: 'Ï', Ouml: 'Ö', Uuml: 'Ü',
    atilde: 'ã', otilde: 'õ', Atilde: 'Ã', Otilde: 'Õ', ntilde: 'ñ', Ntilde: 'Ñ', ccedil: 'ç', Ccedil: 'Ç',
    aring: 'å', Aring: 'Å', aelig: 'æ', AElig: 'Æ', oslash: 'ø', Oslash: 'Ø', szlig: 'ß',
};
export const decodeHtmlEntities = (text) => text.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (match, code) => {
    if (code[0] === '#') {
        const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
    }
    return NAMED_ENTITIES[code] ?? NAMED_ENTITIES[code.toLowerCase()] ?? match;
});
const VOID_TAGS = new Set(['br', 'img', 'input', 'hr', 'meta', 'link', 'source', 'track', 'wbr', 'area', 'base', 'col', 'embed', 'param']);
const INLINE_TAGS = new Set(['a', 'abbr', 'b', 'bdi', 'bdo', 'big', 'br', 'cite', 'code', 'data', 'del', 'dfn', 'em', 'font', 'i', 'img', 'input', 'ins', 'kbd', 'label', 'mark', 'q', 's', 'samp', 'small', 'span', 'strike', 'strong', 'sub', 'sup', 'time', 'tt', 'u', 'var']);
const AUTO_CLOSE = new Set(['li', 'p', 'tr', 'td', 'th', 'option']);
const ATTR_REGEX = /([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const parseAttributes = (str) => {
    const attrs = {};
    for (const [, name, dq, sq, uq] of str.matchAll(ATTR_REGEX)) {
        const value = dq ?? sq ?? uq;
        attrs[name.toLowerCase()] = value === undefined ? true : decodeHtmlEntities(value);
    }
    return attrs;
};
const stripIgnored = (html) => html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|head)\b[\s\S]*?<\/\1\s*>/gi, '');
export const parseHTML = (html) => {
    const root = { type: 'element', name: 'root', attrs: {}, children: [] };
    const stack = [root];
    const top = () => stack[stack.length - 1];
    for (const [match, closing, rawName, rawAttrs, text] of stripIgnored(String(html ?? '')).matchAll(/<(\/)?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>|([^<]+|<)/g)) {
        if (text !== undefined) {
            top().children.push({ type: 'text', text });
            continue;
        }
        const name = rawName.toLowerCase();
        if (closing) {
            const i = stack.map(n => n.name).lastIndexOf(name);
            if (i > 0)
                stack.length = i;
            continue;
        }
        if (AUTO_CLOSE.has(name) && top().name === name)
            stack.pop();
        const node = { type: 'element', name, attrs: parseAttributes(rawAttrs), children: [] };
        top().children.push(node);
        if (!VOID_TAGS.has(name) && !match.endsWith('/>'))
            stack.push(node);
    }
    return root.children;
};
const BASE_FONT_SIZE = 14;
const FONT_SIZE_KEYWORDS = { 'xx-small': 9, 'x-small': 10, small: 12, medium: 14, large: 18, 'x-large': 24, 'xx-large': 32 };
const FONT_TAG_SIZES = { 1: 10, 2: 12, 3: 14, 4: 18, 5: 24, 6: 32, 7: 48 };
const cssLength = (value, base = BASE_FONT_SIZE) => {
    const v = value.trim().toLowerCase();
    if (v in FONT_SIZE_KEYWORDS)
        return FONT_SIZE_KEYWORDS[v];
    const m = /^(-?[\d.]+)(px|pt|em|rem|%)?$/.exec(v);
    if (!m)
        return undefined;
    const n = parseFloat(m[1]);
    switch (m[2]) {
        case 'pt': return n * 4 / 3;
        case 'em':
        case 'rem': return n * base;
        case '%': return base * n / 100;
        default: return n;
    }
};
const parseStyle = (css, ctx) => {
    const text = {};
    const box = {};
    if (typeof css !== 'string')
        return { text, box };
    const base = baseSize(ctx);
    for (const rule of css.split(';')) {
        const i = rule.indexOf(':');
        if (i < 0)
            continue;
        const prop = rule.slice(0, i).trim().toLowerCase();
        const value = rule.slice(i + 1).trim().replace(/\s*!important$/i, '');
        if (!value || ctx.ignored.has(prop))
            continue;
        switch (prop) {
            case 'color':
                text.color = value;
                break;
            case 'background-color':
            case 'background':
                text.bg = value;
                box.bg = value;
                break;
            case 'font-size': {
                const n = cssLength(value, base);
                if (n)
                    text.fontSize = n;
                break;
            }
            case 'font-weight':
                text.fontWeight = value === 'bold' || value === 'bolder' ? '700' : value === 'normal' || value === 'lighter' ? '400' : value;
                break;
            case 'font-style':
                text.fontStyle = value === 'italic' || value === 'oblique' ? 'italic' : 'normal';
                break;
            case 'text-decoration':
            case 'text-decoration-line':
                text.textDecorationLine = /underline/.test(value) && /line-through/.test(value) ? 'underline line-through'
                    : /underline/.test(value) ? 'underline' : /line-through/.test(value) ? 'line-through' : 'none';
                break;
            case 'text-align':
                if (['left', 'right', 'center', 'justify'].includes(value))
                    text.textAlign = value;
                break;
            case 'letter-spacing': {
                const n = value === 'normal' ? 0 : cssLength(value, base);
                if (n != null)
                    text.letterSpacing = n;
                break;
            }
            case 'line-height': {
                const n = /^[\d.]+$/.test(value) ? parseFloat(value) * (text.fontSize ?? base) : cssLength(value, base);
                if (n)
                    text.lineHeight = n;
                break;
            }
            default: {
                const m = /^(margin|padding)(?:-(top|right|bottom|left))?$/.exec(prop);
                const n = m && cssLength(value.split(/\s+/)[0], base);
                if (m && n != null)
                    box[`${m[1]}${m[2] ? m[2][0].toUpperCase() + m[2].slice(1) : ''}`] = n;
            }
        }
    }
    return { text, box };
};
const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });
const HEADINGS = { h1: 26, h2: 22, h3: 20, h4: 18, h5: 16, h6: 14 };
const INLINE_DEFAULTS = {
    b: { fontWeight: '700' }, strong: { fontWeight: '700' },
    i: { fontStyle: 'italic' }, em: { fontStyle: 'italic' }, cite: { fontStyle: 'italic' }, dfn: { fontStyle: 'italic' }, var: { fontStyle: 'italic' },
    a: { color: 'primary.100' },
    code: { fontFamily: MONO, bg: 'light.50' }, kbd: { fontFamily: MONO, bg: 'light.50' }, samp: { fontFamily: MONO }, tt: { fontFamily: MONO },
    mark: { bg: '#fff3a3' },
    small: { fontSize: 12 }, sub: { fontSize: 10 }, sup: { fontSize: 10 }, big: { fontSize: 18 },
};
const isElement = (n) => n.type === 'element';
const isImg = (n) => isElement(n) && n.name === 'img';
const isInline = (n) => n.type === 'text' || INLINE_TAGS.has(n.name);
const decoLine = (d) => (d.underline && d.strike ? 'underline line-through' : d.underline ? 'underline' : d.strike ? 'line-through' : undefined);
const tagStyle = (ctx, name) => ctx.opts.tagsStyles?.[name];
const baseSize = (ctx) => (typeof ctx.opts._text?.fontSize === 'number' ? ctx.opts._text.fontSize : BASE_FONT_SIZE);
const customStyle = (ctx, node) => {
    const cls = node.attrs.class;
    const byClass = typeof cls === 'string' && ctx.opts.classesStyles ? cls.split(/\s+/).map(c => ctx.opts.classesStyles[c]) : [];
    return byClass.length ? mergeProps(tagStyle(ctx, node.name), ...byClass) : tagStyle(ctx, node.name);
};
const openLink = (ctx, href) => (ctx.opts.onLinkPress ? ctx.opts.onLinkPress(href) : Linking.openURL(href).catch(() => { }));
export const resolveUrl = (url, base) => {
    if (!base || !url || url.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(url))
        return url;
    if (url.startsWith('//'))
        return (/^([a-z][a-z0-9+.-]*:)/i.exec(base)?.[1] ?? 'https:') + url;
    const m = /^([a-z][a-z0-9+.-]*:\/\/[^/?#]+)([^?#]*)/i.exec(base);
    if (!m)
        return url;
    if (url.startsWith('/'))
        return m[1] + url;
    const parts = [];
    for (const p of ((m[2] || '/').replace(/[^/]*$/, '') + url).split('/')) {
        if (p === '..') {
            if (parts.length > 1)
                parts.pop();
        }
        else if (p !== '.')
            parts.push(p);
    }
    return m[1] + parts.join('/');
};
const urlAttrs = (node, ctx) => {
    const { href, src } = node.attrs;
    if (!ctx.opts.baseUrl || (typeof href !== 'string' && typeof src !== 'string'))
        return node.attrs;
    return {
        ...node.attrs,
        ...(typeof href === 'string' && { href: resolveUrl(href, ctx.opts.baseUrl) }),
        ...(typeof src === 'string' && { src: resolveUrl(src, ctx.opts.baseUrl) }),
    };
};
const customRender = (node, ctx, key, inline, children) => {
    const renderer = ctx.opts.renderers?.[node.name];
    if (!renderer)
        return undefined;
    const out = renderer({ node, attrs: urlAttrs(node, ctx), children: children(), inline });
    return out === undefined ? undefined : <React.Fragment key={key}>{out}</React.Fragment>;
};
const nodesText = (nodes) => nodes.map(n => (n.type === 'text' ? decodeHtmlEntities(n.text) : n.name === 'br' ? ' ' : nodesText(n.children))).join('').replace(/\s+/g, ' ').trim();
const HtmlImage = ({ src, width, height, box, image, onPress }) => {
    const [ratio, setRatio] = useState(width && height ? width / height : null);
    useEffect(() => {
        if (ratio || !src)
            return;
        let alive = true;
        RNImage.getSize(src, (w, h) => { if (alive && h > 0)
            setRatio(w / h); }, () => { if (alive)
            setRatio(16 / 9); });
        return () => { alive = false; };
    }, [src]);
    const img = (<Box overflow="hidden" {...image} style={{ width: width ?? '100%', maxWidth: '100%', aspectRatio: ratio ?? 16 / 9 }}>
            <RNImage source={{ uri: src }} resizeMode="cover" style={{ width: '100%', height: '100%' }}/>
        </Box>);
    return (<Box my={1} alignItems="flex-start" {...box}>
            {onPress ? <Pressable onPress={onPress} accessibilityRole="imagebutton" style={{ width: width ?? '100%', maxWidth: '100%' }}>{img}</Pressable> : img}
        </Box>);
};
const renderCheck = (node, key) => {
    if (node.attrs.type !== 'checkbox' && node.attrs.type !== 'radio')
        return null;
    const checked = node.attrs.checked != null && node.attrs.checked !== 'false';
    return (<Box key={key} w={16} h={16} mr={4} style={{ transform: [{ translateY: 3 }] }} borderWidth={1} borderColor={checked ? 'primary.100' : 'gray.50'} bg={checked ? 'primary.100' : undefined} rounded={node.attrs.type === 'radio' ? 40 : 1} alignItems="center" justifyContent="center" _text={{ color: 'white', fontSize: 11, fontWeight: '700', lineHeight: 14 }}>
            {checked ? '✓' : ''}
        </Box>);
};
function renderInline(node, ctx, key) {
    if (node.type === 'text')
        return node.text;
    const name = node.name;
    if (name === 'br')
        return '\n';
    if (name === 'img')
        return null;
    if (name === 'input')
        return renderCheck(node, key);
    const own = customRender(node, ctx, key, true, () => node.children.map((c, i) => renderInline(c, ctx, `${key}.${i}`)));
    if (own !== undefined)
        return own;
    const style = parseStyle(node.attrs.style, ctx);
    const line = style.text.textDecorationLine;
    const deco = {
        underline: ctx.deco.underline || ((name === 'u' || name === 'ins' || name === 'a') && line !== 'none') || !!line?.includes('underline'),
        strike: ctx.deco.strike || ['s', 'strike', 'del'].includes(name) || !!line?.includes('line-through'),
    };
    const fontProps = name === 'font' ? {
        ...(typeof node.attrs.color === 'string' && !ctx.ignored.has('color') && { color: node.attrs.color }),
        ...(node.attrs.size != null && { fontSize: FONT_TAG_SIZES[String(node.attrs.size)] ?? BASE_FONT_SIZE }),
        ...(typeof node.attrs.face === 'string' && { fontFamily: node.attrs.face.split(',')[0].trim().replace(/['"]/g, '') }),
    } : {};
    const props = mergeProps(INLINE_DEFAULTS[name], fontProps, style.text, customStyle(ctx, node), { textDecorationLine: decoLine(deco) });
    const inner = { ...ctx, deco };
    const href = name === 'a' && typeof node.attrs.href === 'string' ? resolveUrl(node.attrs.href, ctx.opts.baseUrl) : undefined;
    if (name === 'sub' || name === 'sup') {
        const base = mergeProps(ctx.opts._text, ctx.text);
        const size = typeof base.fontSize === 'number' ? base.fontSize : baseSize(ctx);
        return (<View key={key} style={{ transform: [{ translateY: name === 'sup' ? -size * 0.38 : size * 0.22 }] }}>
                <Text {...base} {...props} lineHeight={undefined} fontSize={customStyle(ctx, node)?.fontSize ?? Math.round(size * 0.72)}>{node.children.map((c, i) => renderInline(c, inner, `${key}.${i}`))}</Text>
            </View>);
    }
    return (<Text key={key} {...props} {...(href && { accessibilityRole: 'link', onPress: () => openLink(ctx, href) })}>
            {name === 'q' && '“'}
            {node.children.map((c, i) => renderInline(c, inner, `${key}.${i}`))}
            {name === 'q' && '”'}
        </Text>);
}
const normalizeRun = (run, pre) => {
    const decode = (n) => n.type === 'text'
        ? { type: 'text', text: decodeHtmlEntities(pre ? n.text : n.text.replace(/[ \t\r\n\f]+/g, ' ')) }
        : { ...n, children: n.children.map(decode) };
    const out = run.map(decode);
    if (pre)
        return out;
    const trimEdge = (nodes, end) => {
        const n = nodes[end ? nodes.length - 1 : 0];
        if (!n)
            return;
        if (n.type === 'text')
            nodes[end ? nodes.length - 1 : 0] = { type: 'text', text: end ? n.text.replace(/ +$/, '') : n.text.replace(/^ +/, '') };
        else if (n.name !== 'br')
            trimEdge(n.children, end);
    };
    trimEdge(out, false);
    trimEdge(out, true);
    out.forEach((n, i) => {
        if (!isElement(n) || n.name !== 'br')
            return;
        if (out[i - 1])
            trimEdge([out[i - 1]], true);
        if (out[i + 1])
            trimEdge([out[i + 1]], false);
    });
    return out;
};
const hasContent = (nodes) => nodes.some(n => (n.type === 'text' ? n.text.trim() !== '' : n.name === 'br' || n.name === 'input' || hasContent(n.children)));
const splitImages = (n) => {
    if (!isElement(n))
        return { inline: n, images: [] };
    const images = [];
    const children = n.children.flatMap(c => {
        if (isImg(c)) {
            images.push(c);
            return [];
        }
        const r = splitImages(c);
        images.push(...r.images);
        return [r.inline];
    });
    return { inline: { ...n, children }, images };
};
function renderBlocks(nodes, ctx, key) {
    const out = [];
    let run = [];
    const flush = () => {
        if (run.length && (ctx.pre || hasContent(run))) {
            const k = `${key}.t${out.length}`;
            out.push(<Text key={k} selectable={ctx.opts.selectable} {...mergeProps(ctx.opts._text, ctx.text, { textDecorationLine: decoLine(ctx.deco) })}>
                    {normalizeRun(run, ctx.pre).map((n, i) => renderInline(n, ctx, `${k}.${i}`))}
                </Text>);
        }
        run = [];
    };
    nodes.forEach((n, i) => {
        if (isImg(n)) {
            flush();
            out.push(renderBlock(n, ctx, `${key}.${i}`));
        }
        else if (isInline(n)) {
            const { inline, images } = splitImages(n);
            run.push(inline);
            if (images.length) {
                flush();
                images.forEach((img, j) => out.push(renderBlock(img, ctx, `${key}.${i}.img${j}`)));
            }
        }
        else {
            flush();
            out.push(renderBlock(n, ctx, `${key}.${i}`));
        }
    });
    flush();
    return out;
}
function renderBlock(node, ctx, key) {
    const name = node.name;
    const style = parseStyle(node.attrs.style, ctx);
    const custom = customStyle(ctx, node);
    const align = typeof node.attrs.align === 'string' ? { textAlign: node.attrs.align } : {};
    const withText = (extra) => ({ ...ctx, text: mergeProps(ctx.text, extra, align, { ...style.text, bg: undefined }, custom) });
    const children = (c = withText()) => renderBlocks(node.children, c, key);
    const box = { ...style.box, ...custom };
    const own = customRender(node, ctx, key, false, () => children());
    if (own !== undefined)
        return own;
    switch (name) {
        case 'h1':
        case 'h2':
        case 'h3':
        case 'h4':
        case 'h5':
        case 'h6':
            return <Box key={key} mt={2} mb={1} {...box}>{children(withText({ fontSize: HEADINGS[name], fontWeight: '700' }))}</Box>;
        case 'p':
            return <Box key={key} mb={2} {...box}>{children()}</Box>;
        case 'blockquote':
            return (<Box key={key} borderLeftWidth={3} borderColor="light.200" pl={3} my={2} {...box}>
                    {children(withText({ color: 'gray', fontStyle: 'italic' }))}
                </Box>);
        case 'pre':
            return (<Box key={key} bg="light.50" p={3} rounded={1} my={2} {...box}>
                    {renderBlocks(node.children, { ...withText({ fontFamily: MONO, fontSize: 13 }), pre: true }, key)}
                </Box>);
        case 'hr':
            return <Box key={key} style={{ height: StyleSheet.hairlineWidth }} bg="light.200" my={3} {...box}/>;
        case 'ul':
        case 'ol': {
            const start = Number(node.attrs.start) || 1;
            let n = 0;
            const inner = { ...withText(), depth: ctx.depth + 1 };
            return (<Box key={key} pl={ctx.depth ? 3 : 0} mb={ctx.depth ? 0 : 2} {...box}>
                    {node.children.map((li, i) => {
                    if (!isElement(li) || li.name !== 'li')
                        return hasContent([li]) ? renderBlocks([li], inner, `${key}.${i}`) : null;
                    const marker = name === 'ol' ? `${start + n++}.` : ctx.depth % 2 ? '◦' : '•';
                    const isTask = name === 'ul' && typeof node.attrs.class === 'string' && /(^|\s)checklist(\s|$)/.test(node.attrs.class);
                    const done = li.attrs['data-checked'] === 'true';
                    const liStyle = parseStyle(li.attrs.style, ctx);
                    const liText = mergeProps(inner.text, { ...liStyle.text, bg: undefined });
                    return (<Box key={`${key}.${i}`} flexDir="row" mb={1} {...liStyle.box} {...customStyle(ctx, li)}>
                                {isTask
                            ? <Box w={22} mr={6} pt={0.5} alignItems="flex-end">{renderCheck({ type: 'element', name: 'input', attrs: { type: 'checkbox', ...(done && { checked: true }) }, children: [] }, `${key}.${i}.c`)}</Box>
                            : <Text w={22} textAlign="right" mr={6} {...mergeProps(ctx.opts._text, liText, ctx.opts._bullet)}>{marker}</Text>}
                                
                                <Box flex={1}>{renderBlocks(li.children, { ...inner, text: liText }, `${key}.${i}`)}</Box>
                            </Box>);
                })}
                </Box>);
        }
        case 'img': {
            const src = typeof node.attrs.src === 'string' ? resolveUrl(node.attrs.src, ctx.opts.baseUrl) : '';
            if (!src)
                return null;
            const num = (v) => (typeof v === 'string' && /^\d+(px)?$/.test(v) ? parseInt(v, 10) : undefined);
            const onImagePress = ctx.opts.onImagePress;
            return (<HtmlImage key={key} src={src} width={num(node.attrs.width)} height={num(node.attrs.height)} box={box} image={ctx.opts._image} onPress={onImagePress && (() => onImagePress(src, { index: Math.max(0, ctx.images.indexOf(src)), images: ctx.images }))}/>);
        }
        case 'details': {
            const summary = node.children.find(c => isElement(c) && c.name === 'summary');
            const rest = node.children.filter(c => c !== summary);
            return (<Collapse key={key} my={1} {...box} defaultOpen={node.attrs.open != null && node.attrs.open !== 'false'} trigger={props => (<Button {...props} variant="ghost" justifyContent="space-between" px={0} {...tagStyle(ctx, 'summary')}>
                            {summary ? nodesText(summary.children) || '…' : '…'}
                        </Button>)}>
                    {renderBlocks(rest, withText(), key)}
                </Collapse>);
        }
        case 'table': {
            const table = <Box borderWidth={1} borderColor="light.200" {...(ctx.opts.tableScroll === false && { my: 2 })} {...box}>{children()}</Box>;
            if (ctx.opts.tableScroll === false)
                return <React.Fragment key={key}>{table}</React.Fragment>;
            return (<RNScrollView key={key} horizontal showsHorizontalScrollIndicator nestedScrollEnabled style={{ marginVertical: 8 }} contentContainerStyle={{ minWidth: '100%' }}>
                    <View style={{ flex: 1 }}>{table}</View>
                </RNScrollView>);
        }
        case 'tr':
            return <Box key={key} flexDir="row" borderBottomWidth={StyleSheet.hairlineWidth} borderColor="light.200" {...box}>{children()}</Box>;
        case 'td':
        case 'th': {
            const span = Number(node.attrs.colspan) || 1;
            return (<Box key={key} flex={span} p={1.5} {...(ctx.opts.tableScroll !== false && { minW: (ctx.opts.tableColumnWidth ?? 100) * span })} {...box}>
                    {children(withText(name === 'th' ? { fontWeight: '700' } : undefined))}
                </Box>);
        }
        default:
            return <Box key={key} {...box}>{children()}</Box>;
    }
}
export function renderHTML(html, options = {}) {
    return renderTree(parseHTML(html), options);
}
const isVisible = (nodes, renderers) => nodes.some(n => (n.type === 'text'
    ? decodeHtmlEntities(n.text).trim() !== ''
    : ['img', 'input', 'hr'].includes(n.name) || !!renderers?.[n.name] || isVisible(n.children, renderers)));
function renderTree(tree, options) {
    const images = [];
    const walk = (nodes) => nodes.forEach(n => {
        if (!isElement(n))
            return;
        if (n.name === 'img' && typeof n.attrs.src === 'string' && n.attrs.src)
            images.push(resolveUrl(n.attrs.src, options.baseUrl));
        walk(n.children);
    });
    walk(tree);
    const ctx = {
        opts: options, ignored: new Set((options.ignoredStyles ?? []).map(s => s.toLowerCase())), images,
        text: {}, deco: { underline: false, strike: false }, pre: false, depth: 0,
    };
    return renderBlocks(tree, ctx, 'h');
}
export const htmlToText = (html, { lineBreaks = false } = {}) => {
    if (!html)
        return '';
    const text = decodeHtmlEntities(stripIgnored(String(html))
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<li\b[^>]*>/gi, lineBreaks ? '\n• ' : ' ')
        .replace(/<\/(p|div|li|tr|td|th|h[1-6]|blockquote|pre|ul|ol|table|section|article|header|footer)\s*>/gi, '\n')
        .replace(/<[^>]*>/g, ''))
        .replace(/ /g, ' ');
    if (!lineBreaks)
        return text.replace(/\s+/g, ' ').trim();
    return text.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n');
};
const Collapsible = ({ height, fadeColor, readMore, readLess, _readMore, children }) => {
    const [expanded, setExpanded] = useState(false);
    const [full, setFull] = useState(0);
    const long = full > height + 24;
    return (<>
            <View style={{ maxHeight: long && !expanded ? height : undefined, overflow: 'hidden' }}>
                <View onLayout={e => { const h = Math.round(e.nativeEvent.layout.height); setFull(f => (f === h ? f : h)); }}>{children}</View>
                {long && !expanded && fadeColor ? <FadeOut id="readMoreFade" color={fadeColor}/> : null}
            </View>
            {long && (<Pressable onPress={() => setExpanded(v => !v)} accessibilityRole="button" hitSlop={8} style={{ paddingVertical: 6 }}>
                    <Text color="primary.100" fontWeight="600" {..._readMore}>{expanded ? readLess : readMore}</Text>
                </Pressable>)}
        </>);
};
export const RenderHTML = (rawProps) => {
    const [{ html, scroll = true, _text, tagsStyles, classesStyles, renderers, baseUrl, ignoredStyles, onLinkPress, onImagePress, selectable, _image, _bullet, tableScroll, tableColumnWidth, emptyText, collapsedHeight, fadeColor, readMoreText, readLessText, _readMore, variant: _variant, ...props }] = useThemeProps('RenderHTML', rawProps, {
        defaults: { _android: { removeClippedSubviews: true }, bounces: false, overScrollMode: "never" },
    });
    const linkRef = useRef(onLinkPress);
    linkRef.current = onLinkPress;
    const imageRef = useRef(onImagePress);
    imageRef.current = onImagePress;
    const stylesKey = JSON.stringify([_text, tagsStyles, classesStyles, selectable, baseUrl, ignoredStyles, _image, _bullet, tableScroll, tableColumnWidth]);
    const hasImagePress = !!onImagePress;
    const { content, empty } = useMemo(() => {
        const tree = parseHTML(html);
        if (!isVisible(tree, renderers))
            return { content: [], empty: true };
        return {
            empty: false, content: renderTree(tree, {
                _text, tagsStyles, classesStyles, renderers, baseUrl, ignoredStyles, selectable, _image, _bullet, tableScroll, tableColumnWidth,
                onLinkPress: href => (linkRef.current ? linkRef.current(href) : Linking.openURL(href).catch(() => { })),
                onImagePress: hasImagePress ? (src, info) => imageRef.current?.(src, info) : undefined,
            }),
        };
    }, [html, stylesKey, renderers, hasImagePress]);
    const body = empty
        ? (emptyText ? <Text color="silver.100" {..._text}>{emptyText}</Text> : null)
        : collapsedHeight
            ? <Collapsible height={collapsedHeight} fadeColor={fadeColor} _readMore={_readMore} readMore={readMoreText ?? libT('readMore')} readLess={readLessText ?? libT('readLess')}>{content}</Collapsible>
            : content;
    if (!scroll) {
        const { _contentContainerStyle, bounces: _b, overScrollMode: _o, removeClippedSubviews: _r, _android, ...boxProps } = props;
        return <Box {...boxProps} {..._contentContainerStyle}>{body}</Box>;
    }
    return <ScrollView {...props}>{body}</ScrollView>;
};
