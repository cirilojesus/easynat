// Compila la librería en dist: el JS sin comentarios (los .d.ts sí los llevan: son la ayuda del editor) y el código que
// se ejecuta dentro de los WebView, minificado (va como texto, así que ni Metro ni nadie lo minifica después).
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { transformSync } = require('esbuild');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const tsc = (...args) => execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', root, ...args], { stdio: 'inherit' });

fs.rmSync(dist, { recursive: true, force: true });
tsc('--declaration', 'false', '--removeComments');
tsc('--emitDeclarationOnly');

// Navegadores antiguos: el WebView de Android 7 (Chrome 61) y Safari 11. Sin caracteres no ASCII (Hermes guardaría el texto a 2 bytes por letra)
const minify = code => {
    const out = transformSync(code, { minify: true, target: ['chrome61', 'safari11'], charset: 'ascii', legalComments: 'none' }).code.trim();
    if (/<\/script/i.test(out)) throw new Error('Un script de WebView contiene </script');
    return out;
};
let scripts = 0;
for (const file of fs.readdirSync(dist, { recursive: true }).filter(f => f.endsWith('.js') && !f.endsWith('pdfjs.js'))) {
    const p = path.join(dist, file);
    const before = fs.readFileSync(p, 'utf8');
    const after = before
        // String.raw`(function () { … })();`
        .replace(/String\.raw\s*`([^`]*)`/g, (all, raw) => {
            // Dentro de String.raw, ${'$'} es la forma de escribir un $ delante de una llave
            const code = raw.replace(/\$\{'\$'\}/g, () => '$');
            if (raw.replace(/\$\{'\$'\}/g, '').includes('${')) throw new Error(`${file}: String.raw con valores dentro`);
            scripts++;
            return JSON.stringify(minify(code));
        })
        // `<script>(function () { … })();</script>`
        .replace(/(`[^`]*<script>)\s*(\(function[^`$]*?)(<\/script>[^`]*`)/g, (all, open, code, close) => {
            if (code.includes('\\')) return all;
            scripts++;
            return open + minify(code).replace(/[\\`]|\$\{/g, '\\$&') + close;
        })
        // Ver src/Icon.tsx
        .replace(/const (\{ YIcon \}) = require\(("youricons\/native")\);/, 'import $1 from $2;');
    if (file === 'Icon.js' && !after.includes('import { YIcon } from "youricons/native"')) throw new Error('Icon.js: no se ha encontrado el require de youricons/native');
    if (after !== before) fs.writeFileSync(p, after);
}
if (scripts < 6) throw new Error(`Solo se han minificado ${scripts} scripts de WebView: ha cambiado cómo se escriben`);
console.log(`dist listo (${scripts} scripts de WebView minificados)`);
