import type { Metadata } from 'next';
import Link from 'next/link';
import { PhoneDemo } from '@/components/Demo';
import { byCategory, type Lang } from '@/i18n';
import { alternates, href } from '@/i18n/routes';
import { UI } from '@/i18n/ui';

export const metadata = (lang: Lang): Metadata => ({ title: UI[lang].gallery, description: UI[lang].galleryMeta, alternates: alternates(lang, '/gallery') });

export default function Gallery({ lang }: { lang: Lang }) {
    return (
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-12">
            <header className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">{UI[lang].gallery}</h1>
                <p className="text-muted">{UI[lang].galleryIntro}</p>
            </header>
            {byCategory(lang).map(group => (
                <section key={group.title} className="space-y-6">
                    <h2 className="text-xl font-semibold">{group.title}</h2>
                    <div className="flex flex-wrap justify-center gap-8">
                        {group.items.map(c => (
                            <div key={c.slug} className="w-[290px] space-y-2">
                                <PhoneDemo slug={c.slug} title={c.name} lang={lang} />
                                <p className="text-center text-sm font-medium"><Link href={href(lang, `/docs/components/${c.slug}`)} className="hover:text-brand">{c.name} →</Link></p>
                            </div>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}
