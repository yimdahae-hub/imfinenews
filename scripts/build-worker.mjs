import { cp, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
await Promise.all([
  mkdir(new URL('dist/server/', root), { recursive: true }),
  mkdir(new URL('dist/.openai/', root), { recursive: true }),
]);
await Promise.all([
  cp(new URL('out/', root), new URL('dist/client/', root), { recursive: true }),
  cp(new URL('worker/index.mjs', root), new URL('dist/server/index.js', root)),
  cp(new URL('.openai/hosting.json', root), new URL('dist/.openai/hosting.json', root)),
  cp(new URL('drizzle/', root), new URL('dist/.openai/drizzle/', root), { recursive: true }),
]);
