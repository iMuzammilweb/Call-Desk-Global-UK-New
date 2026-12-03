import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, badRequest, clean } from '../../../lib/http';
import { requireUser, scopeStoreId, customerFields } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const GET_handler: APIRoute = ({ request, url }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  let customers = db.getCustomers(scopeStoreId(user, url.searchParams.get('storeId')));
  const q = (url.searchParams.get('search') || '').toLowerCase().trim();
  if (q) {
    customers = customers.filter(
      (c) => c.fullName.toLowerCase().includes(q) || c.phone.includes(q) || (c.address || '').toLowerCase().includes(q),
    );
  }
  return json({ success: true, customers });
};

const POST_handler: APIRoute = async ({ request }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const body = (await readJson(request)) || {};
  const storeId = user.role === 'store' ? user.storeId! : clean(body.storeId, 80);
  if (!storeId || !db.getStore(storeId)) return badRequest('Please choose a valid store');
  const fields = customerFields(body) as Record<string, any>;
  if (!fields.fullName || !fields.phone) return badRequest('Customer name and phone are required');
  const customer = db.addCustomer({ email: '', address: '', notes: '', totalOrders: 1, ...fields, storeId } as any);
  return json({ success: true, customer });
};

export const GET = tx(GET_handler);
export const POST = tx(POST_handler);
