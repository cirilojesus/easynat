import { calcSize } from "./helpers";
const STYLE_KEYS = new Set([
    "alignContent", "alignItems", "alignSelf", "aspectRatio", "backfaceVisibility", "backgroundColor",
    "borderBlockColor", "borderBlockEndColor", "borderBlockStartColor", "borderBottomColor",
    "borderBottomEndRadius", "borderBottomLeftRadius", "borderBottomRightRadius", "borderBottomStartRadius",
    "borderBottomWidth", "borderColor", "borderCurve", "borderEndColor", "borderEndEndRadius",
    "borderEndStartRadius", "borderEndWidth", "borderLeftColor", "borderLeftWidth", "borderRadius",
    "borderRightColor", "borderRightWidth", "borderStartColor", "borderStartEndRadius",
    "borderStartStartRadius", "borderStartWidth", "borderStyle", "borderTopColor", "borderTopEndRadius",
    "borderTopLeftRadius", "borderTopRightRadius", "borderTopStartRadius", "borderTopWidth", "borderWidth",
    "bottom", "boxShadow", "color", "columnGap", "cursor", "direction", "display", "elevation", "end",
    "filter", "flex", "flexBasis", "flexDirection", "flexGrow", "flexShrink", "flexWrap", "fontFamily",
    "fontSize", "fontStyle", "fontVariant", "fontWeight", "gap", "height", "includeFontPadding", "inset",
    "insetBlock", "insetBlockEnd", "insetBlockStart", "insetInline", "insetInlineEnd", "insetInlineStart",
    "isolation", "justifyContent", "left", "letterSpacing", "lineHeight", "margin", "marginBlock",
    "marginBlockEnd", "marginBlockStart", "marginBottom", "marginEnd", "marginHorizontal", "marginInline",
    "marginInlineEnd", "marginInlineStart", "marginLeft", "marginRight", "marginStart", "marginTop",
    "marginVertical", "maxHeight", "maxWidth", "minHeight", "minWidth", "mixBlendMode", "objectFit",
    "opacity", "outlineColor", "outlineOffset", "outlineStyle", "outlineWidth", "overflow", "overlayColor",
    "padding", "paddingBlock", "paddingBlockEnd", "paddingBlockStart", "paddingBottom", "paddingEnd",
    "paddingHorizontal", "paddingInline", "paddingInlineEnd", "paddingInlineStart", "paddingLeft",
    "paddingRight", "paddingStart", "paddingTop", "paddingVertical", "pointerEvents", "position",
    "resizeMode", "right", "rotation", "rowGap", "scaleX", "scaleY", "shadowColor", "shadowOffset",
    "shadowOpacity", "shadowRadius", "start", "textAlign", "textAlignVertical", "textDecorationColor",
    "textDecorationLine", "textDecorationStyle", "textShadowColor", "textShadowOffset", "textShadowRadius",
    "textTransform", "tintColor", "top", "transform", "transformMatrix", "transformOrigin", "translateX",
    "translateY", "userSelect", "verticalAlign", "width", "writingDirection", "zIndex",
]);
const SHORTHAND_KEYS = new Set([
    "p", "m", "px", "py", "pt", "pb", "pl", "pr", "mx", "my", "mt", "mb", "ml", "mr",
    "bg", "rounded", "roundedTop", "roundedBottom", "roundedLeft", "roundedRight", "roundedX", "roundedY",
    "borderXWidth", "borderYWidth", "borderXColor", "borderYColor",
    "shadow", "flexDir", "w", "h", "maxW", "maxH", "minW", "minH",
]);
const NATIVE_PROP_KEYS = new Set(["pointerEvents", "resizeMode"]);
export const withoutStyleProps = (props) => {
    const out = {};
    for (const key in props) {
        if ((STYLE_KEYS.has(key) || SHORTHAND_KEYS.has(key)) && !NATIVE_PROP_KEYS.has(key))
            continue;
        out[key] = props[key];
    }
    return out;
};
export const DEFAULT_PROPS = (props, theme) => {
    const { p, m, px, py, pt, pb, pl, pr, mx, my, mt, mb, ml, mr, bg, rounded, roundedTop, roundedBottom, roundedLeft, roundedRight, roundedX, roundedY, borderWidth, borderColor, borderTopWidth, borderBottomWidth, borderLeftWidth, borderRightWidth, borderTopColor, borderBottomColor, borderLeftColor, borderRightColor, borderXWidth, borderYWidth, borderXColor, borderYColor, shadow, flexDir, opacity, pointerEvents, w, h, maxW, maxH, minW, minH, gap, ...others } = props;
    return [
        p !== undefined && { padding: calcSize(p) },
        px !== undefined && { paddingHorizontal: calcSize(px) },
        py !== undefined && { paddingVertical: calcSize(py) },
        pt !== undefined && { paddingTop: calcSize(pt) },
        pb !== undefined && { paddingBottom: calcSize(pb) },
        pl !== undefined && { paddingLeft: calcSize(pl) },
        pr !== undefined && { paddingRight: calcSize(pr) },
        m !== undefined && { margin: calcSize(m) },
        mx !== undefined && { marginHorizontal: calcSize(mx) },
        my !== undefined && { marginVertical: calcSize(my) },
        mt !== undefined && { marginTop: calcSize(mt) },
        mb !== undefined && { marginBottom: calcSize(mb) },
        ml !== undefined && { marginLeft: calcSize(ml) },
        mr !== undefined && { marginRight: calcSize(mr) },
        bg && { backgroundColor: theme.colors?.[bg] || bg },
        rounded !== undefined && { borderRadius: calcSize(rounded) },
        roundedTop !== undefined && {
            borderTopLeftRadius: calcSize(roundedTop),
            borderTopRightRadius: calcSize(roundedTop),
        },
        roundedBottom !== undefined && {
            borderBottomLeftRadius: calcSize(roundedBottom),
            borderBottomRightRadius: calcSize(roundedBottom),
        },
        roundedLeft !== undefined && {
            borderTopLeftRadius: calcSize(roundedLeft),
            borderBottomLeftRadius: calcSize(roundedLeft),
        },
        roundedRight !== undefined && {
            borderTopRightRadius: calcSize(roundedRight),
            borderBottomRightRadius: calcSize(roundedRight),
        },
        roundedX !== undefined && {
            borderTopLeftRadius: calcSize(roundedX),
            borderBottomLeftRadius: calcSize(roundedX),
            borderTopRightRadius: calcSize(roundedX),
            borderBottomRightRadius: calcSize(roundedX),
        },
        roundedY !== undefined && {
            borderTopLeftRadius: calcSize(roundedY),
            borderTopRightRadius: calcSize(roundedY),
            borderBottomLeftRadius: calcSize(roundedY),
            borderBottomRightRadius: calcSize(roundedY),
        },
        borderWidth !== undefined && { borderWidth },
        borderColor && { borderColor: theme.colors?.[borderColor] || borderColor },
        borderTopWidth !== undefined && { borderTopWidth },
        borderBottomWidth !== undefined && { borderBottomWidth },
        borderLeftWidth !== undefined && { borderLeftWidth },
        borderRightWidth !== undefined && { borderRightWidth },
        borderTopColor && { borderTopColor: theme.colors?.[borderTopColor] || borderTopColor },
        borderBottomColor && { borderBottomColor: theme.colors?.[borderBottomColor] || borderBottomColor },
        borderLeftColor && { borderLeftColor: theme.colors?.[borderLeftColor] || borderLeftColor },
        borderRightColor && { borderRightColor: theme.colors?.[borderRightColor] || borderRightColor },
        borderXWidth !== undefined && { borderLeftWidth: borderXWidth, borderRightWidth: borderXWidth },
        borderYWidth !== undefined && { borderTopWidth: borderYWidth, borderBottomWidth: borderYWidth },
        borderXColor && {
            borderLeftColor: theme.colors?.[borderXColor] || borderXColor,
            borderRightColor: theme.colors?.[borderXColor] || borderXColor
        },
        borderYColor && {
            borderTopColor: theme.colors?.[borderYColor] || borderYColor,
            borderBottomColor: theme.colors?.[borderYColor] || borderYColor
        },
        w !== undefined && { width: calcSize(w) },
        h !== undefined && { height: calcSize(h) },
        maxW !== undefined && { maxWidth: calcSize(maxW) },
        maxH !== undefined && { maxHeight: calcSize(maxH) },
        minW !== undefined && { minWidth: calcSize(minW) },
        minH !== undefined && { minHeight: calcSize(minH) },
        shadow && theme.shadows[shadow],
        flexDir !== undefined && { flexDirection: flexDir },
        pointerEvents !== undefined && { pointerEvents },
        opacity !== undefined && { opacity },
        gap !== undefined && { gap: calcSize(gap) },
        Object.fromEntries(Object.entries(others).filter(([key]) => STYLE_KEYS.has(key))),
        others.color && { color: theme.colors?.[others.color] || others.color },
    ];
};
