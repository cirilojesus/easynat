<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://easynat.web.app/logo/logo-dark.png">
    <img src="https://easynat.web.app/logo/logo.png" alt="easynat" width="360">
  </picture>
</p>

# easynat

**English** · [Español](https://github.com/cirilojesus/easynat/blob/master/README.es.md)

Ready-to-use React Native components for iOS, Android and web, with light and dark themes, short style props and variants you can combine.

📖 **Documentation and live examples: [easynat.web.app](https://easynat.web.app)**

## What's inside

| | |
|---|---|
| **Basics** | ThemeProvider, Box (30+ variants: cards, badges, grids…), Text (h1–h6, caption…), Pressable, Icon, Image, ScrollView, FlatList, LinearGradient, KeyboardAvoidingView, StatusBar, Portal |
| **Buttons** | Button (solid, subtle, outline, ghost, link; loading, toggle, feedback on press), HoldButton (press and hold), SlideButton (slide to confirm) |
| **Forms** | Input, Select (search, multiple, groups), Slider (value or range), SearchInput, CheckBox, Radio, Switch, DatePicker (dates, ranges, times), EAForm with 20 validation rules |
| **Feedback** | showAlert, Spinner and full-screen showSpinner, ProgressBar, Skeleton |
| **Overlays** | Modal (also openModal from anywhere), Menu (nested), Tooltip |
| **Layout** | Collapse, Accordion, Breadcrumbs, Carousel, Stagger (staggered animations) |
| **Data** | Table (sorting, colspan, totals, expandable rows), Filter, AsyncList (infinite lists with cache), Chart (line, area, bars, pie…) |
| **Content and media** | ReadMore, RenderHTML, RichTextEditor, ImageViewer, ImageEditor, PDFViewer, watermarkImage |

Also: dark mode with semantic colors, translations (i18n) that follow the device language, and helpers such as `withAlpha`, `formatDate` or `useKeyboard`.

## Installation

With Expo:

```bash
npx expo install easynat react-native-reanimated react-native-worklets react-native-svg react-native-safe-area-context react-native-root-siblings @react-native-async-storage/async-storage
```

Without Expo (React Native CLI): install the same packages with `npm install` and follow the native setup of each one
(Reanimated needs its Babel plugin).

`react-native-worklets` is only needed with Reanimated 4.

### Web

It works with react-native-web. In Expo, run `npx expo install react-dom react-native-web @expo/metro-runtime` and then `npx expo start --web`.
With a mouse, Select and DatePicker open next to their field, and Tooltips open on hover.

### Optional: components that use a WebView

RichTextEditor, ImageViewer, ImageEditor, PDFViewer and watermarkImage need `react-native-webview`. If you don't use them, or you only build for web, you don't need to install it:

```bash
npx expo install react-native-webview
```

PDFViewer downloads pdf.js the first time. To make it work offline, import it once in your app (it adds about 1.5 MB):

```ts
import 'easynat/pdfjs';
```

## Getting started

Wrap your app in `ThemeProvider` (once, at the root):

```tsx
import { ThemeProvider, Box, Text, Button, showAlert } from 'easynat';

export default function App() {
    return (
        <ThemeProvider defaultMode="system">
            <Box variant="screen" safeArea p={4} gap={3}>
                <Text variant="h3">Hello 👋</Text>
                <Box variant="card row_between">
                    <Text>Order #1024</Text>
                    <Box variant="badge_sm">New</Box>
                </Box>
                <Button onPress={() => showAlert('Saved', 'success')}>Save</Button>
            </Box>
        </ThemeProvider>
    );
}
```

### Style props

Every box takes short props. Numbers from 0.5 to 6 use a ×4 scale (`p={3}` = 12 px); the rest are px.
Colors are used by their theme name:

```tsx
<Box p={4} mt={2} bg="primary.50" rounded={3} shadow={2} flexDir="row" gap={2} />
```

By screen size, from small to large (`_sm` 576, `_md` 768, `_lg` 992, `_xl` 1200, `_xxl` 1400):

```tsx
<Box gap={2} _md={{ flexDir: 'row', p: 6 }} />
```

### Icons

From [youricons](https://youricons-3af51.web.app), with no fonts to load. Icons from another library go in `as`:

```tsx
<Icon name="heart" variant="duotone" color="danger.100" />
<Icon as={Feather} name="feather" />
```

### Theme and dark mode

You only write what changes; whatever you set in `light` also applies to dark:

```tsx
const theme = {
    light: {
        colors: { 'primary.100': '#0EA5E9' },
        components: { Button: { rounded: 2, variants: { pill: { rounded: 40 } } } },
    },
    dark: { colors: { background: '#000000' } },
    // As many themes as you want, based on another one: setMode('ocean')
    ocean: { extends: 'dark', colors: { background: '#04121f', 'primary.100': '#22d3ee' } },
};

<ThemeProvider theme={theme} defaultMode="system">…</ThemeProvider>

const { mode, setMode, toggleTheme } = useTheme();
```

Combine variants with spaces: `<Box variant="card row_between">`, `<Text variant="small muted">`.

## Requirements

- React 18.2+, React Native 0.72+ and Reanimated 3.3+ (Expo SDK 49 or later).
- Tested with Expo SDK 57, React Native 0.86, React 19 and Reanimated 4.5, on Android and iOS.
- Written in TypeScript: types are included.

## More from the same author

- **[youricons](https://youricons-3af51.web.app)**: 2,515 free icons in 11 styles, for web and apps.
- **[Fastle](https://fastle-ui.web.app)**: web components for React, Vue, Angular, Svelte and HTML.

## License

[MIT](./LICENSE) © Jesús Ruiz
