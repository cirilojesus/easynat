<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://easynat.web.app/logo/logo-dark.png">
    <img src="https://easynat.web.app/logo/logo.png" alt="easynat" width="360">
  </picture>
</p>

# easynat

[English](https://github.com/cirilojesus/easynat/blob/master/README.md) · **Español**

Componentes de React Native listos para usar en iOS, Android y web, con tema claro y oscuro, props de estilo cortas y variantes que se combinan.

📖 **Documentación y ejemplos en vivo: [easynat.web.app/es](https://easynat.web.app/es/)**

## Qué trae

| | |
|---|---|
| **Base** | ThemeProvider, Box (30+ variantes: tarjetas, etiquetas, rejillas…), Text (h1–h6, caption…), Pressable, Icon, Image, ScrollView, FlatList, LinearGradient, KeyboardAvoidingView, StatusBar, Portal |
| **Botones** | Button (solid, subtle, outline, ghost, link; carga, interruptor, cambio al pulsar), HoldButton (mantener), SlideButton (deslizar para confirmar) |
| **Formularios** | Input, Select (búsqueda, varias opciones, grupos), Slider (valor o rango), SearchInput, CheckBox, Radio, Switch, DatePicker (fechas, rangos, horas), EAForm con 20 reglas de validación |
| **Avisos y carga** | showAlert, Spinner y showSpinner a pantalla completa, ProgressBar, Skeleton |
| **Capas** | Modal (también openModal desde cualquier parte), Menu (anidados), Tooltip |
| **Disposición** | Collapse, Accordion, Breadcrumbs, Carousel, Stagger (animaciones en cascada) |
| **Datos** | Table (orden, colspan, totales, filas desplegables), Filter, AsyncList (listas infinitas con caché), Chart (línea, área, barras, tarta…) |
| **Contenido y multimedia** | ReadMore, RenderHTML, RichTextEditor, ImageViewer, ImageEditor, PDFViewer, watermarkImage |

Además: modo oscuro con colores semánticos, idiomas (i18n) con el idioma del dispositivo, y funciones como `withAlpha`, `formatDate` o `useKeyboard`.

## Instalación

Con Expo:

```bash
npx expo install easynat react-native-reanimated react-native-worklets react-native-svg react-native-safe-area-context react-native-root-siblings @react-native-async-storage/async-storage
```

Sin Expo (React Native CLI): instala los mismos paquetes con `npm install` y sigue la instalación nativa de cada uno
(Reanimated necesita su plugin de Babel).

`react-native-worklets` solo hace falta con Reanimated 4.

### Web

Funciona con react-native-web. En Expo, `npx expo install react-dom react-native-web @expo/metro-runtime` y `npx expo start --web`.
Con ratón, Select y DatePicker se abren junto a su campo y los Tooltip al pasar por encima.

### Opcional: componentes con WebView

RichTextEditor, ImageViewer, ImageEditor y PDFViewer necesitan `react-native-webview`. Si no lo usas, o solo compilas para web, no hace falta instalarlo:

```bash
npx expo install react-native-webview
```

El PDFViewer descarga pdf.js de internet la primera vez. Para que funcione sin conexión, impórtalo una vez en tu app (añade unos 1,5 MB):

```ts
import 'easynat/pdfjs';
```

## Empezar

Envuelve la app en el `ThemeProvider` (una vez, en la raíz):

```tsx
import { ThemeProvider, Box, Text, Button, showAlert } from 'easynat';

export default function App() {
    return (
        <ThemeProvider defaultMode="system">
            <Box variant="screen" safeArea p={4} gap={3}>
                <Text variant="h3">Hola 👋</Text>
                <Box variant="card row_between">
                    <Text>Pedido #1024</Text>
                    <Box variant="badge_sm">Nuevo</Box>
                </Box>
                <Button onPress={() => showAlert('Guardado', 'success')}>Guardar</Button>
            </Box>
        </ThemeProvider>
    );
}
```

### Props de estilo

Todas las cajas aceptan props cortas. Los números de 0.5 a 6 van en una escala ×4 (`p={3}` = 12 px); el resto en px.
Los colores se usan por nombre del tema:

```tsx
<Box p={4} mt={2} bg="primary.50" rounded={3} shadow={2} flexDir="row" gap={2} />
```

Por tamaño de pantalla, de menor a mayor (`_sm` 576, `_md` 768, `_lg` 992, `_xl` 1200, `_xxl` 1400):

```tsx
<Box gap={2} _md={{ flexDir: 'row', p: 6 }} />
```

### Iconos

Los de [youricons](https://youricons-3af51.web.app), sin fuentes que cargar. Los de otra librería, con `as`:

```tsx
<Icon name="heart" variant="duotone" color="danger.100" />
<Icon as={Feather} name="feather" />
```

### Tema y modo oscuro

Solo se pone lo que cambia; lo de `light` vale también para el oscuro:

```tsx
const theme = {
    light: {
        colors: { 'primary.100': '#0EA5E9' },
        components: { Button: { rounded: 2, variants: { pill: { rounded: 40 } } } },
    },
    dark: { colors: { background: '#000000' } },
    // Los temas que quieras, a partir de otro: setMode('ocean')
    ocean: { extends: 'dark', colors: { background: '#04121f', 'primary.100': '#22d3ee' } },
};

<ThemeProvider theme={theme} defaultMode="system">…</ThemeProvider>

const { mode, setMode, toggleTheme } = useTheme();
```

Las variantes se combinan con espacios: `<Box variant="card row_between">`, `<Text variant="small muted">`.

## Requisitos

- React 18.2+, React Native 0.72+ y Reanimated 3.3+ (Expo SDK 49 o superior).
- Probado con Expo SDK 57, React Native 0.86, React 19 y Reanimated 4.5, en Android e iOS.
- Escrito en TypeScript: los tipos van incluidos.

## Más del mismo autor

- **[youricons](https://youricons-3af51.web.app/es/)**: 2.515 iconos gratis en 11 estilos, para web y apps.
- **[Fastle](https://fastle-ui.web.app/es/)**: componentes web para React, Vue, Angular, Svelte y HTML.

## Licencia

[MIT](./LICENSE) © Jesús Ruiz
