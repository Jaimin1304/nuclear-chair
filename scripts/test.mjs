import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const compiled = spawnSync(
  process.execPath,
  ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.test.json'],
  { stdio: 'inherit' },
);
if (compiled.status !== 0) process.exit(compiled.status ?? 1);
mkdirSync('.test-build', { recursive: true });
writeFileSync('.test-build/package.json', '{"type":"commonjs"}');
const run = spawnSync(
  process.execPath,
  [
    '--test',
    '.test-build/tests/engine.test.js',
    '.test-build/tests/services.test.js',
    '.test-build/tests/i18n.test.js',
    '.test-build/tests/odyssey.test.js',
    '.test-build/tests/technology.test.js',
    '.test-build/tests/startup.test.js',
    '.test-build/tests/rivals.test.js',
    '.test-build/tests/talents.test.js',
  ],
  { stdio: 'inherit' },
);
process.exit(run.status ?? 1);
