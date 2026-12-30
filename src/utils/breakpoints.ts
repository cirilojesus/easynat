/** Los tamaños de pantalla, de menor a mayor */
export const BREAKPOINT_NAMES = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const;

export type Breakpoint = typeof BREAKPOINT_NAMES[number];
/** Las props por tamaño de pantalla: _xs, _sm, _md, _lg, _xl y _xxl */
export type BreakpointKey = `_${Breakpoint}`;
/** Ancho (px) desde el que empieza cada tamaño */
export type Breakpoints = Record<Breakpoint, number>;

/** Props por plataforma y por tamaño de pantalla: las tienen casi todos los componentes */
export interface PlatformProps<T> {
    _ios?: T;
    _android?: T;
    _web?: T;
    /** Props por tamaño de pantalla: se aplican desde ese ancho hacia arriba */
    _xs?: T;
    _sm?: T;
    _md?: T;
    _lg?: T;
    _xl?: T;
    _xxl?: T;
}

export const BREAKPOINT_KEYS = BREAKPOINT_NAMES.map(n => `_${n}`) as BreakpointKey[];

/**
 * Anchos por defecto (px): cada tamaño vale desde su ancho hacia arriba. Un móvil en vertical es xs; una tableta, md o lg.
 * Se cambian en theme.light.breakpoints del ThemeProvider
 */
export const DEFAULT_BREAKPOINTS: Breakpoints = { xs: 0, sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1400 };

/**
 * El tamaño de pantalla que corresponde a un ancho
 * @example getBreakpoint(800); // 'md'
 */
export const getBreakpoint = (width: number, breakpoints?: Partial<Breakpoints>): Breakpoint => {
    const limits = { ...DEFAULT_BREAKPOINTS, ...breakpoints };
    return BREAKPOINT_NAMES.reduce<Breakpoint>((current, name) => (width >= limits[name] ? name : current), 'xs');
};

/**
 * El valor de un objeto por tamaños: el del tamaño actual o, si no está, el del anterior más cercano
 * @example pickBreakpoint({ xs: 1, md: 2 }, 'lg'); // 2
 */
export const pickBreakpoint = <T,>(values: Partial<Record<Breakpoint, T>>, current: Breakpoint): T | undefined => {
    for (let i = BREAKPOINT_NAMES.indexOf(current); i >= 0; i--) {
        const value = values[BREAKPOINT_NAMES[i]];
        if (value !== undefined) return value;
    }
    return undefined;
};
