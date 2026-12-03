import { defineMiddleware } from 'astro:middleware';
import { loadDb } from './lib/d1';
import { PUBLIC_COLLECTIONS, runWithDb, setReadSnapshot } from './lib/db';

/**
 * Page views get a read-only snapshot of the public collections (site content,
 * services, packages…). API routes load their own data in a transaction (tx.ts);
 * the admin and portal shells need no data.
 */
export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname;
  if (path.startsWith('/api/') || path === '/admin' || path === '/portal' || path.startsWith('/_')) return next();

  const { db } = await loadDb(PUBLIC_COLLECTIONS, false);
  setReadSnapshot(db);
  return runWithDb(db, () => next());
});
