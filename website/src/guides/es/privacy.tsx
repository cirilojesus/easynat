export const meta = { title: 'Privacidad', description: 'Qué guarda esta web cuando envías un comentario.' };

const SECTIONS: [title: string, text: string | string[]][] = [
    ['Qué guardamos', ['El tipo de comentario y el texto que escribes.', 'Tu correo, solo si lo pones.', 'La página desde la que lo envías y la fecha.']],
    ['Para qué', 'Para mejorar easynat y, si dejas tu correo, para responderte. No lo usamos para publicidad ni se lo damos a nadie más.'],
    ['Dónde', 'En Firebase, un servicio de Google, con la base de datos en Estados Unidos. Solo lo lee quien administra esta web. Como cualquier servidor, Google puede registrar tu dirección IP.'],
    ['En tu navegador', 'Guardamos la hora de tu último comentario. No hay cookies de publicidad ni de seguimiento.'],
    ['Cómo borrarlo', 'Envía otro comentario con el mismo correo pidiendo que lo borremos.'],
];

export default function PrivacyPage() {
    return (
        <main className="mx-auto max-w-2xl px-4 py-14">
            <h1 className="text-4xl font-bold tracking-tight">Privacidad</h1>
            <p className="mt-3 text-lg text-muted">Esta web solo guarda lo que nos envías en un comentario.</p>
            {SECTIONS.map(([title, text]) => (
                <section key={title} className="mt-8">
                    <h2 className="mb-2 text-xl font-semibold">{title}</h2>
                    {typeof text === 'string' ? <p>{text}</p> : <ul className="list-disc space-y-1 pl-5">{text.map(item => <li key={item}>{item}</li>)}</ul>}
                </section>
            ))}
        </main>
    );
}
