import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const command = process.argv[2];
if (!['build','start','dev'].includes(command)) throw Error('Invalid command');
const result = spawnSync(process.execPath, [require.resolve('next/dist/bin/next'), command], {
  stdio: 'inherit', env: { ...process.env, DEMO_MODE: 'false' }
});
process.exit(result.status ?? 1);
