'use client';

import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { errorText, sendComment, TYPES } from '@/lib/comments';
import { href } from '@/i18n/routes';
import { useUI } from '@/i18n/useUI';
import { Choices } from './Choices';

// Los mensajes de error están en español en lib/comments.ts (compartido con otra web)
const ERRORS: Record<string, string> = {
    'Sin conexión. Prueba otra vez.': 'No connection. Try again.',
    'Hoy hemos recibido demasiados comentarios. Prueba mañana.': 'We have received too much feedback today. Try again tomorrow.',
    'No se pudo enviar. Prueba más tarde.': 'It could not be sent. Try again later.',
};
const inEnglish = (text: string) => ERRORS[text] ?? text.replace(/^Espera (\d+) segundos.*$/, 'Wait $1 seconds before sending more feedback.');

const field = 'mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand';

/** El botón flotante y su ventana para enviar un comentario */
export function Comments() {
    const { lang, ui: { comments: ui, privacy } } = useUI();
    const dialog = useRef<HTMLDialogElement>(null);
    const [type, setType] = useState('idea');
    const [state, setState] = useState<'writing' | 'sending' | 'sent'>('writing');
    const [error, setError] = useState('');
    // En el panel de comentarios no hace falta
    if (usePathname().startsWith('/admin')) return null;

    const open = () => {
        if (state === 'sent') setState('writing');
        dialog.current?.showModal();
    };
    const submit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        const text = String(data.get('text')).trim();
        if (text.length < 5) { setError(ui.short); return; }
        setError('');
        setState('sending');
        try {
            await sendComment({ type, text, contact: String(data.get('contact')).trim() });
            form.reset();
            setType('idea');
            setState('sent');
        } catch (err) {
            // Lo escrito no se pierde: se puede volver a enviar
            setError(lang === 'en' ? inEnglish(errorText(err)) : errorText(err));
            setState('writing');
        }
    };

    return (
        <>
            <button type="button" onClick={open} aria-label={ui.button} aria-haspopup="dialog"
                className="fixed bottom-3.5 right-3.5 z-40 flex size-13 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand text-sm font-semibold text-white shadow-xl transition-transform hover:-translate-y-0.5 sm:bottom-5 sm:right-5 sm:h-12 sm:w-auto sm:px-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
                <span className="hidden sm:inline">{ui.button}</span>
            </button>
            <dialog ref={dialog} aria-labelledby="comments-title" onMouseDown={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
                className="m-auto w-[calc(100%-24px)] max-w-sm rounded-2xl border border-border bg-background text-foreground shadow-2xl backdrop:bg-black/50">
                <div className="p-5">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 id="comments-title" className="font-semibold">{ui.title}</h2>
                        <button type="button" onClick={() => dialog.current?.close()} aria-label={ui.close} className="cursor-pointer px-1 text-xl leading-none text-muted hover:text-foreground">×</button>
                    </div>
                    {state === 'sent' && <p role="status" className="py-6 text-center">{ui.sent}</p>}
                    <form onSubmit={submit} hidden={state === 'sent'} className="space-y-4">
                        <Choices title={ui.type} name="type" options={Object.keys(TYPES).map(id => [id, ui.types[id]])} value={type} onChange={setType} />
                        <label className="block text-sm font-medium">{ui.text}
                            <textarea name="text" rows={5} required minLength={5} maxLength={2000} className={field} />
                        </label>
                        <label className="block text-sm font-medium">{ui.email}
                            <input name="contact" type="email" maxLength={120} placeholder={ui.emailHint} className={field} />
                        </label>
                        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                        <button disabled={state === 'sending'} className="w-full cursor-pointer rounded-lg bg-brand py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                            {state === 'sending' ? ui.sending : ui.send}
                        </button>
                        <p className="text-xs text-muted">{ui.stored} <a href={href(lang, '/privacy/')} target="_blank" className="underline">{privacy}</a></p>
                    </form>
                </div>
            </dialog>
        </>
    );
}
