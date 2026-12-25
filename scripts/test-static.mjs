import { spawn } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
const root = resolve(import.meta.dirname, '..', 'out');
async function htmlFiles(dir) {
  const result = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) result.push(...await htmlFiles(p));
    else if (e.name.endsWith('.html')) result.push(p);
  }
  return result;
}
const port = 3187, base = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, [resolve(import.meta.dirname, 'serve-static.mjs')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
try {
  let ready = false;
  for (let i=0;i<50;i++) {
    try { if ((await fetch(base)).ok) { ready=true; break; } } catch {}
    await new Promise(r => setTimeout(r, 100));
  }
  assert(ready, 'Preview server did not start');
  const routes = ['/', '/hizmetler/', '/fiyatlar/', '/kampanyalar/', '/galeri/', '/hakkimizda/', '/ekip/', '/yorumlar/', '/iletisim/', '/randevu/', '/kvkk/'];
  for (const route of routes) {
    const r = await fetch(base + route);
    assert.equal(r.status, 200, route);
    assert((await r.text()).includes('Tanıtım demosu'), 'Missing demo label: ' + route);
  }
  assert.equal((await fetch(base + '/admin/')).status, 404, 'Admin should be unavailable');
  const refs = new Set();
  for (const file of await htmlFiles(root)) {
    const html = await readFile(file, 'utf8');
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const value = m[1].replaceAll('&amp;', '&');
      if (value.startsWith('/') && !value.startsWith('//')) refs.add(value);
      assert(!value.startsWith('https://wa.me/') && !value.startsWith('https://www.google.com/maps'), 'Unexpected external contact link');
    }
  }
  for (const ref of refs) {
    const r = await fetch(base + ref, { method: 'HEAD' });
    assert(r.ok, 'Broken reference ' + ref + ' (' + r.status + ')');
  }
  console.log('OK: ' + routes.length + ' page routes, ' + refs.size + ' local links/assets; admin returns 404.');
} finally { server.kill(); }
