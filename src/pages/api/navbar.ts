import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, readJson, requireAdmin, badRequest } from '../../lib/http';

export const GET: APIRoute = () => json({ success: true, navbar: db.getNavbar() });

export const PUT: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  if (!body || !Array.isArray(body.items) || !body.styles) {
    return badRequest('Invalid NavbarConfig format (requires items array and styles object)');
  }
  return json({ success: true, navbar: db.setNavbar(body) });
};
