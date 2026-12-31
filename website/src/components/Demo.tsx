import type { Lang } from '@/i18n';
import { DEMOS } from '@/content/demos';
import { highlight } from '@/lib/highlight';
import { LazyFrame } from './LazyFrame';
import { LiveDemo } from './LiveDemo';

/** El ejemplo de un componente, con su código y en marcha */
export async function Demo({ slug, name }: { slug: string; name: string }) {
    const code = DEMOS[slug];
    return code ? <LiveDemo slug={slug} name={name} code={code} html={await highlight(code)} /> : null;
}

/** Un ejemplo dentro del marco de un móvil */
export function PhoneDemo({ slug, title, lang }: { slug: string; title: string; lang: Lang }) {
    return (
        <div className="w-[290px] shrink-0 overflow-hidden rounded-[2rem] border-[6px] border-zinc-900 bg-background shadow-xl dark:border-zinc-700">
            <LazyFrame title={title} src={`/demos/index.html#${slug}/${lang}`} className="block h-[540px] w-full" />
        </div>
    );
}
