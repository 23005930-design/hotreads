// @ts-check
import { defineConfig } from 'astro/config';
import remarkHotReads from './src/plugins/remark-hotreads.mjs';

export default defineConfig({
  site: 'https://hotreads.vercel.app',
  output: 'static',
  trailingSlash: 'ignore',
  // The dev toolbar sits over the bottom of the page on localhost and catches taps meant for the page.
  devToolbar: { enabled: false },
  // The "Về Uyên" page became "Giới thiệu". Old links keep working.
  redirects: { '/ve-uyen': '/gioi-thieu' },
  // Styles are small (~10 KB), so they go straight into each page instead of a separate file
  // the phone must fetch before showing anything. Faster first paint on 4G.
  build: { inlineStylesheets: 'always' },
  markdown: {
    remarkPlugins: [remarkHotReads],
  },
});
