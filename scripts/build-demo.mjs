import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, relative, isAbsolute, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, '..');
require('@next/env').loadEnvConfig(root, false);
function generatedDirectory(name) {
  const p = resolve(root, name), r = relative(root, p);
  if (!r || r.startsWith('..') || isAbsolute(r) || !['.demo-build', 'out'].includes(r)) throw Error('Invalid build directory');
  return p;
}
const stage = generatedDirectory('.demo-build');
rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });
for (const name of ['app','lib','public','next.config.mjs','package.json','tsconfig.json','next-env.d.ts','postcss.config.mjs']) {
  cpSync(join(root, name), join(stage, name), { recursive: true });
}
// Static hosting has no server actions or administrator session.
writeFileSync(join(stage, 'app/actions.ts'), `export async function randevuAl(_f: FormData): Promise<void> { throw Error('Demo only'); }
export async function yorumYaz(_f: FormData): Promise<void> { throw Error('Demo only'); }
`);
writeFileSync(join(stage, 'app/admin/page.tsx'), `import { notFound } from 'next/navigation';
export default function Admin() { notFound(); }
`);
const result = spawnSync(process.execPath, [require.resolve('next/dist/bin/next'), 'build'], {
  cwd: stage, stdio: 'inherit',
  env: { ...process.env, DEMO_MODE: 'true', SITE_URL: process.env.SITE_URL || process.env.URL || '' }
});
if (result.status !== 0) process.exit(result.status ?? 1);
const out = generatedDirectory('out');
if (!existsSync(join(stage, 'out', 'index.html'))) throw Error('Static export missing');
rmSync(out, { recursive: true, force: true });
cpSync(join(stage, 'out'), out, { recursive: true });
rmSync(join(out, 'admin'), { recursive: true, force: true });
console.log('Demo hazır: ' + out);
