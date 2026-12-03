import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, badRequest, clean } from '../../../lib/http';
import { requireUser, scopeStoreId, paymentFields } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const GET_handler: APIRoute = ({ request, url }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  return json({ success: true, payments: db.getPayments(scopeStoreId(user, url.searchParams.get('storeId'))) });
};

/** Invoices are raised by Callingdesk admins only. */
const POST_handler: APIRoute = async ({ request }) => {
  const user = requireUser(request, ['admin']);
  if (user instanceof Response) return user;
  const body = (await readJson(request)) || {};
  const store = db.getStore(clean(body.storeId, 80));
  if (!store) return badRequest('Please choose a valid store');
  const fields = paymentFields(body) as Record<string, any>;
  if (fields.amount === undefined) return badRequest('Amount is required');
  const today = new Date().toISOString().slice(0, 10);
  const payment = db.addPayment({
    currency: 'GBP',
    type: 'Monthly Package',
    status: 'Pending',
    invoiceNumber: `INV-CD-${Date.now().toString().slice(-6)}`,
    date: today,
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    ...fields,
    storeId: store.id,
    storeName: store.name,
  } as any);
  return json({ success: true, payment });
};

export const GET = tx(GET_handler);
export const POST = tx(POST_handler);
