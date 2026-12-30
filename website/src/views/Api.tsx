import type { Metadata } from 'next';
import { FunctionDoc } from '@/components/FunctionDoc';
import { tr, type Lang } from '@/i18n';
import { alternates } from '@/i18n/routes';
import { UI } from '@/i18n/ui';
import { allFunctions, FUNCTION_GROUPS } from '@/lib/api';

export const metadata = (lang: Lang): Metadata => ({ title: UI[lang].guides.api, description: UI[lang].apiMeta, alternates: alternates(lang, '/docs/api') });

// Componentes que el generador ve como funciones (se documentan en su página)
const SKIP = new Set(['Icon', 'DatePicker', 'ListenerForm', 'touchHandlers', 'defaultTheme', 'theme', 'subscribe', 'renderChild', 'calcSize',
    // Los textos internos de la librería: para la app se usa t()
    'libT']);

export default function ApiPage({ lang }: { lang: Lang }) {
    const ui = UI[lang];
    const fns = allFunctions().filter(f => !SKIP.has(f.name));
    const used = new Set<string>();
    const groups = FUNCTION_GROUPS.map(g => {
        const items = fns.filter(f => g.modules.includes(f.module) && !used.has(f.name));
        items.forEach(f => used.add(f.name));
        return { ...g, title: tr(lang, g.title), description: tr(lang, g.description), items };
    }).filter(g => g.items.length);
    const rest = fns.filter(f => !used.has(f.name));
    return (
        <article className="space-y-12">
            <header className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight">{ui.guides.api}</h1>
                <p className="max-w-3xl text-muted">{ui.apiIntro(fns.length)}</p>
                <div className="flex flex-wrap gap-2 text-sm">
                    {groups.map(g => <a key={g.title} href={`#${encodeURIComponent(g.title)}`} className="rounded-full border border-border px-3 py-1 hover:border-brand">{g.title}</a>)}
                </div>
            </header>
            {[...groups, ...(rest.length ? [{ title: ui.other, description: '', items: rest, modules: [] }] : [])].map(g => (
                <section key={g.title} id={encodeURIComponent(g.title)} className="space-y-4">
                    <div>
                        <h2 className="text-2xl font-semibold">{g.title}</h2>
                        {g.description && <p className="text-sm text-muted">{g.description}</p>}
                    </div>
                    {g.items.map(f => <FunctionDoc key={f.name} lang={lang} name={f.name} />)}
                </section>
            ))}
        </article>
    );
}
