import { defineConfig } from 'vite';
import { fill } from './tools/templates.mjs';

export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: { main: 'index.html', privacy: 'privacidade.html', notfound: '404.html', universe: 'universo/index.html', conceptA: 'conceito-a/index.html', conceptB: 'conceito-b/index.html' } },
  },
  plugins: [{ name: 'elonext-static-content', transformIndexHtml: { order: 'pre', handler: (html) => fill(html) } }],
});
