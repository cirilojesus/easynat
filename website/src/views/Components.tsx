import type { Metadata } from 'next';
import { ComponentGrid } from '@/components/ComponentGrid';
import { components, type Lang } from '@/i18n';
import { alternates } from '@/i18n/routes';
import { UI } from '@/i18n/ui';

export const metadata = (lang: Lang): Metadata => ({
    title: UI[lang].components, description: UI[lang].componentsMeta(components(lang).length), alternates: alternates(lang, '/docs/components'),
});

export default function ComponentsPage({ lang }: { lang: Lang }) {
    return (
        <div className="space-y-8">
            <header className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">{UI[lang].components}</h1>
                <p className="text-muted">{UI[lang].componentsIntro(components(lang).length)}</p>
            </header>
            <ComponentGrid lang={lang} />
        </div>
    );
}
