import Link from 'next/link';
import type { Lang } from '@/i18n';
import { href } from '@/i18n/routes';
import { UI } from '@/i18n/ui';
import { LangSwitch } from './LangSwitch';
import { Search } from './Search';

/** El logo: completo (con el texto claro en modo oscuro) y, en pantallas pequeñas, solo el icono */
export function Logo({ lang }: { lang: Lang }) {
    return (
        <Link href={href(lang, '/')} aria-label={UI[lang].home} className="flex shrink-0 items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/icon.png" alt="easynat" width={60} height={22} className="h-[22px] w-auto sm:hidden" />
            <picture className="hidden sm:block">
                <source srcSet="/logo/logo-dark.png" media="(prefers-color-scheme: dark)" />
                <img src="/logo/logo.png" alt="easynat" width={184} height={26} className="h-[26px] w-auto" />
            </picture>
        </Link>
    );
}

export function Header({ lang }: { lang: Lang }) {
    const ui = UI[lang];
    return (
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4">
                <Logo lang={lang} />
                <nav className="flex min-w-0 items-center gap-4 text-sm text-muted sm:gap-5">
                    <Link href={href(lang, '/docs')} className="hover:text-foreground">{ui.docs}</Link>
                    <Link href={href(lang, '/docs/components')} className="hover:text-foreground">{ui.components}</Link>
                    <Link href={href(lang, '/gallery')} className="hidden hover:text-foreground sm:inline">{ui.gallery}</Link>
                    <Link href={href(lang, '/docs/api')} className="hidden hover:text-foreground sm:inline">{ui.functions}</Link>
                </nav>
                <div className="ml-auto flex items-center gap-3 sm:gap-4">
                    <LangSwitch />
                    <Search />
                </div>
            </div>
        </header>
    );
}
