import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CodeBlock } from '@/components/CodeBlock';
import { FunctionDoc } from '@/components/FunctionDoc';
import { PropsTable } from '@/components/PropsTable';
import { Shots } from '@/components/Shot';
import { LiveDemo } from '@/components/LiveDemo';
import { DEMOS } from '@/content/demos';
import { components, type Lang } from '@/i18n';
import { alternates, href } from '@/i18n/routes';
import { UI } from '@/i18n/ui';
import { openGraph } from './Root';
import { getFunction, typesForPage } from '@/lib/api';
import { slugify } from '@/lib/slug';

type Params = Promise<{ slug: string }>;
const find = (lang: Lang, slug: string) => components(lang).find(c => c.slug === slug);

export const staticParams = () => components('es').map(c => ({ slug: c.slug }));

export async function metadata(lang: Lang, params: Params): Promise<Metadata> {
    const { slug } = await params;
    const c = find(lang, slug);
    if (!c) return {};
    return {
        title: `${c.name} — React Native`,
        description: c.summary,
        alternates: alternates(lang, `/docs/components/${c.slug}`),
        openGraph: { ...openGraph(lang), title: `${c.name} · easynat`, description: c.summary },
    };
}

// Lo que lee params va dentro de <Suspense>. Las páginas se generan enteras al compilar (staticParams)
export default function ComponentPage({ lang, params }: { lang: Lang; params: Params }) {
    return (
        <Suspense fallback={<DocSkeleton />}>
            <ComponentDetail lang={lang} params={params} />
        </Suspense>
    );
}

function DocSkeleton() {
    return (
        <div className="animate-pulse space-y-4" aria-hidden>
            <div className="h-4 w-24 rounded bg-surface" />
            <div className="h-9 w-56 rounded bg-surface" />
            <div className="h-20 max-w-3xl rounded bg-surface" />
            <div className="h-40 rounded-xl bg-surface" />
        </div>
    );
}

async function ComponentDetail({ lang, params }: { lang: Lang; params: Params }) {
    const ui = UI[lang];
    const { slug } = await params;
    const c = find(lang, slug);
    if (!c) notFound();
    const all = components(lang), i = all.indexOf(c);
    const prev = all[i - 1], next = all[i + 1];
    const { own: types, extra } = typesForPage(c.types ?? []);
    // Los tipos que están en esta página: sus enlaces llevan a su sección (los demás, a /docs/types)
    const local = new Set([...types, ...extra]);
    const fns = (c.functions ?? []).filter(f => getFunction(f));

    return (
        <article className="space-y-12">
            <header className="space-y-3">
                <p className="text-sm font-medium text-brand">{c.category}</p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{c.name}</h1>
                <p className="max-w-3xl text-lg text-muted">{c.description}</p>
                {c.requires && (
                    <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-amber-50 px-3 py-1 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                        {ui.needs} <code className="font-mono">{c.requires}</code> {ui.optionalDependency}
                    </p>
                )}
            </header>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0 space-y-6">
                    <CodeBlock code={`import { ${c.imports.join(', ')} } from 'easynat';`} title={ui.import} />
                    <section>
                        <h2 className="mb-3 text-xl font-semibold">{ui.whatItDoes}</h2>
                        <ul className="grid gap-2 sm:grid-cols-2">
                            {c.features.map(f => (
                                <li key={f} className="flex gap-2 rounded-lg border border-border bg-surface/60 p-3 text-sm">
                                    <span className="mt-0.5 text-brand">✓</span><span>{f}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
                <Shots names={c.shots} alt={ui.inTheApp(c.name)} />
            </div>

            {c.variants && (
                <section id="variants" className="scroll-mt-20 space-y-3">
                    <h2 className="text-xl font-semibold">{ui.variants}</h2>
                    <p className="text-sm text-muted">{ui.variantsIntro} <code className="font-mono">variant=&quot;…&quot;</code>. {ui.variantsCombine} (<a href={href(lang, '/docs/theme/') + (lang === 'en' ? '#several-variants-at-once' : '#varias-variantes-a-la-vez')} className="text-brand underline">{ui.how}</a>) {ui.variantsTheme}</p>
                    <div className="overflow-hidden rounded-xl border border-border">
                        {c.variants.map(v => (
                            <div key={v.name} id={`variant-${slugify(v.name)}`} className="scroll-mt-20 grid gap-1 border-t border-border p-3 first:border-t-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
                                <code className="font-mono text-sm font-semibold text-brand">{v.name}</code>
                                <span className="text-sm text-muted">{v.description}</span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section id="examples" className="scroll-mt-20 space-y-6">
                <h2 className="text-xl font-semibold">{ui.examples}</h2>
                {DEMOS[c.slug] && <LiveDemo slug={slug} name={`easynat ${c.name}`} code={DEMOS[c.slug]} />}
                {c.examples.map(e => (
                    <div key={e.title} id={`example-${slugify(e.title)}`} className="scroll-mt-20 space-y-2">
                        <h3 className="font-semibold">{e.title}</h3>
                        {e.description && <p className="text-sm text-muted">{e.description}</p>}
                        <CodeBlock code={e.code} title={e.title} />
                    </div>
                ))}
            </section>

            {c.notes && (
                <section className="space-y-2">
                    <h2 className="text-xl font-semibold">{ui.notes}</h2>
                    {c.notes.map(n => <p key={n} className="rounded-lg border-l-4 border-brand bg-surface p-3 text-sm">{n}</p>)}
                </section>
            )}

            {types.length > 0 && (
                <section id="props" className="scroll-mt-20 space-y-8">
                    <div>
                        <h2 className="text-xl font-semibold">Props</h2>
                        <p className="text-sm text-muted">{ui.propsIntro} <span className="text-brand-2">*</span> {ui.required}</p>
                    </div>
                    {types.map(t => <PropsTable key={t} lang={lang} name={t} local={local} />)}
                </section>
            )}

            {extra.length > 0 && (
                <section id="types" className="scroll-mt-20 space-y-8">
                    <div>
                        <h2 className="text-xl font-semibold">{ui.types}</h2>
                        <p className="text-sm text-muted">{ui.typesIntro}</p>
                    </div>
                    {extra.map(t => <PropsTable key={t} lang={lang} name={t} local={local} />)}
                </section>
            )}

            {fns.length > 0 && (
                <section className="space-y-4">
                    <h2 className="text-xl font-semibold">{ui.relatedFunctions}</h2>
                    {fns.map(f => <FunctionDoc key={f} lang={lang} name={f} local={local} />)}
                </section>
            )}

            <nav className="flex justify-between gap-4 border-t border-border pt-6 text-sm">
                {prev ? <Link href={href(lang, `/docs/components/${prev.slug}`)} className="text-muted hover:text-foreground">← {prev.name}</Link> : <span />}
                {next ? <Link href={href(lang, `/docs/components/${next.slug}`)} className="text-muted hover:text-foreground">{next.name} →</Link> : <span />}
            </nav>
        </article>
    );
}
