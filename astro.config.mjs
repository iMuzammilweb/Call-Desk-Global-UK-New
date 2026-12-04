// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://callingdesk.co.uk',
  // Pages read live content from Cloudflare D1, so render on request (Cloudflare Workers).
  output: 'server',
  adapter: cloudflare({
    // Images are pre-optimised into src/assets/images; no runtime image service needed.
    imageService: 'compile',
  }),
  // Logins use signed tokens (src/lib/auth.ts), not Astro sessions, so no KV namespace is needed.
  session: false,
  integrations: [react()],
  redirects: {
    '/packages': '/pricing',
    '/schedule-demo': '/book-consultation',
    '/demo': '/book-consultation',
  },
  vite: {
    plugins: [tailwindcss()],
    // Unique per build: part of the page-cache key (src/middleware.ts), so a new deploy
    // never serves cached HTML that points at the previous build's /_astro/ files.
    define: { __BUILD_ID__: JSON.stringify(Date.now().toString(36)) },
  },
  server: { port: 3000, host: true },
});
