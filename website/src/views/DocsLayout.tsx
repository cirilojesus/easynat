import { Sidebar, type NavGroup } from '@/components/Sidebar';
import { GUIDES } from '@/content';
import { byCategory, type Lang } from '@/i18n';
import { href } from '@/i18n/routes';
import { UI } from '@/i18n/ui';

export default function DocsLayout({ lang, children }: { lang: Lang; children: React.ReactNode }) {
    const groups: NavGroup[] = [
        { title: UI[lang].gettingStarted, items: GUIDES.map(g => ({ title: UI[lang].guides[g], href: href(lang, g === 'intro' ? '/docs' : `/docs/${g}`) })) },
        ...byCategory(lang).map(c => ({ title: c.title, items: c.items.map(i => ({ title: i.name, href: href(lang, `/docs/components/${i.slug}`) })) })),
    ];
    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 lg:flex-row">
            <Sidebar groups={groups} />
            <main className="min-w-0 flex-1 pb-24">{children}</main>
        </div>
    );
}
