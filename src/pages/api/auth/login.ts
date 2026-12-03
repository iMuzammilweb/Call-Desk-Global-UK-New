import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { createSessionToken } from '../../../lib/auth';
import { verifyPassword } from '../../../lib/password';
import { json, readJson, badRequest, clean, rateLimited } from '../../../lib/http';
import { tx } from '../../../lib/tx';

/** Portal sign-in for admin, staff and store accounts. */
const POST_handler: APIRoute = async ({ request, clientAddress }) => {
  let ip = 'unknown';
  try {
    ip = clientAddress || 'unknown';
  } catch {
    /* ignore */
  }
  if (rateLimited(`portal-login:${ip}`, 10, 15 * 60 * 1000)) {
    return json({ error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' }, 429);
  }

  const body = await readJson(request);
  const email = clean(body?.email, 200);
  const password = typeof body?.password === 'string' ? body.password.slice(0, 200) : '';
  if (!email || !password) return badRequest('Email and password are required');

  // Right password but not active yet: say why, instead of "incorrect password".
  const existing = db.getUserByEmail(email);
  if (existing && existing.status !== 'Active' && verifyPassword(password, existing.passwordHash)) {
    return json(
      {
        error:
          existing.status === 'Pending'
            ? 'Your account is waiting for approval. Our team will contact you once it is activated.'
            : 'This account has been deactivated. Please contact Callingdesk Global.',
      },
      403,
    );
  }

  const account = db.verifyUserLogin(email, password);
  if (!account) return json({ error: 'Incorrect email or password.' }, 401);
  if (account.role === 'store' && (!account.storeId || !db.getStore(account.storeId))) {
    return json({ error: 'The store linked to this login no longer exists. Please contact Callingdesk Global.' }, 403);
  }
  if (db.getUser(account.id)) db.updateUser(account.id, { lastLoginAt: new Date().toISOString() });

  const store = account.storeId ? db.getStore(account.storeId) : undefined;
  const user = {
    id: account.id,
    email: account.email,
    name: account.name,
    role: account.role,
    storeId: account.storeId,
  };
  return json({ success: true, token: createSessionToken(user), user: { ...user, storeName: store?.name || account.storeName } });
};

export const POST = tx(POST_handler);
