// Builds the Vercel Build Output API layout: the client as static files, the API as one function.
// https://vercel.com/docs/build-output-api
import { build } from 'esbuild';
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';

const out = '.vercel/output';
const fn = `${out}/functions/api/summary.func`;

await rm(out, { recursive: true, force: true });
await mkdir(fn, { recursive: true });

await cp('client/dist', `${out}/static`, { recursive: true });

await build({
  entryPoints: ['backend/src/vercel.ts'],
  outfile: `${fn}/index.js`,
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'cjs',
  footer: { js: 'module.exports = module.exports.default;' },
  logLevel: 'warning',
});

const json = (value) => JSON.stringify(value, null, 2);

// the bundle is CommonJS; without this Node would read it as ESM because of the root "type": "module"
await writeFile(`${fn}/package.json`, json({ type: 'commonjs' }));

await writeFile(
  `${fn}/.vc-config.json`,
  json({
    runtime: 'nodejs22.x',
    handler: 'index.js',
    launcherType: 'Nodejs',
    maxDuration: 90,
  }),
);

await writeFile(
  `${out}/config.json`,
  json({
    version: 3,
    routes: [
      { handle: 'filesystem' },
      { src: '/api/.*', status: 404, dest: '/404' },
      // client-side routes such as /result open the app, which then picks the screen
      { src: '/.*', dest: '/index.html' },
    ],
  }),
);

console.log(`Vercel output ready in ${out}`);
