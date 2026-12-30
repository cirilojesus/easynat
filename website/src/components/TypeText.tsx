import { getType } from '@/lib/api';
import type { Lang } from '@/i18n';
import { href as path } from '@/i18n/routes';

/** El texto de un tipo con los nombres de los tipos de la librería como enlaces (a su sección en la página o a /docs/types) */
export function TypeText({ text, lang, local, className = '' }: { text: string; lang: Lang; local?: Set<string>; className?: string }) {
    const parts: React.ReactNode[] = [];
    let last = 0;
    for (const m of text.matchAll(/[A-Za-z_][A-Za-z0-9_]*/g)) {
        const name = m[0], i = m.index ?? 0;
        if (!getType(name)) continue;
        if (i > last) parts.push(text.slice(last, i));
        const href = local?.has(name) ? `#type-${name}` : path(lang, `/docs/types/#type-${name}`);
        parts.push(<a key={i} href={href} className="underline decoration-brand/40 underline-offset-2 hover:decoration-brand">{name}</a>);
        last = i + name.length;
    }
    if (last < text.length) parts.push(text.slice(last));
    return <code className={`type-text break-words ${className}`}>{parts}</code>;
}
