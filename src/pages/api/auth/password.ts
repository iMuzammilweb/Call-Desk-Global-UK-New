import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { verifyPassword } from '../../../lib/password';
import { json, readJson, badRequest, rateLimited } from '../../../lib/http';
import { requireUser } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

/** Signed-in users change their own password (current password required). */
const POST_handler: APIRoute = async ({ request }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  if (rateLimited(`pw-change:${user.id}`, 8, 15 * 60 * 1000)) return json({ error: 'Too many attempts. Please wait and try again.' }, 429);

  const account = db.getUser(user.id);
  if (!account) return json({ error: 'The main admin password is changed from Website admin → Security.' }, 400);

  const body = (await readJson(request)) || {};
  const current = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const next = typeof body.newPassword === 'string' ? body.newPassword : '';
  if (!verifyPassword(current, account.passwordHash)) return badRequest('Your current password is incorrect');
  if (next.length < 8 || next.length > 200) return badRequest('New password must be at least 8 characters');

  db.updateUser(account.id, { passwordHash: next });
  return json({ success: true });
};

export const POST = tx(POST_handler);
