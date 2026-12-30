import type { Metadata } from 'next';
import Link from 'next/link';
import { UI } from '@/i18n/ui';
import { href } from '@/i18n/routes';
import { SITE_URL } from '@/lib/site';
import './globals.css';

// La página 404: Firebase sirve la misma para todas las rutas, así que va en los dos idiomas
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), title: `${UI.en.notFound} · easynat` };

export default function GlobalNotFound() {
    return (
        <html lang="en">
            <body className="flex min-h-screen flex-col items-center justify-center gap-10 px-4 text-center">
                {(['en', 'es'] as const).map(lang => (
                    <section key={lang} lang={lang} className="space-y-2">
                        <h1 className="text-2xl font-bold">{UI[lang].notFound}</h1>
                        <p className="text-muted">{UI[lang].notFoundText}</p>
                        <Link href={href(lang, '/')} className="text-brand underline">{UI[lang].goHome}</Link>
                    </section>
                ))}
            </body>
        </html>
    );
}
