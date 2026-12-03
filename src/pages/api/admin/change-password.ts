import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, requireAdmin, badRequest } from '../../../lib/http';
import { tx } from '../../../lib/tx';

const POST_handler: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
  if (!currentPassword || !newPassword) return badRequest('Current password and new password are required');
  if (newPassword.length < 10) return badRequest('New password must be at least 10 characters long');
  if (!db.verifyAdminPassword(currentPassword)) return json({ error: 'Current password is incorrect' }, 401);
  db.updateAdminPassword(newPassword);
  return json({ success: true, message: 'Admin password changed and saved securely.' });
};

export const POST = tx(POST_handler);
