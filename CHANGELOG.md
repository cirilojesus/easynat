# Cambios

## Próxima versión

- **ReadMore en web:** con un texto, el enlace «Leer más» no salía nunca. Ahora sí; `triggerPlacement="inline"` en web se pone debajo.
- **Web con ratón:** Select y DatePicker se abren como un desplegable junto a su campo (debajo o, si no cabe, encima), no como
  una hoja desde abajo. El Select se maneja con las flechas y Enter. Los Tooltip se abren al pasar el ratón por encima.
- **Web en pantallas anchas (640 px o más):** los Modal salen centrados, con 560 px de ancho como
  máximo y el alto de su contenido, y los avisos de
  `showAlert` no ocupan todo el ancho. Se cambia como siempre, con `_contentStyle` y `animationType`.
- En iOS, Android y el navegador del móvil no cambia nada de esto.

## 1.0.0

La primera versión publicada de easynat.

### Últimos cambios antes de publicar

- **Más ligera:** el código de la librería en una app baja de 143 a 115 KB (minificado y con gzip). El código que se ejecuta dentro de los WebView va minificado, `dist` son módulos ES sin comentarios (los tipos sí los llevan) y en web solo entra lo que se usa: `Box` y `Button` son 11 KB sin contar dependencias.
- **Funciona en web** (react-native-web): los mismos componentes en el navegador. PDFViewer, RichTextEditor, ImageEditor, ImageViewer y `watermarkImage` usan un iframe aislado en vez de `react-native-webview`. Escape hace de botón atrás (modales, menús, tooltips, spinner), el ratón dibuja y arrastra, y "tocar fuera" funciona con clics.
- **Temas propios** además de `light` y `dark`: `theme={{ ocean: { extends: 'dark', colors: {…} } }}` y `setMode('ocean')`, que se recuerda. `useTheme()` da también `themes` (los nombres) y `colorScheme` (si el que se ve es claro u oscuro).
- **Props por tamaño de pantalla:** `_xs`, `_sm` (576), `_md` (768), `_lg` (992), `_xl` (1200) y `_xxl` (1400) en todos los componentes, también en el tema, y con `variant` y `size`. Los anchos se cambian en `theme.light.breakpoints`. Hooks `useBreakpoint` y `useBreakpointValue`.
- **Icon usa youricons** (cambio incompatible): `<Icon name="heart" variant="duotone" />`. Ya no hace falta `@expo/vector-icons` ni se cargan sus fuentes (unos 4 MB). Los iconos de otras librerías se pasan como componente: `as={Feather}` en vez de `as="Feather"` (con el texto sale un aviso y se busca ese nombre en youricons).
- **DatePicker girado:** con poco alto (móvil en horizontal) el calendario pasa a dos columnas y las listas se acortan, así que cabe entero. Se adapta también si se gira abierto.
- **Área segura a los lados:** con el móvil girado, `Modal` (y `openModal`, Select, DatePicker), `Menu`, `Tooltip` y `showAlert` ya no se meten bajo la cámara ni la barra de navegación. Los modales con `h: 'auto'` tampoco pasan de la barra de estado. Se quita con `safeAreaLeft={false}` y `safeAreaRight={false}`. ImageViewer, ImageEditor y PDFViewer siguen de borde a borde, con sus botones dentro.
- **Modal: al girar el móvil** con el modal abierto, la animación de cierre usa el tamaño nuevo de la pantalla.
- **Modal: cierra el teclado al abrirse.** Si un campo tenía el foco, el teclado se quedaba abierto encima del modal (también con `openModal`).
- **Pruebas:** `datepicker.js` acepta las horas coreanas con o sin 시/분: con ICU 79 (Node 26) el formato de 24 h coreano es "08:05:00".
- **Menu en Android (edge-to-edge):** el menú ya no tapa el botón que lo abre. Se medía el trigger con `measureInWindow`, que en Android resta la barra de estado, mientras que el Portal empieza en y = 0; ahora se mide con `measure` (pageX/pageY), la misma referencia que el Portal, en iOS y Android.
- **SearchInput** (`listType="absolute"`): mismo cambio; el espacio libre arriba y abajo del input ya no sale desplazado en Android.
- **Menu: márgenes como desplazamiento.** `m`, `mx`, `my`, `mt`, `mb`, `ml` y `mr` (o `margin…` en `style` o en el tema) mueven la caja en cualquier dirección (x = izquierdo − derecho, y = superior − inferior, también negativos) y se aplican antes de ajustarla a la pantalla, así que no se sale. Antes `mr` y `mb` no hacían nada y `ml` / `mt` podían sacarla de la pantalla.
- **Nuevos componentes:**
  - `Tooltip`: burbuja junto a un elemento. Se abre al tocar o mantener pulsado, va arriba o abajo según el sitio, sigue al elemento al hacer scroll, con flecha que apunta a su centro, y se cierra sola, al tocar fuera o con atrás. Con `mode="absolute"` se pinta junto al trigger, sin Portal.
  - `Breadcrumbs`: ruta de navegación con variantes `text`, `underline`, `chips` y `arrows`; `maxItems` con "…" que abre un menú con los ocultos; `options` para un desplegable en un elemento; separador `chevron`, `slash` o propio; `scrollable`, `startContent` y `endContent`.
  - `ReadMore`: recorta un texto a `numberOfLines` (o cualquier contenido a `maxHeight`) con "Leer más" / "Leer menos", que solo sale si no cabe. Enlace debajo, al final de la última línea (`inline`) o flotante (`overlay`); degradado (`fade`), chevron, alineación, altura animada en el hilo de UI (Reanimated), `collapsed` (resumen propio) y `renderTrigger`.
- **`watermarkImage(uri, opciones)`:** graba una marca de agua de texto en una imagen y devuelve la nueva (`dataUri`, `base64`, `width`, `height`). Es una función: crea un WebView invisible, dibuja en un canvas y lo quita sola (necesita `react-native-webview`). Esquinas, centro o mosaico en diagonal (`tile`), varias líneas, `date`, colores, fondo, negrita, `maxSize` y jpeg/png.
- **Props de estilo solo en `style`:** `flex`, `bg`, `p`, `w`… ya no llegan sueltas al componente nativo (Box, Text, Pressable, ScrollView, FlatList, Image y KeyboardAvoidingView). Con Fabric, una prop suelta como `flex` contaba como estilo: `<KeyboardAvoidingView flex={1} behavior="height">` no encogía con el teclado (pisaba el `flex: 0` que pone React Native); con `style={{ flex: 1 }}` sí.
- **`ago(fecha, ahora?)`:** tiempo relativo corto en el idioma actual ("ahora", "hace 5 min", "hace 3 h", "hace 2 d"; desde 30 días, la fecha). Acepta milisegundos, `Date` o texto.
- **`import 'easynat/pdfjs'`:** acceso corto para usar PDFViewer sin internet (`easynat/dist/utils/pdfjs` sigue funcionando).
- **Image:** sin `size` ni tamaño propio ocupa todo el ancho (`100%`) con la proporción real de la imagen (antes 50×50). Con `size` sigue siendo cuadrada. En una fila (`flexDir="row"`), varias imágenes sin ancho se reparten el espacio (`flexShrink: 1`), y con `flex` mantienen su proporción. Mientras no se conoce la proporción usa 16:9 y la toma también al cargar (con `data:` URIs en Android `getSize` falla y antes quedaba con alto 0). Si no carga, muestra un hueco gris con un icono (y el texto de `alt`) en vez de una caja vacía, y al cambiar de `source` lo vuelve a intentar.
- **Input multiline (textarea):** el label flotante, en reposo, va en la primera línea y no en el centro de la caja; el texto empieza arriba (`textAlignVertical="top"` por defecto).
- **PDFViewer, contraseña:** al pulsar «Abrir» o «Cancelar» se cierra el teclado (en Android se quedaba abierto encima del PDF).
- **`getPdfJs()`:** devuelve el pdf.js registrado (`{ version, main, worker }`, o `null`) para usarlo en tus propios WebView sin descargar nada. Sigue siendo pdf.js 3.11.174 (script clásico, iOS 15+): se probó la 6.5 y, en iPhone, con planos escaneados grandes (A0, 11 MB) gastaba tanta memoria que iOS cerraba el WebView; la 3.11 los abre.
- **Button: `loadingOnPress` ahora es `false` por defecto.** Si `onPress` devuelve una promesa ya no sale el spinner salvo con `loadingOnPress`. El `feedback` sigue esperando a que termine la promesa.

### Lo que incluye

- **Base:** ThemeProvider, Box (más de 30 variantes combinables: tarjetas, etiquetas, filas, rejillas `grid_sm` … `grid_xl` con `col_1` … `col_6`, avatares, separadores), Text (h1–h6 y variantes de texto), Pressable, Icon, Image, ScrollView, FlatList, EALinearGradient, KeyboardAvoidingView, StatusBar y Portal.
- **Tema:** props de estilo cortas (escala ×4), variantes por componente desde el tema, varias variantes a la vez (`variant="card row_between"`) y `useThemeProps` para tus componentes.
- **Modo oscuro:** colores semánticos (`background`, `surface`, `border`, `text`…), escala de grises invertida, `defaultMode` (`light`, `dark` o `system`) y `setMode` / `toggleTheme`, que se recuerdan.
- **Botones:** Button (solid, subtle, outline, ghost, link y unstyled; carga por prop, ref o promesa; interruptor; cambio de contenido animado al pulsar), HoldButton y SlideButton.
- **Formularios:** Input, Select (options o Select.Item, búsqueda, varias opciones, grupos, clearable), Slider (valor o rango, marcas, burbuja), SearchInput, CheckBox, Radio, Switch, DatePicker y EAForm (FormGroupRef y Control) con 20 reglas de validación, errores del servidor y campos dinámicos.
- **Avisos y capas:** showAlert, Spinner y showSpinner a pantalla completa, ProgressBar, Skeleton, Modal y openModal, Menu con submenús.
- **Disposición y animación:** Collapse, Accordion, Carousel y Stagger.
- **Datos:** Table, Filter, AsyncList con ListStore y Chart (línea, área, sparkline, barras, columnas, tarta, donut y progreso).
- **Contenido y multimedia** (con `react-native-webview`): RenderHTML, RichTextEditor, ImageViewer, ImageEditor y PDFViewer.
- **Idiomas:** `initTranslate`, `t`, `useI18n` y los textos de la librería en español e inglés.
