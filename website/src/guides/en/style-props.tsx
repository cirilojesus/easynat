import { H2 } from '@/components/H2';
import { CodeBlock } from '@/components/CodeBlock';
import { PropsTable } from '@/components/PropsTable';

export const meta = {
    title: 'Style props',
    description: 'The easynat style props (p, m, bg, rounded, w, h…), the ×4 scale, breakpoints and theme colors.',
};

const GROUPS: [string, string][] = [
    ['Spacing', 'p · px · py · pt · pb · pl · pr · m · mx · my · mt · mb · ml · mr · gap'],
    ['Color', 'bg · color · borderColor · borderTopColor … borderXColor · borderYColor'],
    ['Borders', 'rounded · roundedTop · roundedBottom · roundedLeft · roundedRight · borderWidth · borderXWidth · borderYWidth…'],
    ['Size', 'w · h · minW · minH · maxW · maxH'],
    ['Flex', 'flexDir · flex · alignItems · justifyContent · flexWrap · alignSelf…'],
    ['Other', 'shadow (1 to 6) · opacity · position · top · left · zIndex · overflow…'],
    ['By state', '_text · _pressed · _focus · _active (depending on the component)'],
    ['By platform', '_ios · _android · _web'],
    ['By screen size', '_xs · _sm · _md · _lg · _xl · _xxl'],
];

export default function StyleProps() {
    return (
        <article className="space-y-8">
            <header className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight">Style props</h1>
                <p className="max-w-3xl text-muted">Every component takes these props as well as style. They are resolved with the theme, so colors go by name.</p>
            </header>
            <section className="space-y-3">
                <H2>The ×4 scale</H2>
                <p className="text-muted">For spacing, rounded corners, sizes and gap, the numbers <b>0.5, 1, 1.5 … 6</b> are multiplied by 4. The rest (7, 10, 40, negatives, percentages) are used as is, in px.</p>
                <div className="flex flex-wrap gap-2 text-sm">
                    {[0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 16, 40].map(n => (
                        <span key={n} className="rounded-lg border border-border px-2.5 py-1 font-mono">{n} → {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6].includes(n) ? n * 4 : n} px</span>
                    ))}
                </div>
                <CodeBlock code={`<Box p={3} mt={6} rounded={2} gap={1.5} />   // 12 px, 24 px, 8 px, 6 px
<Box p={10} rounded={40} mx={-6} />           // 10 px, 40 px, -6 px
<Box w="50%" h={120} bg="primary.100" borderColor="#00000020" />`} />
            </section>
            <section className="space-y-3">
                <H2>All the props</H2>
                <div className="overflow-hidden rounded-xl border border-border text-sm">
                    {GROUPS.map(([g, p]) => (
                        <div key={g} className="grid gap-1 border-t border-border p-3 first:border-t-0 sm:grid-cols-[10rem_1fr]">
                            <b>{g}</b><code className="font-mono text-muted">{p}</code>
                        </div>
                    ))}
                </div>
            </section>
            <section className="space-y-3">
                <H2>By platform and state</H2>
                <CodeBlock code={`<Box p={4} _ios={{ shadow: 2 }} _android={{ borderWidth: 1 }} />
<Pressable bg="white" _pressed={{ bg: 'light.50' }} _text={{ color: 'gray' }}>Text</Pressable>`} />
            </section>
            <section className="space-y-3">
                <H2>By screen size</H2>
                <p className="max-w-3xl text-muted">The props in <b>_md</b> apply from that width up, on top of the normal ones. Write the phone first and add only what changes on larger screens. They also work for variant, size and inside _text.</p>
                <div className="flex flex-wrap gap-2 text-sm">
                    {[['_xs', 0], ['_sm', 576], ['_md', 768], ['_lg', 992], ['_xl', 1200], ['_xxl', 1400]].map(([k, w]) => (
                        <span key={k} className="rounded-lg border border-border px-2.5 py-1 font-mono">{k} ≥ {w} px</span>
                    ))}
                </div>
                <CodeBlock code={`// Column on phones, row from 768 px
<Box gap={3} _md={{ flexDir: 'row', p: 6 }}>
    <Box variant="card" _md={{ flex: 1 }}>…</Box>
    <Button size="md" _lg={{ size: 'xl' }}>Buy</Button>
</Box>

// In your code
const columns = useBreakpointValue({ xs: 1, md: 2, xl: 4 });
const isPhone = useBreakpoint() === 'xs';

// Your own widths, in the theme
<ThemeProvider theme={{ light: { breakpoints: { md: 700, lg: 1024 } } }}>…</ThemeProvider>`} />
            </section>
            <PropsTable lang="en" name="EABoxProps" />
        </article>
    );
}
