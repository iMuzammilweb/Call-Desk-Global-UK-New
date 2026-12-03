import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, readJson, requireAdmin, badRequest } from '../../lib/http';
import { tx } from '../../lib/tx';

const GET_handler: APIRoute = () => json(db.getPackages());

const PUT_handler: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  if (!Array.isArray(body)) return badRequest('Array of packages required');
  db.setPackages(body);
  return json({ success: true, packages: db.getPackages() });
};

export const GET = tx(GET_handler);
export const PUT = tx(PUT_handler);
