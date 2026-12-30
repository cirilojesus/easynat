'use client';

import { useEffect, useState } from 'react';
import { deleteComment, errorText, isSignedIn, listComments, markRead, signIn, signOut, TYPES, type SavedComment } from '@/lib/comments';

const field = 'rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand';
const TYPE_STYLE: Record<string, string> = {
    idea: 'bg-brand/15 text-brand', error: 'bg-red-500/15 text-red-600 dark:text-red-400',
    duda: 'bg-amber-500/15 text-amber-700 dark:text-amber-400', otro: 'bg-zinc-500/15 text-foreground/80',
};
const STATES = [['new', 'Nuevos'], ['read', 'Leídos'], ['all', 'Todos']] as const;
const PAGE = 20;

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const button = 'cursor-pointer rounded-lg border border-border px-3 py-1.5 text-sm hover:border-brand/50 disabled:opacity-60';

/** El panel de comentarios (/admin/): solo entra la cuenta de admin y solo enseña los de esta web */
export function AdminPanel() {
    // Sin lista todavía no se ha entrado
    const [comments, setComments] = useState<SavedComment[] | null>(null);
    const [checking, setChecking] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [status, setStatus] = useState<(typeof STATES)[number][0]>('new');
    const [type, setType] = useState('all');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);

    // Con la sesión guardada se entra directamente
    useEffect(() => {
        (async () => {
            try { if (await isSignedIn()) setComments(await listComments()); }
            catch (err) { setError(errorText(err)); }
            setChecking(false);
        })();
    }, []);

    const run = async (action: () => Promise<void>) => {
        setBusy(true);
        setError('');
        try { await action(); } catch (err) { setError(errorText(err)); }
        setBusy(false);
    };
    const enter = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        void run(async () => {
            await signIn(String(data.get('email')).trim(), String(data.get('password')));
            setComments(await listComments());
        });
    };
    const toggle = (c: SavedComment) => run(async () => {
        await markRead(c.id, !c.read);
        setComments(all => all && all.map(x => (x.id === c.id ? { ...x, read: !c.read } : x)));
    });
    const remove = (c: SavedComment) => {
        if (!confirm('¿Borrar este comentario? No se puede deshacer.')) return;
        void run(async () => {
            await deleteComment(c.id);
            setComments(all => all && all.filter(x => x.id !== c.id));
        });
    };

    const alert = error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>;
    if (checking) return <p className="py-20 text-center text-muted">Cargando…</p>;
    if (!comments) return (
        <form onSubmit={enter} className="mx-auto mt-[7vh] max-w-sm space-y-4 rounded-2xl border border-border bg-background p-8 shadow-xl">
            <div className="pb-2 text-center">
                <h1 className="text-2xl font-bold tracking-tight">Panel de easynat</h1>
                <p className="mt-1 text-sm text-muted">Entra para ver los comentarios de la web.</p>
            </div>
            <label className="block text-sm font-medium">Correo<input name="email" type="email" autoComplete="username" required className={`mt-1 w-full ${field}`} /></label>
            <label className="block text-sm font-medium">Contraseña<input name="password" type="password" autoComplete="current-password" required className={`mt-1 w-full ${field}`} /></label>
            {alert}
            <button disabled={busy} className="w-full cursor-pointer rounded-lg bg-brand py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? 'Entrando…' : 'Entrar'}</button>
        </form>
    );

    const found = comments.filter(c => (type === 'all' || c.type === type) && plain(`${c.text} ${c.contact} ${c.page}`).includes(plain(search.trim())));
    const groups = { new: found.filter(c => !c.read), read: found.filter(c => c.read), all: found };
    const shown = groups[status];
    const pages = Math.max(1, Math.ceil(shown.length / PAGE));
    // Al borrar o marcar el último de una página, se queda en la anterior
    const current = Math.min(page, pages - 1);
    return (
        <>
            <header className="flex items-center gap-2">
                <h1 className="mr-auto text-3xl font-bold tracking-tight">Comentarios</h1>
                <button disabled={busy} className={button} onClick={() => run(async () => setComments(await listComments()))}>Actualizar</button>
                <button className={button} onClick={() => { signOut(); setComments(null); setError(''); }}>Salir</button>
            </header>
            <div className="mb-4 mt-6 grid items-center gap-3 md:grid-cols-[auto_1fr_190px]">
                <fieldset aria-label="Estado" className="flex rounded-xl bg-surface p-1 ring-1 ring-border">
                    {STATES.map(([id, text]) => (
                        <label key={id} className="flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-center text-sm text-muted has-checked:bg-background has-checked:font-semibold has-checked:text-foreground has-checked:shadow has-focus-visible:outline-2 has-focus-visible:outline-brand">
                            <input type="radio" name="status" checked={status === id} onChange={() => { setStatus(id); setPage(0); }} className="sr-only" />
                            {text} <span className="text-xs opacity-75">{groups[id].length}</span>
                        </label>
                    ))}
                </fieldset>
                <input value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} placeholder="Buscar en los comentarios" aria-label="Buscar" className={field} />
                <select value={type} onChange={e => { setType(e.target.value); setPage(0); }} aria-label="Tipo" className={field}>
                    <option value="all">Todos los tipos</option>
                    {Object.entries(TYPES).map(([id, text]) => <option key={id} value={id}>{text}</option>)}
                </select>
            </div>
            {alert}
            <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[860px] text-left text-sm">
                    <thead className="bg-surface text-muted">
                        <tr>{['Fecha', 'Tipo', 'Comentario', 'Correo', 'Página', 'Acciones'].map(t => <th key={t} scope="col" className="px-4 py-3 font-medium last:text-right">{t}</th>)}</tr>
                    </thead>
                    <tbody>
                        {!shown.length && <tr><td colSpan={6} className="px-4 py-12 text-center text-muted">No hay comentarios aquí.</td></tr>}
                        {shown.slice(current * PAGE, (current + 1) * PAGE).map(c => (
                            <tr key={c.id} className="border-t border-border align-top">
                                <td className="whitespace-nowrap px-4 py-3 text-muted">{c.date.toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TYPE_STYLE[c.type] ?? TYPE_STYLE.otro}`}>{TYPES[c.type as keyof typeof TYPES] ?? c.type}</span></td>
                                <td className="w-2/5 whitespace-pre-wrap px-4 py-3 wrap-anywhere">{c.text}</td>
                                <td className="px-4 py-3 wrap-anywhere">{c.contact ? <a href={`mailto:${encodeURIComponent(c.contact)}`} className="text-brand">{c.contact}</a> : '—'}</td>
                                <td className="px-4 py-3 text-muted wrap-anywhere">{c.page}</td>
                                <td className="px-4 py-2">
                                    <div className="flex justify-end gap-1">
                                        <IconButton label={c.read ? 'Marcar como nuevo' : 'Marcar como leído'} disabled={busy} onClick={() => toggle(c)} className="text-brand"
                                            path={c.read ? 'M4 6h16v12H4zM4 7l8 6 8-6' : 'm5 12.5 4.5 4.5L19 7.5'} />
                                        <IconButton label="Borrar" disabled={busy} onClick={() => remove(c)} className="text-red-600 dark:text-red-400"
                                            path="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5" />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {pages > 1 && (
                <nav aria-label="Páginas" className="mt-4 flex items-center justify-end gap-3 text-sm text-muted">
                    <button disabled={!current} className={button} onClick={() => setPage(current - 1)}>Anterior</button>
                    {current + 1} de {pages}
                    <button disabled={current + 1 === pages} className={button} onClick={() => setPage(current + 1)}>Siguiente</button>
                </nav>
            )}
        </>
    );
}

function IconButton({ label, path, className, ...props }: { label: string; path: string } & React.ComponentProps<'button'>) {
    return (
        <button type="button" aria-label={label} title={label} className={`cursor-pointer rounded-lg p-2 hover:bg-surface disabled:opacity-60 ${className}`} {...props}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
        </button>
    );
}
