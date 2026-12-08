// The pattern tool's site. `npm run dev` serves it at http://localhost:1481; `npm run build`
// writes the finished site to docs/, which is what GitHub Pages serves.
import { svelte } from '@sveltejs/vite-plugin-svelte';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const here = path.dirname(fileURLToPath(import.meta.url));

// GitHub Pages would otherwise run the site through Jekyll, which leaves out some files.
const noJekyll = {
  name: 'no-jekyll',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' });
  },
};

export default defineConfig({
  // Every address in the built site is relative, so it works under any GitHub Pages path.
  base: './',
  plugins: [noJekyll, svelte({ configFile: false })],
  clearScreen: false,
  publicDir: false,
  build: {
    target: 'chrome120',
    outDir: path.join(here, 'docs'),
    emptyOutDir: true,
    rollupOptions: { input: { index: path.join(here, 'index.html'), app: path.join(here, 'app.html') } },
  },
  server: { port: 1481, strictPort: true },
});
