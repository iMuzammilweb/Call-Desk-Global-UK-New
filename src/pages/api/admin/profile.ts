import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, requireAdmin } from '../../../lib/http';
import { tx } from '../../../lib/tx';

const GET_handler: APIRoute = ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  return json({ success: true, email: db.getAdminEmail() });
};

export const GET = tx(GET_handler);
