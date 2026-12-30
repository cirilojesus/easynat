import { getType } from '@/lib/api';
import { tr, type Lang } from '@/i18n';
import { UI } from '@/i18n/ui';
import { COMMON_PROPS } from '@/lib/common-props';
import { TypeText } from './TypeText';

/** Las props (o miembros) de un tipo de la librería, leídas del código */
export function PropsTable({ name, lang, local }: { name: string; lang: Lang; local?: Set<string> }) {
    const t = getType(name);
    if (!t) return null;
    const ui = UI[lang];
    const members = t.members.filter(m => !/^_(ios|android|web|xs|sm|md|lg|xl|xxl)$/.test(m.name));
    return (
        <section id={`type-${name}`} className="scroll-mt-20 space-y-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-mono text-base font-semibold">{name}{t.typeParams.length ? `<${t.typeParams.join(', ')}>` : ''}</h3>
                {t.extends.length > 0 && <span className="text-sm text-muted">{ui.plus} {t.extends.map((e, i) => <TypeText lang={lang} key={i} text={e.replace(/ \(sin (.*)\)$/, (_, x) => ` (${ui.without} ${x})`)} local={local} className="mx-0.5 rounded bg-surface px-1" />)}</span>}
            </div>
            {t.doc && <p className="text-sm text-muted">{tr(lang, t.doc)}</p>}
            {t.alias && t.alias !== 'class' && !members.length && (
                <pre className="overflow-x-auto rounded-lg border border-border bg-surface p-3 whitespace-pre-wrap"><TypeText lang={lang} text={t.alias} local={local} className="text-brand" /></pre>
            )}
            {members.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-border">
                    <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
                            <tr><th className="px-3 py-2 font-medium">Prop</th><th className="px-3 py-2 font-medium">{ui.type}</th><th className="px-3 py-2 font-medium">{ui.description}</th></tr>
                        </thead>
                        <tbody>
                            {members.map(m => (
                                <tr key={m.name} className="border-t border-border align-top">
                                    <td className="px-3 py-2 font-mono text-[0.8rem] font-semibold whitespace-nowrap">
                                        {m.name}{m.optional ? <span className="text-muted">?</span> : <span className="text-brand-2"> *</span>}
                                    </td>
                                    <td className="px-3 py-2"><TypeText lang={lang} text={m.type} local={local} className="text-brand" /></td>
                                    <td className="px-3 py-2 text-muted whitespace-pre-line">{tr(lang, m.doc || COMMON_PROPS[m.name] || '—')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
