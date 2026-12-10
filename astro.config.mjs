// @ts-check
import { defineConfig } from 'astro/config';
import remarkHotReads from './src/plugins/remark-hotreads.mjs';

export default defineConfig({
  site: 'https://hotreads.vercel.app',
  output: 'static',
  trailingSlash: 'ignore',
  // The dev toolbar sits over the bottom of the page on localhost and catches taps meant for the page.
  devToolbar: { enabled: false },
  markdown: {
    remarkPlugins: [remarkHotReads],
  },
});
