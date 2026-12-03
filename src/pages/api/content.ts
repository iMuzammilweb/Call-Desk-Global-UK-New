import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, readJson, requireAdmin, badRequest } from '../../lib/http';

export const GET: APIRoute = () => json(db.getContent());

export const PUT: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  if (!body || typeof body !== 'object' || Array.isArray(body) || !body.hero) {
    return badRequest('Content object required');
  }
  db.setContent(body);
  return json({ success: true, content: db.getContent() });
};
