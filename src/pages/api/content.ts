import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, readJson, requireAdmin, badRequest } from '../../lib/http';
import { tx } from '../../lib/tx';

const GET_handler: APIRoute = () => json(db.getContent());

const PUT_handler: APIRoute = async ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  if (!body || typeof body !== 'object' || Array.isArray(body) || !body.hero) {
    return badRequest('Content object required');
  }
  db.setContent(body);
  return json({ success: true, content: db.getContent() });
};

export const GET = tx(GET_handler);
export const PUT = tx(PUT_handler);
