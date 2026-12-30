import { H2 } from '@/components/H2';
import { CodeBlock } from '@/components/CodeBlock';
import { FunctionDoc } from '@/components/FunctionDoc';
import { getFunction } from '@/lib/api';
import { Shots } from '@/components/Shot';

export const meta = {
    title: 'Theme, dark mode and variants',
    description: 'Colors, dark mode, custom themes, shadows, fonts, default props and variants for every easynat component.',
};

export default function ThemeGuide() {
    // Los colores salen del código (api.json): 'nombre': "#hex"
    const parse = (v = '') => [...v.matchAll(/'([a-z]+(?:\.[a-z0-9]+)?)':\s*["']([^"']+)["']/g)].map(m => [m[1], m[2]] as [string, string]);
    const colors = parse(getFunction('COLORS_THEME')?.value);
    const dark = new Map(parse(getFunction('DARK_COLORS')?.value));
    const SEMANTIC = ['background', 'surface', 'surface.50', 'border', 'text', 'text.muted', 'text.subtle', 'contrast'];
    return (
        <article className="space-y-10">
            <header className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight">Theme and variants</h1>
                <p className="max-w-3xl text-muted">
                    The theme holds colors, shadows, fonts and, for each component, its default props and variants.
                    What you pass to ThemeProvider is merged with the library theme: write only what changes.
                </p>
            </header>

            <section className="space-y-3">
                <H2>Order in which props apply</H2>
                <ol className="flex flex-wrap items-center gap-2 text-sm">
                    {['Component defaults', 'theme.components.X', 'Variant(s)', 'Size', 'Your props', '_ios / _android / _web'].map((s, i, a) => (
                        <li key={s} className="flex items-center gap-2"><span className="rounded-lg border border-border bg-surface px-2.5 py-1">{s}</span>{i < a.length - 1 && <span className="text-muted">→</span>}</li>
                    ))}
                </ol>
                <p className="text-sm text-muted">Props that start with _ (_text, _pressed, _icon…) are merged instead of replaced. Each step can also carry _xs … _xxl, depending on the screen width.</p>
            </section>

            <section className="space-y-3">
                <H2>Several variants at once</H2>
                <p className="max-w-3xl text-sm text-muted">
                    <code>variant</code> takes several names separated by spaces. It is mostly for combining a look with a layout
                    without creating a new variant for each combination. It works in every component (and in yours, with useThemeProps).
                </p>
                <CodeBlock code={`<Box variant="card row_between">…</Box>        // card + row with space between
<Text variant="small muted">5 min ago</Text>    // small + gray
<Box variant="card_sm center">Empty</Box>     // small card + centered content
<Button variant="outline pill">Buy</Button> // 'pill' is yours (from the theme), 'outline' is built in`} />
                <ul className="max-w-3xl list-disc space-y-1.5 pl-5 text-sm">
                    <li><b>In order:</b> each variant applies on top of the previous one; if two set the same prop, the last one wins. With <code>variant=&quot;card surface&quot;</code> <code>surface</code> sets the background.</li>
                    <li><b>Props with _ are merged</b> (<code>_text</code>, <code>_pressed</code>, <code>_icon</code>…): one variant can set <code>_text: {'{'} fontSize {'}'}</code> and another <code>_text: {'{'} color {'}'}</code> and nothing is lost.</li>
                    <li><b>Library + theme:</b> each name joins the library variant and your theme variant of the same name (yours on top), so you can extend a library variant or mix them with your own.</li>
                    <li><b>Your props always win:</b> <code>{'<Box variant="card" p={2}>'}</code> uses the card with a different padding.</li>
                    <li>A name that does not exist is ignored (no error).</li>
                </ul>
                <CodeBlock title="Extend a library variant" code={`const theme = {
    light: {
        components: {
            Box: { variants: { card: { rounded: 6 } } },    // library card + rounded 6
            Button: { variants: { pill: { rounded: 40, px: 5 } } },
        },
    },
};`} />
            </section>

            <section className="space-y-3">
                <H2>Customize</H2>
                <p className="max-w-3xl text-sm text-muted">
                    The theme has two modes: <code>light</code> and <code>dark</code>. What you put in <code>light</code> (brand colors, fonts,
                    components) also applies to dark; <code>dark</code> only needs what changes there. Below, <a href="#dark-mode" className="text-brand underline">everything about dark mode</a>.
                </p>
                <CodeBlock code={`const theme = {
    light: {
        colors: { 'primary.100': '#0EA5E9', 'primary.200': '#0284C7', 'primary.50': '#0EA5E933' },
        fontFamily: 'Inter',                       // uses Inter_400, Inter_600, Inter_700…
        components: {
            Button: { rounded: 2, variants: { pill: { rounded: 40, px: 5 } } },
            Input: { variant: 'filled' },          // default variant
            Text: { variants: { price: { fontSize: 22, fontWeight: '700', color: 'success.200' } } },
        },
    },
    // Optional: the library already has dark colors (background, surface, border, text, grays…)
    dark: {
        colors: {
            'background': '#0B1120',               // app background in dark
            'surface': '#111827',                  // cards, modals, menus
            'primary.100': '#38BDF8',              // a lighter primary, only in dark
        },
        components: {
            Box: { variants: { card: { shadow: 0 } } },   // components only for dark
        },
    },
};

// defaultMode: 'light' (default), 'dark' or 'system' (follows the device)
<ThemeProvider theme={theme} defaultMode="system">…</ThemeProvider>

// Change the mode from the app (it is remembered)
const { mode, setMode, toggleTheme } = useTheme();

<Button variant="pill">Buy</Button>
<Text variant="price">$49.90</Text>
<Box variant="card row_between">…</Box>   // several variants at once`} />
            </section>

            <section className="space-y-4">
                <H2>Dark mode</H2>
                <p className="max-w-3xl text-muted">
                    The library comes with both modes ready. Components use <b>semantic</b> colors (background, surface, border,
                    text…) that change with the mode, and the gray scale is inverted: <code>light</code> is still the soft gray for
                    backgrounds and borders and <code>dark</code> the strong text, so <code>bg=&quot;light.100&quot;</code> or <code>color=&quot;gray&quot;</code> look
                    good in both. Brand colors (primary, success, danger…) stay the same.
                </p>
                <CodeBlock title="Choose the mode" code={`// Start in light, dark or the device mode ('system' follows it live)
<ThemeProvider defaultMode="system">…</ThemeProvider>

// Change it from the app (remembered for next time)
const { mode, setting, setMode, toggleTheme } = useTheme();

<Switch label="Dark mode" value={mode === 'dark'} onValueChange={toggleTheme} />
<Button variant="ghost" onPress={() => setMode('system')}>Use the system mode</Button>`} />
                <CodeBlock title="Your colors in dark" code={`const theme = {
    light: {
        colors: { 'primary.100': '#0EA5E9' },   // your brand: also used in dark
        components: { Button: { rounded: 2 } }, // fonts and components are inherited too
    },
    dark: {
        colors: {
            'background': '#000000',            // only what you want different in dark
            'surface': '#111111',
            'primary.100': '#38BDF8',           // a lighter primary only in dark
        },
    },
};`} />
                <CodeBlock title="In your components" code={`// Use the semantic ones and your screen follows the mode
<Box flex={1} bg="background">
    <Box variant="card">                     {/* card already uses surface and border */}
        <Text>No color: uses "text"</Text>
        <Text color="text.muted">Secondary</Text>
    </Box>
</Box>

// For what is not from the library (StatusBar, navigation…)
const { theme, mode } = useTheme();
<StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
<Icon color={theme.colors['text.muted']} … />`} />
                <Shots names={['dark-buttons', 'dark-box', 'dark-forms', 'dark-charts', 'dark-table', 'dark-modal']} alt="easynat components in dark mode" />
                <div className="overflow-x-auto rounded-xl border border-border">
                    <table className="w-full min-w-[520px] text-sm">
                        <thead className="bg-surface text-left text-xs uppercase text-muted">
                            <tr><th className="px-3 py-2">Color</th><th className="px-3 py-2">Light</th><th className="px-3 py-2">Dark</th><th className="px-3 py-2">Used for</th></tr>
                        </thead>
                        <tbody>
                            {SEMANTIC.map(k => {
                                const light = colors.find(c => c[0] === k)?.[1];
                                const use: Record<string, string> = {
                                    background: 'App and screen background (Box variant="screen")',
                                    surface: 'Cards, modals, menus, spinner',
                                    'surface.50': 'Soft surface (Box variant="surface")',
                                    border: 'Borders of cards, menus and dividers',
                                    text: 'Default text (Text and Input without color)',
                                    'text.muted': 'Secondary text',
                                    'text.subtle': 'Placeholders and dimmed text',
                                    contrast: 'Text on top of a color (solid buttons)',
                                };
                                return (
                                    <tr key={k} className="border-t border-border">
                                        <td className="px-3 py-2 font-mono font-semibold">{k}</td>
                                        {[light, dark.get(k)].map((hex, i) => (
                                            <td key={i} className="px-3 py-2"><span className="flex items-center gap-2 font-mono text-xs"><span className="h-5 w-5 rounded border border-border" style={{ background: hex }} />{hex}</span></td>
                                        ))}
                                        <td className="px-3 py-2 text-muted">{use[k]}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="space-y-3">
                <H2>Your own themes</H2>
                <p className="max-w-3xl text-muted">
                    Besides <code>light</code> and <code>dark</code> you can add as many as you like. <code>extends</code> says which one it starts from
                    (<code>light</code> if you leave it out), and you write only what changes.
                </p>
                <CodeBlock code={`const theme = {
    light: { colors: { 'primary.100': '#4F46E5' } },
    ocean: {
        extends: 'dark',
        colors: { background: '#04121f', surface: '#0a2036', 'primary.100': '#22d3ee' },
    },
    sand: { colors: { background: '#fdf6e3', 'primary.100': '#b45309' } },
};

<ThemeProvider theme={theme} defaultMode="ocean">…</ThemeProvider>

// A picker with all of them: themes = ['light', 'dark', 'ocean', 'sand']
const { themes, mode, colorScheme, setMode } = useTheme();
{themes.map(name => (
    <Button key={name} variant={name === mode ? 'solid' : 'outline'} onPress={() => setMode(name)}>{name}</Button>
))}

// colorScheme tells whether the visible theme is light or dark ('ocean' → 'dark')
<StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />`} />
            </section>

            {colors.length > 0 && (
                <section className="space-y-3">
                    <H2>Default colors</H2>
                    <p className="text-sm text-muted">Each color has .50 (soft), .100 (normal) and .200 (dark). Use them by name: bg=&quot;primary.100&quot;. On the right, the dark mode value when it changes.</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                        {colors.map(([name, hex]) => (
                            <div key={name} className="flex items-center gap-2 rounded-lg border border-border p-2 text-xs">
                                <span className="h-7 w-7 shrink-0 rounded-md border border-border" style={{ background: hex }} />
                                <span className="min-w-0 flex-1"><b className="block font-mono">{name}</b><span className="font-mono text-muted">{hex}</span></span>
                                {dark.get(name) && dark.get(name) !== hex && <span title={`Dark: ${dark.get(name)}`} className="h-7 w-7 shrink-0 rounded-md border border-border" style={{ background: dark.get(name) }} />}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="space-y-4">
                <H2>For your components</H2>
                <p className="text-muted">useThemeProps does for your component what it does for the library ones: defaults, theme, variants, size, platform and breakpoints.</p>
                <CodeBlock code={`const [props, theme] = useThemeProps('MyCard', rawProps, {
    defaults: { p: 4 },
    variants: { featured: { bg: 'primary.50' } },
});`} />
                <FunctionDoc lang="en" name="useThemeProps" />
                <FunctionDoc lang="en" name="mergeProps" />
                <FunctionDoc lang="en" name="useTheme" />
                <FunctionDoc lang="en" name="mergeTheme" />
            </section>
        </article>
    );
}
