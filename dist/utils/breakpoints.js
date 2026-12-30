"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pickBreakpoint = exports.getBreakpoint = exports.DEFAULT_BREAKPOINTS = exports.BREAKPOINT_KEYS = exports.BREAKPOINT_NAMES = void 0;
/** Los tamaños de pantalla, de menor a mayor */
exports.BREAKPOINT_NAMES = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];
exports.BREAKPOINT_KEYS = exports.BREAKPOINT_NAMES.map(n => `_${n}`);
/**
 * Anchos por defecto (px): cada tamaño vale desde su ancho hacia arriba. Un móvil en vertical es xs; una tableta, md o lg.
 * Se cambian en theme.light.breakpoints del ThemeProvider
 */
exports.DEFAULT_BREAKPOINTS = { xs: 0, sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1400 };
/**
 * El tamaño de pantalla que corresponde a un ancho
 * @example getBreakpoint(800); // 'md'
 */
const getBreakpoint = (width, breakpoints) => {
    const limits = Object.assign(Object.assign({}, exports.DEFAULT_BREAKPOINTS), breakpoints);
    return exports.BREAKPOINT_NAMES.reduce((current, name) => (width >= limits[name] ? name : current), 'xs');
};
exports.getBreakpoint = getBreakpoint;
/**
 * El valor de un objeto por tamaños: el del tamaño actual o, si no está, el del anterior más cercano
 * @example pickBreakpoint({ xs: 1, md: 2 }, 'lg'); // 2
 */
const pickBreakpoint = (values, current) => {
    for (let i = exports.BREAKPOINT_NAMES.indexOf(current); i >= 0; i--) {
        const value = values[exports.BREAKPOINT_NAMES[i]];
        if (value !== undefined)
            return value;
    }
    return undefined;
};
exports.pickBreakpoint = pickBreakpoint;
