import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, readJson, requireAdmin, badRequest } from '../../lib/http';

export const GET: APIRoute = () => json(db.getIndustries());

export const PUT: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  if (!Array.isArray(body)) return badRequest('Array of industries required');
  db.setIndustries(body);
  return json({ success: true, industries: db.getIndustries() });
};
