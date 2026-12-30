# Web de easynat

La web y la documentación de la librería, con Next.js (App Router). Vive en el mismo repositorio que la librería
pero es un proyecto aparte: tiene su propio `package.json` y no se publica en npm (la librería solo publica `dist`).

## Comandos

```bash
cd website
npm install
npm run dev      # http://localhost:3000
npm run build    # compila (todas las páginas son estáticas)
npm start        # sirve lo compilado
npm run i18n     # qué textos faltan por traducir al inglés
npm run demos    # recompila los ejemplos en vivo (public/demos) al cambiar un ejemplo o la librería
```

`dev` y `build` ejecutan antes `npm run api`.

## Idiomas

Inglés en `/` y español en `/es`, con las mismas rutas en los dos.

- La documentación (`src/content` y los comentarios del código) se escribe en español. Su inglés está en `src/i18n/en/*.json`:
  `"texto en español": "texto en inglés"`. Si cambia un texto, `npm run i18n` lo cuenta como que falta (`-- --write archivo.json`
  los guarda) y mientras tanto se ve en español.
- Las guías, la portada y la privacidad van enteras en cada idioma: `src/guides/en` y `src/guides/es`.
- Los menús y textos de la interfaz, en `src/i18n/ui.ts`.
- Las direcciones antiguas en español redirigen a `/es` (`firebase.json`).

## Ejemplos en vivo

Están en `src/content/demos.ts`, por componente:

- **En la web:** se ven en la propia página, desde `public/demos`. Se recompilan con `npm run demos` (usa `../.playground`) y se guardan en git.
- **En el móvil:** con Expo Snack y un código QR. Snack instala easynat desde npm, así que el botón está apagado hasta publicarlo: entonces, pon `NEXT_PUBLIC_SNACK=1` en `website/.env.local` y vuelve a publicar la web.

## De dónde sale cada cosa

| Qué | Dónde |
|---|---|
| Props, tipos y funciones | `src/data/api.json`, generado por `scripts/gen-api.mjs` leyendo `../src` con el compilador de TypeScript. **No se edita a mano**: si cambian los tipos o los comentarios de la librería, la web se actualiza sola al compilar |
| Descripción, ejemplos y variantes de cada componente | `src/content/*.ts` (un objeto por componente) |
| Guías (instalación, props de estilo, tema, idiomas) | `src/guides/{en,es}/*.tsx` |
| Páginas que comparten los dos idiomas (componente, funciones, tipos, galería) | `src/views/*.tsx` |
| Capturas | `public/shots/*.png`, sacadas de la app de pruebas (`.playground`) en modo captura |
| Descripción de las props sin comentario en el código | `src/lib/common-props.ts` (las que se repiten: `variant`, `size`, `_text`…) |

### Añadir un componente

1. Un objeto más en el archivo de su categoría de `src/content/`: `slug`, `name`, `summary`, `description`, `features`, `examples`
   y `types` (los nombres de sus tipos de props, tal como se exportan).
2. Si tiene captura, el nombre del archivo en `shots`.
3. Su traducción en `src/i18n/en/content.json` (`npm run i18n`).

La página, el menú, la galería y el sitemap salen solos.

### Rehacer las capturas

La app de pruebas tiene un modo captura: con `EXPO_PUBLIC_MENU_CHECK=shots` pregunta cada medio segundo a
`http://10.0.2.2:8099/shot.json` (el ordenador, visto desde el emulador de Android) qué demo enseñar, a qué altura y si
lanzar una acción (abrir el visor, el editor, un spinner…). Así se cambia de pantalla sin recompilar. Ver
`.playground/ShotHost.tsx`.

## Google (Search Console)

Para verificar la web en Search Console con la etiqueta meta, pon el código en `website/.env.local`:

```bash
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=el-codigo-que-da-google
```

y vuelve a publicar (`npm run deploy`). Después, en Search Console, envía `https://easynat.web.app/sitemap.xml`.

## Comentarios

El botón flotante guarda los comentarios en Firestore (proyecto `easynat`), en la misma base que la web de Fastle. Los de esta web se leen en
`/admin/`, una ruta sin enlaces que pide la cuenta de admin. El código está en `src/lib/comments.ts`.

Las reglas de la base están en el proyecto de Fastle (`website/firebase/firestore.rules`) y **se suben solo desde allí**.

## Despliegue

La web es estática (`output: 'export'`: todo se genera en `out/` al compilar) y está en Firebase Hosting, en el proyecto
`easynat` (https://easynat.web.app):

```bash
cd website
npm run deploy      # compila y sube a Firebase (hace falta `npx firebase-tools login` la primera vez)
```

La URL del sitio para el sitemap, las canónicas y las metaetiquetas va en `NEXT_PUBLIC_SITE_URL` (por defecto
`https://easynat.web.app`); si se pone un dominio propio, hay que cambiarla y volver a publicar.
