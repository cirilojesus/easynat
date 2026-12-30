import { BASE, BUTTONS } from './base';
import { FORMS } from './forms';
import { FEEDBACK, LAYOUT, OVERLAYS } from './overlays';
import { CONTENT, DATA, MEDIA } from './data';
import { CATEGORIES, type ComponentDoc } from './types';

export const COMPONENTS: ComponentDoc[] = [...BASE, ...BUTTONS, ...FORMS, ...FEEDBACK, ...OVERLAYS, ...LAYOUT, ...DATA, ...CONTENT, ...MEDIA];

export { CATEGORIES };
export type { ComponentDoc };

/** Las guías (páginas que no son de un componente), en orden. Sus títulos están en src/i18n/ui.ts y su texto en src/guides */
export const GUIDES = ['intro', 'installation', 'style-props', 'theme', 'i18n', 'api', 'types'] as const;
