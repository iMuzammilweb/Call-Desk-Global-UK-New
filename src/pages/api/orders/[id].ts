import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson } from '../../../lib/http';
import { requireUser, canAccessStore, forbidden, notFound, orderFields } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const PUT_handler: APIRoute = async ({ request, params }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const existing = db.getOrder(String(params.id));
  if (!existing) return notFound('Order');
  if (!canAccessStore(user, existing.storeId)) return forbidden();
  const body = (await readJson(request)) || {};
  return json({ success: true, order: db.updateOrder(existing.id, orderFields(body) as any) });
};

const DELETE_handler: APIRoute = ({ request, params }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const existing = db.getOrder(String(params.id));
  if (!existing) return notFound('Order');
  if (!canAccessStore(user, existing.storeId)) return forbidden();
  return json({ success: db.deleteOrder(existing.id) });
};

export const PUT = tx(PUT_handler);
export const DELETE = tx(DELETE_handler);
