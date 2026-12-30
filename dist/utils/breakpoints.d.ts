/** Los tamaños de pantalla, de menor a mayor */
export declare const BREAKPOINT_NAMES: readonly ["xs", "sm", "md", "lg", "xl", "xxl"];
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
export declare const BREAKPOINT_KEYS: BreakpointKey[];
/**
 * Anchos por defecto (px): cada tamaño vale desde su ancho hacia arriba. Un móvil en vertical es xs; una tableta, md o lg.
 * Se cambian en theme.light.breakpoints del ThemeProvider
 */
export declare const DEFAULT_BREAKPOINTS: Breakpoints;
/**
 * El tamaño de pantalla que corresponde a un ancho
 * @example getBreakpoint(800); // 'md'
 */
export declare const getBreakpoint: (width: number, breakpoints?: Partial<Breakpoints>) => Breakpoint;
/**
 * El valor de un objeto por tamaños: el del tamaño actual o, si no está, el del anterior más cercano
 * @example pickBreakpoint({ xs: 1, md: 2 }, 'lg'); // 2
 */
export declare const pickBreakpoint: <T>(values: Partial<Record<Breakpoint, T>>, current: Breakpoint) => T | undefined;
