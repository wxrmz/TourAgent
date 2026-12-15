import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { build } from 'vite';

const root = new URL('..', import.meta.url).pathname;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : join(dir, e.name)));
const sources = [...walk(join(root, 'src')), join(root, 'index.html'), join(root, 'vite.config.js')];

test('в исходниках нет комментариев', () => {
  const patterns = { '.js': /(^|[^:\\'"`])\/\/|\/\*/m, '.css': /\/\*/, '.html': /<!--/ };
  for (const f of sources) {
    const re = patterns[extname(f)];
    if (re) assert.doesNotMatch(readFileSync(f, 'utf8').replace(/https?:\/\/\S+/g, ''), re, f);
  }
});

test('index.html: CSP без сторонних источников', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
  assert.ok(csp, 'нет CSP');
  for (const d of ["default-src 'self'", "script-src 'self'", "object-src 'none'", "base-uri 'none'"]) assert.ok(csp.includes(d), d);
  assert.doesNotMatch(csp, /https?:/);
  assert.doesNotMatch(html.replace(/"https:\/\/schema\.org"/, ''), /(src|href)="https?:/);
});

test('сборка проходит, шрифты локальные и предзагружены', async () => {
  const outDir = mkdtempSync(join(tmpdir(), 'atlas-build-'));
  try {
    await build({ root, logLevel: 'silent', build: { outDir, emptyOutDir: true } });
    const html = readFileSync(join(outDir, 'index.html'), 'utf8');
    assert.equal(html.match(/rel="preload"[^>]+as="font"/g)?.length, 2);
    const assets = readdirSync(join(outDir, 'assets'));
    assert.ok(assets.some((f) => f.endsWith('.woff2')));
    const css = assets.filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(outDir, 'assets', f), 'utf8')).join('');
    assert.doesNotMatch(css, /fonts\.(googleapis|gstatic)/);
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});
