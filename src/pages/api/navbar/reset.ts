import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, requireAdmin } from '../../../lib/http';

export const POST: APIRoute = ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  return json({ success: true, message: 'Navbar reset to default successfully', navbar: db.resetNavbar() });
};
