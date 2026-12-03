import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, requireAdmin, badRequest, clean, isEmail } from '../../../lib/http';

export const POST: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  const email = clean(body?.email, 200);
  if (!isEmail(email)) return badRequest('Valid email required');
  db.updateAdminEmail(email);
  return json({ success: true, email: db.getAdminEmail() });
};
