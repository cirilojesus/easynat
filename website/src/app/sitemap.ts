import type { MetadataRoute } from 'next';
import { COMPONENTS, GUIDES } from '@/content';
import { alternates } from '@/i18n/routes';
import { SITE_URL } from '@/lib/site';

// Se genera al compilar (exportación estática)
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
    const pages: [path: string, priority: number][] = [
        ['/', 1],
        ['/docs/components', 0.9],
        ['/gallery', 0.8],
        ['/privacy', 0.2],
        ...GUIDES.map((g): [string, number] => [g === 'intro' ? '/docs' : `/docs/${g}`, 0.8]),
        ...COMPONENTS.map((c): [string, number] => [`/docs/components/${c.slug}`, 0.7]),
    ];
    // Cada página, en inglés y en español, con el enlace a la otra
    return pages.flatMap(([path, priority]) => (['en', 'es'] as const).map(lang => {
        const { canonical, languages } = alternates(lang, path);
        return { url: SITE_URL + canonical, priority, alternates: { languages: { en: SITE_URL + languages.en, es: SITE_URL + languages.es } } };
    }));
}
