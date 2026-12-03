import type { APIContext, APIRoute } from 'astro';
import { ConflictError, commit, loadDb } from './d1';
import { runWithDb } from './db';
import { ensureSessionSecret } from './auth';
import { json } from './http';

const MAX_ATTEMPTS = 12;

/**
 * Wrap an API handler in a database transaction: load fresh data, run the
 * handler, write back what changed. If another request wrote in between, the
 * handler is run again on the new data (with a short random back-off).
 */
export function tx(handler: APIRoute): APIRoute {
  return async (ctx: APIContext) => {
    await ensureSessionSecret();
    const method = ctx.request.method;
    const body = method === 'GET' || method === 'HEAD' ? undefined : await ctx.request.arrayBuffer();

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      // Back off a little (random, growing) before retrying so bursts spread out.
      if (attempt > 0) await new Promise((r) => setTimeout(r, Math.random() * 40 * attempt));
      const loaded = await loadDb();
      // Fresh Request per attempt, since a body can only be read once.
      const request = new Request(ctx.request.url, { method, headers: ctx.request.headers, body });
      const attemptCtx = Object.create(ctx, { request: { value: request } }) as APIContext;

      const response = await runWithDb(loaded.db, () => handler(attemptCtx));
      if (!loaded.db.isDirty) return response;
      try {
        await commit(loaded);
        return response;
      } catch (err) {
        if (!(err instanceof ConflictError)) throw err;
      }
    }
    return json({ error: 'The server is busy right now. Please try again.' }, 503);
  };
}
