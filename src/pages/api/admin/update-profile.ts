import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, requireAdmin, badRequest, clean, isEmail } from '../../../lib/http';
import { tx } from '../../../lib/tx';

const POST_handler: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  const email = clean(body?.email, 200);
  if (!isEmail(email)) return badRequest('Valid email required');
  db.updateAdminEmail(email);
  return json({ success: true, email: db.getAdminEmail() });
};

export const POST = tx(POST_handler);
