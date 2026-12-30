// Los comentarios de la web y su panel (/admin/). Habla con Firebase por su API web, sin descargar su SDK.
// La clave es pública: lo que protege los datos son las reglas, en website/firebase/firestore.rules de Fastle.
// Este archivo es igual en las webs de Fastle y easynat; solo cambia SITE.
const SITE = 'easynat';
const KEY = 'AIzaSyAOeeUGJPMLxqoDYDIz1SQA82ROJ_9XYjM';
const DATABASE = 'projects/easynat/databases/(default)/documents';
const STORE = `https://firestore.googleapis.com/v1/${DATABASE}`;

export const TYPES = { idea: 'Idea', error: 'Error', duda: 'Duda', otro: 'Otro' };
export type NewComment = { type: string; text: string; contact: string };
export type SavedComment = NewComment & { id: string; page: string; date: Date; read: boolean };

/** Un error con un mensaje que se puede enseñar */
export class CommentError extends Error {}
export const errorText = (error: unknown) => (error instanceof CommentError ? error.message : 'Sin conexión. Prueba otra vez.');

async function api(url: string, { method, body, token }: { method?: string; body?: object; token?: string } = {}) {
    const response = await fetch(url, {
        method: method ?? (body ? 'POST' : 'GET'),
        headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
        body: body && JSON.stringify(body),
    });
    return { status: response.status, ok: response.ok, data: await response.json().catch(() => ({})) };
}

// La sesión del admin; el navegador la recuerda hasta que pulsa Salir
const ADMIN = 'comments-admin';
let session: { token: string; until: number } | undefined;

function remember(token: string, refresh: string) {
    localStorage.setItem(ADMIN, refresh);
    session = { token, until: Date.now() + 50 * 60_000 };
    return session;
}

async function resume() {
    if (session && session.until > Date.now()) return session;
    const saved = localStorage.getItem(ADMIN);
    if (!saved) return undefined;
    const { ok, status, data } = await api(`https://securetoken.googleapis.com/v1/token?key=${KEY}`, { body: { grant_type: 'refresh_token', refresh_token: saved } });
    if (ok) return remember(data.id_token, data.refresh_token);
    // Solo se olvida si ya no vale, no por un fallo pasajero
    if (status !== 400) throw new CommentError('No se pudo conectar. Prueba más tarde.');
    signOut();
    return undefined;
}

// ---------- Enviar ----------

const LAST = 'comments-last';
const DAY_LIMIT = 300; // el mismo que en las reglas

/** No hace falta ninguna cuenta. Las reglas ponen el máximo diario; la pausa de 30 segundos es de este navegador */
export async function sendComment(comment: NewComment) {
    const wait = Math.ceil((Number(localStorage.getItem(LAST)) + 30_000 - Date.now()) / 1000);
    if (wait > 0) throw new CommentError(`Espera ${wait} segundos antes de enviar otro comentario.`);

    const day = Math.floor(Date.now() / 86_400_000);
    const texts = Object.entries({ ...comment, site: SITE, page: location.pathname.slice(0, 200) });
    const now = (fieldPath: string) => [{ fieldPath, setToServerValue: 'REQUEST_TIME' }];
    // Si dos personas envían a la vez les toca el mismo número: se prueba con el siguiente
    for (let attempt = 0; attempt < 4; attempt++) {
        const counter = await api(`${STORE}/limits/${day}`);
        if (!counter.ok && counter.status !== 404) break;
        const n = Number(counter.data.fields?.n.integerValue ?? 0) + 1;
        if (n > DAY_LIMIT) throw new CommentError('Hoy hemos recibido demasiados comentarios. Prueba mañana.');
        const { ok } = await api(`${STORE}:commit`, {
            body: {
                writes: [
                    { update: { name: `${DATABASE}/limits/${day}`, fields: { n: { integerValue: n } } }, updateTransforms: now('at') },
                    {
                        update: { name: `${DATABASE}/comments/${day}-${n}`, fields: Object.fromEntries(texts.map(([key, stringValue]) => [key, { stringValue }])) },
                        updateTransforms: now('createdAt'), currentDocument: { exists: false },
                    },
                ],
            },
        });
        if (ok) {
            localStorage.setItem(LAST, String(Date.now()));
            return;
        }
    }
    throw new CommentError('No se pudo enviar. Prueba más tarde.');
}

// ---------- Panel ----------

export async function signIn(email: string, password: string) {
    const { ok, data } = await api(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`, { body: { email, password, returnSecureToken: true } });
    if (ok) return void remember(data.idToken, data.refreshToken);
    const code = String(data.error?.message ?? '');
    if (code.startsWith('TOO_MANY')) throw new CommentError('Demasiados intentos. Espera un poco.');
    throw new CommentError(/INVALID|NOT_FOUND/.test(code) ? 'Correo o contraseña incorrectos.' : 'No se pudo entrar. Prueba más tarde.');
}
export function signOut() {
    session = undefined;
    localStorage.removeItem(ADMIN);
}
export const isSignedIn = async () => Boolean(await resume());

async function manage(url: string, options: { method?: string; body?: object } = {}) {
    const admin = await resume();
    if (!admin) throw new CommentError('La sesión ha caducado. Vuelve a entrar.');
    const { ok, status, data } = await api(url, { ...options, token: admin.token });
    if (!ok) throw new CommentError(status === 403 ? 'Esta cuenta no tiene permiso para ver los comentarios.' : 'No se pudo completar. Prueba más tarde.');
    return data;
}

/** Los 300 últimos de esta web, del más nuevo al más antiguo */
export async function listComments(): Promise<SavedComment[]> {
    const rows = await manage(`${STORE}:runQuery`, {
        body: {
            structuredQuery: {
                from: [{ collectionId: 'comments' }],
                where: { fieldFilter: { field: { fieldPath: 'site' }, op: 'EQUAL', value: { stringValue: SITE } } },
                orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }],
                limit: 300,
            },
        },
    });
    return rows.filter((row: { document?: object }) => row.document).map(({ document: { name, fields } }: { document: { name: string; fields: Record<string, { stringValue: string; timestampValue: string; booleanValue?: boolean }> } }) => ({
        id: name.split('/').pop()!,
        type: fields.type.stringValue, text: fields.text.stringValue,
        contact: fields.contact.stringValue, page: fields.page.stringValue,
        date: new Date(fields.createdAt.timestampValue), read: fields.read?.booleanValue ?? false,
    }));
}
export const markRead = (id: string, read: boolean) =>
    manage(`${STORE}/comments/${id}?updateMask.fieldPaths=read&currentDocument.exists=true`, { method: 'PATCH', body: { fields: { read: { booleanValue: read } } } });
export const deleteComment = (id: string) => manage(`${STORE}/comments/${id}`, { method: 'DELETE' });
