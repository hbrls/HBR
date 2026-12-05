import { cp, mkdir, rm } from 'node:fs/promises';
import { build } from 'esbuild';

await rm('.dist', { recursive: true, force: true });
await mkdir('.dist', { recursive: true });

await build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  format: 'iife',
  target: ['es2017', 'chrome61'],
  jsx: 'automatic',
  minify: true,
  define: { __ENV__: '"prd"' },
  outdir: '.dist/assets',
  publicPath: './assets',
  loader: { '.png': 'file', '.jpg': 'file' },
  assetNames: '[name]-[hash]',
});

await cp('minitool/index.html', '.dist/index.html');
