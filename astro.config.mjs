import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { site } from './src/site.config.mjs';

if (site.url.endsWith('.example')) {
  console.warn('\n[fire-codes-india] site.url is still the placeholder. Set it in src/site.config.mjs to your public address before you deploy.\n');
}

// Static output: `npm run build` writes plain HTML, CSS and JS to ./dist.
// No Cloudflare adapter is needed for a static site.
export default defineConfig({
  site: site.url,
  integrations: [mdx()],
  build: { format: 'directory' },
});
