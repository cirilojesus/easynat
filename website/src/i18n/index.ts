// Los idiomas de la web: inglés en / y español en /es, con las mismas rutas en los dos.
// La documentación se escribe en español (src/content y los comentarios de la librería) y el inglés sale de
// src/i18n/en/*.json. Lo que no esté traducido se ve en español (npm run i18n dice qué falta).
import content from './en/content.json';
import api from './en/api.json';
import { CATEGORIES, COMPONENTS, type ComponentDoc } from '@/content';
import type { Category } from '@/content/types';

export type Lang = 'en' | 'es';

const EN: Record<string, string> = { ...(content as Record<string, string>), ...(api as Record<string, string>) };

/** Un texto escrito en español, en el idioma de la página */
export const tr = (lang: Lang, text: string) => (lang === 'en' ? EN[text] ?? text : text);

const english = (c: ComponentDoc): ComponentDoc => {
    const t = (s: string) => tr('en', s);
    return {
        ...c,
        name: t(c.name), category: t(c.category) as Category, summary: t(c.summary), description: t(c.description),
        features: c.features.map(t),
        examples: c.examples.map(e => ({ title: t(e.title), description: e.description && t(e.description), code: t(e.code) })),
        variants: c.variants?.map(v => ({ name: t(v.name), description: t(v.description) })),
        notes: c.notes?.map(t),
    };
};
const ALL: Record<Lang, ComponentDoc[]> = { es: COMPONENTS, en: COMPONENTS.map(english) };

export const components = (lang: Lang) => ALL[lang];
export const byCategory = (lang: Lang) => CATEGORIES.map(c => ({
    title: tr(lang, c.id), description: tr(lang, c.description),
    items: ALL[lang].filter((_, i) => COMPONENTS[i].category === c.id),
}));
