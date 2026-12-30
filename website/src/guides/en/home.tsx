import Link from 'next/link';
import { CodeBlock } from '@/components/CodeBlock';
import { ComponentGrid } from '@/components/ComponentGrid';
import { Shots } from '@/components/Shot';
import { components } from '@/i18n';
import { allFunctions } from '@/lib/api';

const HIGHLIGHTS = [
    { t: 'Charts', d: 'Lines, areas, bars, pies, donuts and progress in a single component, with tooltip, zoom and animation.', href: '/docs/components/chart' },
    { t: 'Forms with validation', d: '20 rules, server errors, dynamic fields and hooks that avoid re-rendering everything.', href: '/docs/components/form' },
    { t: 'Tables', d: 'Sorting, selection, expandable rows, pagination, totals, groups and colspan; with data from your API.', href: '/docs/components/table' },
    { t: 'Photo editor', d: 'Drawing, text, stickers, filters, adjustments, crop and privacy, exported at the original resolution.', href: '/docs/components/image-editor' },
    { t: 'Text editor', d: 'Formatting, colors, tables, images, @mentions and your own commands.', href: '/docs/components/rich-text-editor' },
    { t: 'PDF viewer', d: 'Sharp zoom, search, links, passwords and text you can select and copy.', href: '/docs/components/pdf-viewer' },
];

const COMPARE: [string, boolean][] = [
    ['Style props (p, bg, rounded…) and theming', true],
    ['Combinable variants from the theme', true],
    ['iOS, Android and web', true],
    ['Your own themes and responsive props', true],
    ['Modals, alerts and spinners from anywhere', true],
    ['Forms with validation', true],
    ['DatePicker (dates, ranges, times…)', true],
    ['Table with sorting, selection and pagination', true],
    ['Infinite lists with cache', true],
    ['Charts', true],
    ['Rich text editor', true],
    ['Image editor and viewer', true],
    ['PDF viewer', true],
    ['Hold and slide buttons', true],
];

export default function Home() {
    const nFunctions = allFunctions().length;
    return (
        <div>
            {/* Portada */}
            <section className="relative overflow-hidden border-b border-border">
                <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.18),transparent_60%)]" />
                <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 lg:grid-cols-[1.1fr_1fr]">
                    <div className="min-w-0 space-y-6">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/logo/icon.png" alt="" width={150} height={56} className="h-14 w-auto" />
                        <p className="inline-flex rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">React Native · Expo · TypeScript</p>
                        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
                            React Native components that <span className="bg-gradient-to-r from-brand to-brand-2 bg-clip-text text-transparent">do the hard part</span>
                        </h1>
                        <p className="max-w-xl text-lg text-muted">
                            {components('en').length} components with the same style props: from buttons and forms with validation
                            to charts, tables, a photo editor and a PDF viewer. With theming, variants and {nFunctions} functions and hooks. On iOS, Android and web.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Link href="/docs" className="rounded-xl bg-brand px-5 py-3 font-medium text-white shadow-lg shadow-brand/25 hover:opacity-90">Get started</Link>
                            <Link href="/docs/components" className="rounded-xl border border-border px-5 py-3 font-medium hover:border-brand">See components</Link>
                        </div>
                        <CodeBlock lang="bash" title="Install" code="npx expo install easynat" />
                    </div>
                    <div className="flex min-w-0 justify-center"><Shots names={['image-editor-1', 'charts-1']} alt="easynat on a phone" /></div>
                </div>
            </section>

            {/* Lo que la diferencia */}
            <section className="mx-auto max-w-7xl space-y-10 px-4 py-20">
                <div className="max-w-2xl space-y-2">
                    <h2 className="text-3xl font-bold tracking-tight">What you would normally look for in other libraries</h2>
                    <p className="text-muted">It is included and matches everything else: same props, same theme, same colors.</p>
                </div>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {HIGHLIGHTS.map(h => (
                        <Link key={h.t} href={h.href} className="group space-y-3 rounded-2xl border border-border p-5 transition hover:border-brand/50 hover:shadow-xl hover:shadow-brand/5">
                            <h3 className="text-lg font-semibold group-hover:text-brand">{h.t}</h3>
                            <p className="text-sm text-muted">{h.d}</p>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Código */}
            <section className="border-y border-border bg-surface/50">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 lg:grid-cols-2">
                    <div className="min-w-0 space-y-4">
                        <h2 className="text-3xl font-bold tracking-tight">You write less</h2>
                        <ul className="space-y-3 text-muted">
                            <li><b className="text-foreground">Short props</b> on every component: p, bg, rounded, gap, shadow…</li>
                            <li><b className="text-foreground">Variants</b> that combine: variant=&quot;card row_between&quot;.</li>
                            <li><b className="text-foreground">Global functions</b>: showAlert, openModal or showSpinner from any file.</li>
                            <li><b className="text-foreground">Made for async</b>: with loadingOnPress, the button shows its spinner until the onPress promise finishes.</li>
                        </ul>
                    </div>
                    <CodeBlock title="Order.tsx" code={`<Box variant="card" gap={3}>
    <Box variant="row_between">
        <Text variant="title">Order #1024</Text>
        <Box variant="badge_sm" bg="success.100">Paid</Box>
    </Box>
    <Chart type="sparkline" data={sales} height={40} />
    <Button onPress={() => api.send(id)}
        feedback={{ children: 'Sent!', colorScheme: 'success' }}>
        Send invoice
    </Button>
</Box>

const ok = await openModal<null, boolean>({ … }).result;
await withSpinner(api.save(data), 'Saving…');
showAlert('Saved', 'success');`} />
                </div>
            </section>

            {/* Incluido */}
            <section className="mx-auto max-w-4xl space-y-6 px-4 py-20">
                <h2 className="text-center text-3xl font-bold tracking-tight">Everything included</h2>
                <div className="overflow-hidden rounded-2xl border border-border">
                    {COMPARE.map(([f]) => (
                        <div key={f} className="flex items-center justify-between border-t border-border px-4 py-3 text-sm first:border-t-0">
                            <span>{f}</span><span className="font-semibold text-brand">✓</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Todos */}
            <section className="mx-auto max-w-7xl space-y-8 px-4 pb-24">
                <h2 className="text-3xl font-bold tracking-tight">All components</h2>
                <ComponentGrid lang="en" />
            </section>
        </div>
    );
}
