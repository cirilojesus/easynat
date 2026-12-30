import fs from 'node:fs';
import path from 'node:path';
import { GUIDES } from '@/content';
import { components, tr, type Lang } from '@/i18n';
import { href } from '@/i18n/routes';
import { UI } from '@/i18n/ui';
import { allFunctions, allTypes, typesForPage } from './api';
import { slugify } from './slug';

/** Una entrada del buscador: t = título, k = tipo, u = URL (con ancla), p = dónde está, d = texto en el que también se busca */
export type SearchEntry = { t: string; k: SearchKind; u: string; p?: string; d?: string };
export type SearchKind = 'guide' | 'section' | 'component' | 'variant' | 'example' | 'prop' | 'function' | 'type';

const cut = (s = '', n = 220) => (s.length > n ? s.slice(0, n).trimEnd() + '…' : s);
// Las funciones que no están en la página de un componente sino en una guía
const GUIDE_FUNCTIONS: Record<string, string[]> = {
    '/docs/theme/': ['useThemeProps', 'mergeProps', 'useTheme', 'mergeTheme'],
    '/docs/i18n/': ['initTranslate', 'setLanguages', 't', 'useI18n', 'setLang', 'getLang', 'getDeviceLanguage'],
};
const SKIP_FUNCTIONS = new Set(['Icon', 'DatePicker', 'ListenerForm', 'touchHandlers', 'defaultTheme', 'theme', 'subscribe', 'renderChild', 'calcSize', 'libT']);

/** Los títulos (H2) de una guía y el primer párrafo de cada uno, leídos de su código */
const guideSections = (lang: Lang, slug: string) => {
    const file = path.join(process.cwd(), 'src', 'guides', lang, `${slug}.tsx`);
    if (!fs.existsSync(file)) return [];
    const src = fs.readFileSync(file, 'utf8');
    return [...src.matchAll(/<H2>([^<]+)<\/H2>([\s\S]*?)(?=<H2>|<\/article>)/g)].map(m => {
        const p = m[2].match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
        const text = p.replace(/\{[^}]*\}/g, ' ').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
        return { title: m[1].trim(), text };
    });
};

export function buildSearchIndex(lang: Lang): SearchEntry[] {
    const out: SearchEntry[] = [];
    const ui = UI[lang];
    const fnPage = new Map<string, string>();
    const typePage = new Map<string, string>();

    for (const slug of GUIDES) {
        const g = { title: ui.guides[slug], href: slug === 'intro' ? '/docs' : `/docs/${slug}` };
        const u = `${g.href}/`;
        out.push({ t: g.title, k: 'guide', u });
        for (const s of guideSections(lang, slug)) out.push({ t: s.title, k: 'section', u: `${u}#${slugify(s.title)}`, p: g.title, d: cut(s.text) });
    }
    for (const [u, names] of Object.entries(GUIDE_FUNCTIONS)) for (const n of names) fnPage.set(n, u);

    for (const c of components(lang)) {
        const u = `/docs/components/${c.slug}/`;
        out.push({ t: c.name, k: 'component', u, p: c.category, d: cut([c.summary, ...c.features].join(' · '), 400) });
        for (const v of c.variants ?? []) out.push({ t: v.name, k: 'variant', u: `${u}#variant-${slugify(v.name)}`, p: c.name, d: v.description });
        for (const e of c.examples) out.push({ t: e.title, k: 'example', u: `${u}#example-${slugify(e.title)}`, p: c.name, d: cut(`${e.description ?? ''} ${e.code.replace(/\s+/g, ' ')}`, 300) });
        for (const f of c.functions ?? []) if (!fnPage.has(f)) fnPage.set(f, u);
        const { own, extra } = typesForPage(c.types ?? []);
        for (const t of [...own, ...extra]) if (!typePage.has(t)) typePage.set(t, u);
        // Props: las de los tipos propios del componente
        // ComponentsTheme solo lista los componentes del tema (cada uno ya tiene su entrada)
        for (const tn of own.filter(n => n !== 'ComponentsTheme')) {
            const t = allTypes().find(x => x.name === tn);
            for (const m of t?.members ?? []) {
                out.push({ t: m.name, k: 'prop', u: `${u}#type-${tn}`, p: `${c.name} · ${tn}`, d: cut(`${tr(lang, m.doc)} ${m.type}`.trim()) });
            }
        }
    }

    for (const f of allFunctions()) {
        if (SKIP_FUNCTIONS.has(f.name)) continue;
        const page = fnPage.get(f.name) ?? '/docs/api/';
        const kind = /^use[A-Z]/.test(f.name) ? ui.hook : f.kind === 'class' ? ui.class : /^[A-Z][A-Z0-9_]+$/.test(f.name) ? ui.constant : ui.function;
        out.push({ t: f.name, k: 'function', u: `${page}#fn-${f.name}`, p: kind, d: cut(tr(lang, f.doc) || f.signatures[0] || '') });
    }
    for (const t of allTypes()) {
        out.push({ t: t.name, k: 'type', u: `${typePage.get(t.name) ?? '/docs/types/'}#type-${t.name}`, p: t.module, d: cut(tr(lang, t.doc) || t.alias || t.members.map(m => m.name).join(', ')) });
    }
    return out.map(e => ({ ...e, u: href(lang, e.u) }));
}
