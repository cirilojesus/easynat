export const meta = { title: 'Privacy', description: 'What this website stores when you send feedback.' };

const SECTIONS: [title: string, text: string | string[]][] = [
    ['What we store', ['The type of feedback and the text you write.', 'Your email, only if you enter it.', 'The page you send it from and the date.']],
    ['What for', 'To improve easynat and, if you leave your email, to reply to you. We do not use it for advertising or give it to anyone else.'],
    ['Where', 'In Firebase, a Google service, with the database in the United States. Only the administrator of this website reads it. Like any server, Google may log your IP address.'],
    ['In your browser', 'We store the time of your last feedback. There are no advertising or tracking cookies.'],
    ['How to delete it', 'Send another message with the same email asking us to delete it.'],
];

export default function PrivacyPage() {
    return (
        <main className="mx-auto max-w-2xl px-4 py-14">
            <h1 className="text-4xl font-bold tracking-tight">Privacy</h1>
            <p className="mt-3 text-lg text-muted">This website only stores what you send us as feedback.</p>
            {SECTIONS.map(([title, text]) => (
                <section key={title} className="mt-8">
                    <h2 className="mb-2 text-xl font-semibold">{title}</h2>
                    {typeof text === 'string' ? <p>{text}</p> : <ul className="list-disc space-y-1 pl-5">{text.map(item => <li key={item}>{item}</li>)}</ul>}
                </section>
            ))}
        </main>
    );
}
