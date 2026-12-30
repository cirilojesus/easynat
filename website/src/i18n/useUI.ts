'use client';
import { usePathname } from 'next/navigation';
import { langOf } from './routes';
import { UI } from './ui';

/** El idioma de la página y sus textos, en los componentes del navegador */
export function useUI() {
    const lang = langOf(usePathname() ?? '/');
    return { lang, ui: UI[lang] };
}
