import { H2 } from '@/components/H2';
import { CodeBlock } from '@/components/CodeBlock';

export const meta = {
    title: 'Installation',
    description: 'How to install easynat with Expo, the React Native CLI and on the web, and set up the ThemeProvider.',
};

const PEERS = [
    ['react-native-reanimated', 'Animations (Stagger, Chart, Button…)'],
    ['react-native-worklets', 'Needed by Reanimated 4 (not with Reanimated 3)'],
    ['react-native-svg', 'Icons, charts and gradients'],
    ['react-native-safe-area-context', 'Safe area (safeArea)'],
    ['react-native-root-siblings', 'The layer for modals, alerts and spinners'],
    ['@react-native-async-storage/async-storage', 'Remembers the theme, language and list cache'],
];

export default function Install() {
    return (
        <article className="space-y-8">
            <header className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight">Installation</h1>
                <p className="text-muted">Current version: <b>1.0.0</b>. Works with Expo (SDK 49 or later) and with React Native without Expo.</p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
                    <li>React 18.2+, React Native 0.72+ and Reanimated 3.3+.</li>
                    <li>Tested with Expo SDK 57, React Native 0.86, React 19 and Reanimated 4.5, on Android and iOS.</li>
                    <li>Written in TypeScript: types are included (also with <code>strict</code>).</li>
                </ul>
            </header>
            <section className="space-y-3">
                <H2>1. The library and its dependencies</H2>
                <CodeBlock lang="bash" title="With Expo" code={`npx expo install easynat react-native-reanimated react-native-worklets react-native-svg react-native-safe-area-context react-native-root-siblings @react-native-async-storage/async-storage`} />
                <CodeBlock lang="bash" title="Without Expo (React Native CLI)" code={`npm install easynat react-native-reanimated react-native-worklets react-native-svg react-native-safe-area-context react-native-root-siblings @react-native-async-storage/async-storage
cd ios && pod install`} />
                <p className="text-sm text-muted">Without Expo, also follow the native setup of each package (Reanimated needs its Babel plugin).</p>
                <div className="overflow-hidden rounded-xl border border-border text-sm">
                    {PEERS.map(([p, d]) => (
                        <div key={p} className="grid gap-1 border-t border-border p-3 first:border-t-0 sm:grid-cols-2">
                            <code className="font-mono text-brand">{p}</code><span className="text-muted">{d}</span>
                        </div>
                    ))}
                </div>
            </section>
            <section className="space-y-3">
                <H2>2. Optional: react-native-webview</H2>
                <p className="text-muted">Only for RichTextEditor, ImageViewer, ImageEditor, PDFViewer and watermarkImage. If it is not installed, those components show a message with the command and everything else works the same.</p>
                <CodeBlock lang="bash" code={`npx expo install react-native-webview`} />
                <p className="text-muted">PDFViewer downloads pdf.js from the internet the first time. To make it work offline, import it once (it adds about 1.5 MB to the app):</p>
                <CodeBlock code={`import 'easynat/pdfjs';`} />
            </section>
            <section className="space-y-3">
                <H2>3. The ThemeProvider</H2>
                <p className="text-muted">Once, at the root of the app.</p>
                <CodeBlock title="App.tsx" code={`import { ThemeProvider } from 'easynat';

export default function App() {
    // defaultMode: 'light' (default), 'dark' or 'system' (follows the device)
    return <ThemeProvider defaultMode="system"><Navigation /></ThemeProvider>;
}`} />
            </section>
            <section className="space-y-3">
                <H2>4. Optional: web</H2>
                <p className="max-w-3xl text-muted">The same components run in the browser with react-native-web. In Expo, install this and open the app with <code>npx expo start --web</code>. The web does not need react-native-webview: an iframe is used instead.</p>
                <CodeBlock lang="bash" code={`npx expo install react-dom react-native-web @expo/metro-runtime`} />
                <p className="max-w-3xl text-muted">In the browser, images and PDFs from other domains can only be edited or opened if their server allows CORS.</p>
            </section>
        </article>
    );
}
