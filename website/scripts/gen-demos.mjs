// Compila los ejemplos en vivo (src/content/demos.ts) para web, con la librería tal y como está en ../src, en public/demos.
// Se compilan con el playground (.playground, que no está en git): por eso el resultado sí se guarda en git.
// Hay que ejecutarlo al cambiar un ejemplo o la librería: npm run demos
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const playground = path.resolve(web, '../.playground');
if (!fs.existsSync(path.join(playground, 'node_modules'))) {
    console.error('Falta .playground (con sus node_modules): se quedan los ejemplos ya compilados de public/demos');
    process.exit(1);
}

const source = fs.readFileSync(path.join(web, 'src/content/demos.ts'), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { DEMOS } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
const slugs = Object.keys(DEMOS);

const live = path.join(playground, 'livedemos');
fs.mkdirSync(live, { recursive: true });
for (const s of slugs) fs.writeFileSync(path.join(live, `${s}.tsx`), DEMOS[s].replaceAll("from 'easynat'", "from '../../src'"));
fs.writeFileSync(path.join(live, 'index.tsx'), `// Generado por website/scripts/gen-demos.mjs
${slugs.map((s, i) => `import D${i} from './${s}';`).join('\n')}
export const LIVE: Record<string, any> = { ${slugs.map((s, i) => `'${s}': D${i}`).join(', ')} };
`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'easynat-demos-'));
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--clear', '--output-dir', tmp], { cwd: playground, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, EXPO_PUBLIC_DEMOS: '1' } });
const dir = path.join(tmp, '_expo/static/js/web');
const bundles = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
if (bundles.length !== 1) throw new Error(`Se esperaba un solo archivo y hay ${bundles.length}`);
const code = fs.readFileSync(path.join(dir, bundles[0]));
fs.rmSync(tmp, { recursive: true });

const out = path.join(web, 'public/demos');
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (/^app\.\w+\.js$/.test(f)) fs.rmSync(path.join(out, f));
const file = `app.${createHash('sha256').update(code).digest('hex').slice(0, 10)}.js`;
fs.writeFileSync(path.join(out, file), code);
fs.writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>easynat demos</title>
<style>html,body,#root{height:100%;margin:0}body{overflow:hidden;font-family:system-ui,sans-serif}#root{display:flex}</style>
</head>
<body><div id="root"></div><script src="/demos/${file}" defer></script></body>
</html>
`);
console.log(`public/demos: ${slugs.length} ejemplos, ${(code.length / 1e6).toFixed(1)} MB`);
