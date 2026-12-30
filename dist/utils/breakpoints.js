export const BREAKPOINT_NAMES = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];
export const BREAKPOINT_KEYS = BREAKPOINT_NAMES.map(n => `_${n}`);
export const DEFAULT_BREAKPOINTS = { xs: 0, sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1400 };
export const getBreakpoint = (width, breakpoints) => {
    const limits = { ...DEFAULT_BREAKPOINTS, ...breakpoints };
    return BREAKPOINT_NAMES.reduce((current, name) => (width >= limits[name] ? name : current), 'xs');
};
export const pickBreakpoint = (values, current) => {
    for (let i = BREAKPOINT_NAMES.indexOf(current); i >= 0; i--) {
        const value = values[BREAKPOINT_NAMES[i]];
        if (value !== undefined)
            return value;
    }
    return undefined;
};
