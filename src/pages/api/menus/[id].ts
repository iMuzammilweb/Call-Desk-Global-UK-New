import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson } from '../../../lib/http';
import { requireUser, canAccessStore, forbidden, notFound, menuFields } from '../../../lib/portal';

const find = (id: string) => db.getMenus().find((m) => m.id === id);

export const PUT: APIRoute = async ({ request, params }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const existing = find(String(params.id));
  if (!existing) return notFound('Menu item');
  if (!canAccessStore(user, existing.storeId)) return forbidden();
  const body = (await readJson(request)) || {};
  return json({ success: true, menuItem: db.updateMenuItem(existing.id, menuFields(body) as any) });
};

export const DELETE: APIRoute = ({ request, params }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const existing = find(String(params.id));
  if (!existing) return notFound('Menu item');
  if (!canAccessStore(user, existing.storeId)) return forbidden();
  return json({ success: db.deleteMenuItem(existing.id) });
};
