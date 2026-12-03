import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson } from '../../../lib/http';
import { requireUser, canAccessStore, forbidden, notFound, customerFields } from '../../../lib/portal';

const find = (id: string) => db.getCustomers().find((c) => c.id === id);

export const PUT: APIRoute = async ({ request, params }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const existing = find(String(params.id));
  if (!existing) return notFound('Customer');
  if (!canAccessStore(user, existing.storeId)) return forbidden();
  const body = (await readJson(request)) || {};
  return json({ success: true, customer: db.updateCustomer(existing.id, customerFields(body) as any) });
};

export const DELETE: APIRoute = ({ request, params }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const existing = find(String(params.id));
  if (!existing) return notFound('Customer');
  if (!canAccessStore(user, existing.storeId)) return forbidden();
  return json({ success: db.deleteCustomer(existing.id) });
};
