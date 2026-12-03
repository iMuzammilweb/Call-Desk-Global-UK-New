import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson } from '../../../lib/http';
import { requireUser, canAccessStore, forbidden, notFound, menuFields } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const find = (id: string) => db.getMenus().find((m) => m.id === id);

const PUT_handler: APIRoute = async ({ request, params }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const existing = find(String(params.id));
  if (!existing) return notFound('Menu item');
  if (!canAccessStore(user, existing.storeId)) return forbidden();
  const body = (await readJson(request)) || {};
  return json({ success: true, menuItem: db.updateMenuItem(existing.id, menuFields(body) as any) });
};

const DELETE_handler: APIRoute = ({ request, params }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const existing = find(String(params.id));
  if (!existing) return notFound('Menu item');
  if (!canAccessStore(user, existing.storeId)) return forbidden();
  return json({ success: db.deleteMenuItem(existing.id) });
};

export const PUT = tx(PUT_handler);
export const DELETE = tx(DELETE_handler);
