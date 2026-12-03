import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { createSessionToken } from '../../../lib/auth';
import { json, readJson, badRequest, clean, rateLimited } from '../../../lib/http';
import { tx } from '../../../lib/tx';

const POST_handler: APIRoute = async ({ request, clientAddress }) => {
  let ip = 'unknown';
  try {
    ip = clientAddress || 'unknown';
  } catch {
    /* ignore */
  }
  // Slow down password guessing: 10 attempts per 15 minutes per IP.
  if (rateLimited(`login:${ip}`, 10, 15 * 60 * 1000)) {
    return json({ error: 'Too many login attempts. Please wait 15 minutes and try again.' }, 429);
  }

  const body = await readJson(request);
  const password = typeof body?.password === 'string' ? body.password : '';
  const email = clean(body?.email, 200);
  if (!password) return badRequest('Password is required');

  if (!db.verifyAdmin(email, password)) {
    return json({ error: 'Invalid admin credentials. Please enter the correct password.' }, 401);
  }

  const user = { id: 'user-admin-root', email: db.getAdminEmail(), role: 'admin' as const, name: 'Super Admin' };
  return json({ success: true, token: createSessionToken(user), user });
};

export const POST = tx(POST_handler);
