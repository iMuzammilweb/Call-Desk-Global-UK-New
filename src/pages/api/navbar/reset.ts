import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, requireAdmin } from '../../../lib/http';
import { tx } from '../../../lib/tx';

const POST_handler: APIRoute = ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  return json({ success: true, message: 'Navbar reset to default successfully', navbar: db.resetNavbar() });
};

export const POST = tx(POST_handler);
