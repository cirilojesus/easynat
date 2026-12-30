import { CodeBlock } from '@/components/CodeBlock';
import { FunctionDoc } from '@/components/FunctionDoc';

export const meta = {
    title: 'Languages (i18n)',
    description: 'Translations in easynat: your app texts, the library texts and switching language on the fly.',
};

export default function I18nGuide() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight">Languages (i18n)</h1>
                <p className="max-w-3xl text-muted">
                    A small translation system with no dependencies: dotted keys, parameters, variants (singular / plural…)
                    and the device language by default, remembered when you change it. The library texts (validation, buttons…)
                    come in English and Spanish, and you can change them.
                </p>
            </header>
            <CodeBlock code={`initTranslate({
    en: {
        hello: 'Hello, {{name}}',
        messages: 'You have {{n}} messages | one: You have one message',
        easynat: { required: 'Don’t forget this field' },   // library texts
    },
    es: { hello: 'Hola, {{name}}', messages: 'Tienes {{n}} mensajes | one: Tienes un mensaje' },
});

t('hello', { name: 'Ana' });                   // "Hello, Ana"
t('messages', { n: 1 }, { one: n === 1 });     // "You have one message"

// In a component: re-renders when the language changes
const { t, lang, setLang } = useI18n();
<Button onPress={() => setLang(lang === 'es' ? 'en' : 'es')}>{t('change')}</Button>`} />
            <section className="space-y-4">
                {['initTranslate', 'setLanguages', 't', 'useI18n', 'setLang', 'getLang', 'getDeviceLanguage'].map(n => <FunctionDoc key={n} lang="en" name={n} />)}
            </section>
        </article>
    );
}
