// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://callingdesk.co.uk',
  // Pages read live content from the JSON database, so render on request.
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  integrations: [react()],
  redirects: {
    '/packages': '/pricing',
    '/schedule-demo': '/book-consultation',
    '/demo': '/book-consultation',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  server: { port: 3000, host: true },
});
