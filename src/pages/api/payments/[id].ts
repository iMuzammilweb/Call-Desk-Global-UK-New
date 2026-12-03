import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson } from '../../../lib/http';
import { requireUser, notFound, paymentFields } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

/** Staff can mark invoices paid/overdue; only admins can change other invoice details. */
const PUT_handler: APIRoute = async ({ request, params }) => {
  const user = requireUser(request, ['admin', 'staff']);
  if (user instanceof Response) return user;
  const existing = db.getPayments().find((p) => p.id === String(params.id));
  if (!existing) return notFound('Invoice');
  const body = (await readJson(request)) || {};
  const fields = paymentFields(body) as Record<string, any>;
  const updates = user.role === 'admin' ? fields : fields.status ? { status: fields.status } : {};
  return json({ success: true, payment: db.updatePayment(existing.id, updates as any) });
};

export const PUT = tx(PUT_handler);
