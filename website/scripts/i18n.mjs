// La web se escribe en español; el inglés va en src/i18n/en/*.json ({ "texto en español": "texto en inglés" }).
// Este script busca los textos sin traducir (los nuevos y los que han cambiado) y los que sobran.
//   npm run i18n               lista cuántos faltan (también antes de compilar: avisa, no corta)
//   npm run i18n -- --write f  guarda los que faltan en el archivo f
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const requireJson = createRequire(import.meta.url);

// Carga un módulo de src compilándolo al vuelo
const cache = new Map();
const load = file => {
    const full = [file, `${file}.ts`, `${file}/index.ts`].find(f => fs.existsSync(f) && fs.statSync(f).isFile());
    if (full.endsWith('.json')) return requireJson(full);
    if (cache.has(full)) return cache.get(full);
    const mod = { exports: {} };
    cache.set(full, mod.exports);
    const js = ts.transpileModule(fs.readFileSync(full, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
    new Function('module', 'exports', 'require', js)(mod, mod.exports, id => load(id.startsWith('@/') ? path.join(SRC, id.slice(2)) : path.resolve(path.dirname(full), id)));
    return mod.exports;
};

const found = { content: new Set(), api: new Set() };
// Los campos que no son texto para leer
const SKIP = new Set(['slug', 'imports', 'types', 'functions', 'shots', 'requires', 'modules', 'href']);
const walk = (value, into, key) => {
    if (typeof value === 'string') { if (/[a-záéíóúñ]{2}/i.test(value)) into.add(value); }
    else if (Array.isArray(value)) value.forEach(v => walk(v, into, key));
    else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) if (!SKIP.has(k)) walk(v, into, k);
};
const { COMPONENTS, CATEGORIES } = load(path.join(SRC, 'content'));
walk(COMPONENTS, found.content);
walk(CATEGORIES, found.content);
walk(load(path.join(SRC, 'lib/common-props')).COMMON_PROPS, found.api);
walk(load(path.join(SRC, 'lib/api')).FUNCTION_GROUPS, found.api);
const api = load(path.join(SRC, 'data/api.json'));
for (const t of Object.values(api.types)) { walk(t.doc, found.api); t.members.forEach(m => walk(m.doc, found.api)); }
for (const f of Object.values(api.functions)) { walk(f.doc, found.api); if (f.examples.length) walk(f.examples.join('\n'), found.api); }

const missing = {};
for (const [name, texts] of Object.entries(found)) {
    const file = path.join(SRC, 'i18n/en', `${name}.json`);
    const done = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    missing[name] = [...texts].filter(t => !(t in done));
    const unused = Object.keys(done).filter(t => !texts.has(t));
    console.log(`inglés, ${name}.json: ${texts.size - missing[name].length}/${texts.size}${missing[name].length ? ` · faltan ${missing[name].length}` : ''}${unused.length ? ` · sobran ${unused.length}` : ''}`);
}
const write = process.argv.indexOf('--write');
if (write > 0) fs.writeFileSync(process.argv[write + 1], JSON.stringify(missing, null, 1));
