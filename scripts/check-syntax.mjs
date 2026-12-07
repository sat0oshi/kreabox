#!/usr/bin/env node
// Syntax check for every JS file of the game (used by CI): npm run check
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const files = [
  'main.cjs', 'preload.cjs', 'brain-service.cjs', 'owned-ai.cjs',
  ...readdirSync('app').filter(f => f.endsWith('.js')).map(f => join('app', f)),
];

let failed = 0;
for (const file of files) {
  const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (r.status !== 0) {
    failed++;
    console.error('✗ ' + file + '\n' + r.stderr);
  }
}
console.log(`${files.length - failed}/${files.length} files OK`);
process.exit(failed ? 1 : 0);
