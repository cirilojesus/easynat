'use client';
import { usePathname } from 'next/navigation';
import { bare, href } from '@/i18n/routes';
import { useUI } from '@/i18n/useUI';

/** La misma página en el otro idioma. Un enlace normal: cada idioma tiene su propio <html> */
export function LangSwitch() {
    const { lang, ui } = useUI();
    const other = lang === 'en' ? 'es' : 'en';
    const current = usePathname() ?? '/';
    // El panel de comentarios solo está en español
    if (current.startsWith('/admin')) return null;
    const path = href(other, bare(current));
    return (
        <a href={path.endsWith('/') ? path : `${path}/`} hrefLang={other} lang={other} aria-label={ui.otherLang} title={ui.otherLang}
            className="flex shrink-0 items-center rounded-md px-1 py-1.5 text-sm font-medium uppercase text-muted hover:text-foreground">
            {other}
        </a>
    );
}
