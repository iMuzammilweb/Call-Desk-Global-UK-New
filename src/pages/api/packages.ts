import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, readJson, requireAdmin, badRequest } from '../../lib/http';

export const GET: APIRoute = () => json(db.getPackages());

export const PUT: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  if (!Array.isArray(body)) return badRequest('Array of packages required');
  db.setPackages(body);
  return json({ success: true, packages: db.getPackages() });
};
