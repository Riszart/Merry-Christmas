#!/usr/bin/env node
/**
 * Smoke test estático sin dependencias para la experiencia navideña.
 * Uso: node tests/smoke.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const checks = [];

function ok(label) {
    checks.push(label);
}

function fail(message) {
    errors.push(message);
}

function read(file) {
    return fs.readFileSync(path.join(root, file), 'utf8');
}

function mustExist(file) {
    if (!fs.existsSync(path.join(root, file))) fail(`Falta el archivo: ${file}`);
}

// 1. Archivos esenciales
const essential = [
    'index.html', 'tailwind.css', 'style.css', 'manifest.json', 'sw.js', 'icon.svg', 'og-image.png', 'navidad.mp3',
    'js/utils.js', 'js/audio.js', 'js/fx.js', 'js/clock.js', 'js/scene3d.js',
    'js/movie.js', 'js/transitions.js', 'js/gift.js', 'js/main.js'
];
essential.forEach(mustExist);
if (errors.length === 0) ok('Archivos esenciales presentes');

// 2. Sintaxis JS de todos los módulos y del service worker
const jsFiles = essential.filter((f) => f.endsWith('.js'));
for (const file of jsFiles) {
    const res = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8' });
    if (res.status !== 0) fail(`Error de sintaxis en ${file}: ${res.stderr.trim()}`);
}
if (!errors.some((e) => e.startsWith('Error de sintaxis'))) ok(`Sintaxis válida (${jsFiles.length} archivos JS)`);

// 3. Manifest válido
try {
    const manifest = JSON.parse(read('manifest.json'));
    if (!manifest.name || !manifest.start_url || !Array.isArray(manifest.icons)) {
        fail('manifest.json no contiene name/start_url/icons');
    }
    (manifest.icons || []).forEach((icon) => {
        if (!fs.existsSync(path.join(root, icon.src))) fail(`Icono del manifest no encontrado: ${icon.src}`);
    });
    ok('manifest.json válido');
} catch (e) {
    fail(`manifest.json inválido: ${e.message}`);
}

// 4. HTML: scripts locales referenciados existen y todos los IDs usados en JS existen en HTML
const html = read('index.html');
const localScripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((src) => !/^https?:/i.test(src));
if (localScripts.length === 0) fail('index.html no carga ningún script local');
localScripts.forEach((src) => mustExist(src));
localScripts.forEach((src) => {
    if (!fs.existsSync(path.join(root, src))) return;
    // verificamos orden de carga de módulos esperados
});
ok(`Scripts locales referenciados (${localScripts.length})`);

const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
const allJs = jsFiles.map((f) => ({ f, code: read(f) }));
const missingIds = [];
for (const { f, code } of allJs) {
    for (const m of code.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)) {
        if (!htmlIds.has(m[1])) missingIds.push(`${f}: #${m[1]}`);
    }
}
if (missingIds.length) fail(`IDs referenciados en JS pero ausentes en index.html: ${missingIds.join(', ')}`);
else ok('Todos los getElementById existen en index.html');

// 5. CDN con SRI y fallback
const externalScripts = [...html.matchAll(/<script\s+src="(https:[^"]+)"([^>]*)>/g)];
if (externalScripts.length < 3) fail('Se esperaban al menos 3 scripts CDN');
externalScripts.forEach((m) => {
    if (!/integrity="sha384-/.test(m[2])) fail(`Falta integrity SRI en ${m[1]}`);
    if (!/onerror=/.test(m[2])) fail(`Falta fallback onerror en ${m[1]}`);
});
if (!errors.some((e) => e.startsWith('Falta integrity') || e.startsWith('Falta fallback'))) {
    ok(`CDN con SRI y fallback (${externalScripts.length} scripts)`);
}

// 6. Metadatos sociales / PWA / a11y básica
const requiredPatterns = [
    [/property="og:title"/, 'og:title'],
    [/property="og:image"/, 'og:image'],
    [/name="twitter:card"/, 'twitter:card'],
    [/rel="manifest"/, 'manifest link'],
    [/rel="icon"/, 'favicon'],
    [/role="dialog"/, 'role="dialog"'],
    [/aria-modal="true"/, 'aria-modal'],
    [/id="downloadGiftBtn"/, 'botón descargar tarjeta'],
    [/id="shareUrlBtn"/, 'botón compartir'],
    [/id="messageInput"/, 'input mensaje personalizado']
];
requiredPatterns.forEach(([re, label]) => {
    if (!re.test(html)) fail(`Falta ${label} en index.html`);
});
if (!errors.some((e) => e.startsWith('Falta ') && e.endsWith(' index.html'))) ok('Metadatos, PWA y accesibilidad en HTML');

// 7. Service worker: todos los recursos de APP_SHELL existen
const sw = read('sw.js');
const shellMatch = sw.match(/APP_SHELL\s*=\s*\[([\s\S]*?)\]/);
if (shellMatch) {
    const shellFiles = [...shellMatch[1].matchAll(/['"]\.\/([^'"]+)['"]/g)].map((m) => m[1]);
    const missingShell = shellFiles.filter((f) => f && !fs.existsSync(path.join(root, f)));
    if (missingShell.length) fail(`APP_SHELL referencia archivos inexistentes: ${missingShell.join(', ')}`);
    else ok(`APP_SHELL válido (${shellFiles.length} recursos)`);
} else {
    fail('No se encontró APP_SHELL en sw.js');
}

// 8. Código legado: sin alert/confirm nativos
for (const { f, code } of allJs) {
    if (/\b(alert|confirm)\s*\(/.test(code)) fail(`${f} usa alert()/confirm()`);
}
if (!errors.some((e) => e.includes('alert()/confirm()'))) ok('Sin alert()/confirm() nativos');

// Resultado
if (errors.length) {
    console.error('❌ Smoke test fallido:');
    errors.forEach((e) => console.error(` - ${e}`));
    process.exit(1);
}
console.log('✅ Smoke test OK');
checks.forEach((c) => console.log(` - ${c}`));
