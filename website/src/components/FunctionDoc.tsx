import { getFunction } from '@/lib/api';
import { tr, type Lang } from '@/i18n';
import { UI } from '@/i18n/ui';
import { CodeBlock } from './CodeBlock';
import { TypeText } from './TypeText';

/** Una función, hook o constante de la librería con su firma y su documentación (del código) */
export async function FunctionDoc({ name, lang, local }: { name: string; lang: Lang; local?: Set<string> }) {
    const f = getFunction(name);
    if (!f) return null;
    const ui = UI[lang];
    const kind = f.kind === 'const' ? ui.constant : f.kind === 'class' ? ui.class : /^use[A-Z]/.test(name) ? ui.hook : ui.function;
    return (
        <section id={`fn-${name}`} className="scroll-mt-20 space-y-2 rounded-xl border border-border p-4">
            <div className="flex items-center gap-2">
                <h3 className="font-mono text-base font-semibold">{name}</h3>
                <span className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted">{kind}</span>
            </div>
            {f.signatures.map((s, i) => <pre key={i} className="overflow-x-auto rounded-lg bg-surface p-2.5 whitespace-pre-wrap"><TypeText lang={lang} text={s} local={local} className="text-brand" /></pre>)}
            {f.value && <pre className="type-text overflow-x-auto rounded-lg bg-surface p-2.5 whitespace-pre-wrap">{`${name} = ${f.value}`}</pre>}
            {f.doc && <p className="text-sm text-muted whitespace-pre-line">{tr(lang, f.doc)}</p>}
            {f.examples.length > 0 && <CodeBlock code={tr(lang, f.examples.join('\n'))} title={ui.example} />}
        </section>
    );
}
