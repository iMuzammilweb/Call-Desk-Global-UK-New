import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, readJson, requireAdmin, badRequest } from '../../lib/http';
import { tx } from '../../lib/tx';

const GET_handler: APIRoute = () => json({ success: true, navbar: db.getNavbar() });

const PUT_handler: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  if (!body || !Array.isArray(body.items) || !body.styles) {
    return badRequest('Invalid NavbarConfig format (requires items array and styles object)');
  }
  return json({ success: true, navbar: db.setNavbar(body) });
};

export const GET = tx(GET_handler);
export const PUT = tx(PUT_handler);
