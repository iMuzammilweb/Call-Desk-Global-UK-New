import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, requireAdmin } from '../../../lib/http';

export const GET: APIRoute = ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  return json({ success: true, email: db.getAdminEmail() });
};
