import { H2 } from '@/components/H2';
import Link from 'next/link';
import { CodeBlock } from '@/components/CodeBlock';
import { components } from '@/i18n';

export const meta = {
    title: 'Introduction',
    description: 'What easynat is, how to use it and what it includes: React Native components with style props, theming, variants and TypeScript.',
};

const IDEAS = [
    { t: 'Short style props', d: 'p, m, bg, rounded, w, h, flexDir, shadow… on any component, with theme colors by name.', href: '/docs/style-props' },
    { t: 'Theme and variants', d: 'Default props and variants for every component from the theme; use several variants at once with spaces.', href: '/docs/theme' },
    { t: 'Global functions', d: 'showAlert, openModal, showSpinner… from anywhere, with nothing to mount.', href: '/docs/api' },
    { t: 'Languages', d: 'Translations for your app and for the library texts, switching language on the fly.', href: '/docs/i18n' },
];

export default function DocsIntro() {
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Introduction</h1>
                <p className="max-w-3xl text-lg text-muted">
                    easynat is a component library for React Native, Expo and web. It has {components('en').length} component pages,
                    from a styled box to charts, tables, forms with validation, a text editor, a photo editor and a PDF viewer,
                    all with the same style props and TypeScript types with autocomplete.
                </p>
            </header>

            <section className="space-y-3">
                <H2>At a glance</H2>
                <CodeBlock title="App.tsx" code={`import { ThemeProvider, Box, Text, Button, showAlert } from 'easynat';

export default function App() {
    return (
        <ThemeProvider>
            <Box flex={1} safeArea p={4} gap={3}>
                <Text variant="h3">Hello 👋</Text>
                <Box variant="card row_between">
                    <Text>Order #1024</Text>
                    <Box variant="badge_sm" bg="success.100">Paid</Box>
                </Box>
                <Button onPress={() => showAlert('Done!', 'success')}>Save</Button>
            </Box>
        </ThemeProvider>
    );
}`} />
            </section>

            <section className="grid gap-3 sm:grid-cols-2">
                {IDEAS.map(i => (
                    <Link key={i.t} href={i.href} className="rounded-xl border border-border p-4 hover:border-brand/50">
                        <h3 className="font-semibold">{i.t}</h3>
                        <p className="mt-1 text-sm text-muted">{i.d}</p>
                    </Link>
                ))}
            </section>

            <section className="space-y-2">
                <H2>Next step</H2>
                <p className="text-muted">
                    <Link href="/docs/installation" className="text-brand underline">Install it</Link> and explore
                    the <Link href="/docs/components" className="text-brand underline">components</Link>.
                </p>
            </section>
        </article>
    );
}
