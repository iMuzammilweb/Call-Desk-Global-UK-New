import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson } from '../../../lib/http';
import { requireUser, canAccessStore, forbidden, notFound, storeFields } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const GET_handler: APIRoute = ({ request, params }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const id = String(params.id);
  if (!canAccessStore(user, id)) return forbidden();
  const store = db.getStore(id);
  return store ? json({ success: true, store }) : notFound('Store');
};

const PUT_handler: APIRoute = async ({ request, params }) => {
  const user = requireUser(request, ['admin', 'store']);
  if (user instanceof Response) return user;
  const id = String(params.id);
  if (!canAccessStore(user, id)) return forbidden();
  const body = (await readJson(request)) || {};
  const updated = db.updateStore(id, storeFields(body, user.role) as any);
  return updated ? json({ success: true, store: updated }) : notFound('Store');
};

const DELETE_handler: APIRoute = ({ request, params }) => {
  const user = requireUser(request, ['admin']);
  if (user instanceof Response) return user;
  return json({ success: db.deleteStore(String(params.id)) });
};

export const GET = tx(GET_handler);
export const PUT = tx(PUT_handler);
export const DELETE = tx(DELETE_handler);
