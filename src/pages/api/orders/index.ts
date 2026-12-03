import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, badRequest, clean } from '../../../lib/http';
import { requireUser, scopeStoreId, orderFields } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const GET_handler: APIRoute = ({ request, url }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  let orders = db.getOrders(scopeStoreId(user, url.searchParams.get('storeId')));

  const status = (url.searchParams.get('status') || '').toLowerCase();
  if (status && status !== 'all') orders = orders.filter((o) => o.status.toLowerCase() === status);

  const q = (url.searchParams.get('search') || '').toLowerCase().trim();
  if (q) {
    orders = orders.filter(
      (o) =>
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.items.some((item) => item.name.toLowerCase().includes(q)),
    );
  }
  return json({ success: true, orders });
};

const POST_handler: APIRoute = async ({ request }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const body = (await readJson(request)) || {};
  const storeId = user.role === 'store' ? user.storeId! : clean(body.storeId, 80);
  const store = storeId ? db.getStore(storeId) : undefined;
  const fields = orderFields(body) as Record<string, any>;
  if (!store) return badRequest('Please choose a valid store');
  if (!fields.customerName || !fields.customerPhone) return badRequest('Customer name and telephone number are required');

  const order = db.addOrder({
    orderType: 'Telephone Order',
    items: [],
    totalAmount: 0,
    status: 'Received',
    paymentStatus: 'Pending',
    customerAddress: '',
    notes: '',
    ...fields,
    storeId: store.id,
    storeName: store.name,
    operatorName: user.name,
  } as any);
  return json({ success: true, order });
};

export const GET = tx(GET_handler);
export const POST = tx(POST_handler);
