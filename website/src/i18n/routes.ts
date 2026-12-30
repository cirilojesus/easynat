// Rutas por idioma. Sin contenido: también lo usan los componentes del navegador
import type { Lang } from '.';

/** La ruta en su idioma: '/docs' → '/docs' o '/es/docs' */
export const href = (lang: Lang, path: string) => (lang === 'es' ? (path === '/' ? '/es' : `/es${path}`) : path);
export const langOf = (pathname: string): Lang => (/^\/es(\/|$)/.test(pathname) ? 'es' : 'en');
/** La misma ruta sin el idioma: '/es/docs/' → '/docs/' */
export const bare = (pathname: string) => pathname.replace(/^\/es(?=\/|$)/, '') || '/';

const slash = (path: string) => (path.endsWith('/') ? path : `${path}/`);
/** La canónica de una página y su versión en el otro idioma (hreflang) */
export const alternates = (lang: Lang, path: string) => {
    const en = slash(path), es = slash(href('es', path));
    return { canonical: lang === 'en' ? en : es, languages: { en, es, 'x-default': en } };
};
