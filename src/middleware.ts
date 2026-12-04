import { defineMiddleware } from 'astro:middleware';
import { loadDb, publicRev } from './lib/d1';
import { PUBLIC_COLLECTIONS, runWithDb, setReadSnapshot } from './lib/db';

/**
 * Page views get a read-only snapshot of the public collections (site content,
 * services, packages…). API routes load their own data in a transaction (tx.ts);
 * the admin and portal shells need no data.
 *
 * Edge cache: rendered pages are stored in Cloudflare's cache under the current
 * `public_rev`, which changes whenever public content is saved. Repeat visits
 * are served from cache (almost no CPU, which matters on the Workers Free plan)
 * and an admin edit shows up immediately because the cache key changes.
 * The key also includes the build ID, so each deploy starts with a fresh cache.
 * (The Cache API works on custom domains; on *.workers.dev it is a no-op.)
 */
declare const __BUILD_ID__: string;

const SKIP = (path: string) => path.startsWith('/api/') || path === '/admin' || path === '/portal' || path.startsWith('/_');

export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname;
  if (SKIP(path)) return next();

  const render = async () => {
    const { db } = await loadDb(PUBLIC_COLLECTIONS, false);
    setReadSnapshot(db);
    return runWithDb(db, () => next());
  };

  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  if (import.meta.env.DEV || ctx.request.method !== 'GET' || !cache) return render();

  const key = new URL(ctx.url);
  key.searchParams.set('__v', `${await publicRev()}.${__BUILD_ID__}`);
  const cacheKey = new Request(key.toString());

  const hit = await cache.match(cacheKey);
  if (hit) {
    // The edge-cache lifetime is not meant for browsers.
    const fresh = new Response(hit.body, hit);
    fresh.headers.delete('Cache-Control');
    fresh.headers.set('X-Page-Cache', 'HIT');
    return fresh;
  }

  const response = await render();
  if (response.status === 200) {
    // Store a fully-read copy for one day; the browser gets the normal response.
    const body = await response.clone().arrayBuffer();
    const stored = new Response(body, response);
    stored.headers.set('Cache-Control', 'public, s-maxage=86400');
    await cache.put(cacheKey, stored);
  }
  return response;
});
