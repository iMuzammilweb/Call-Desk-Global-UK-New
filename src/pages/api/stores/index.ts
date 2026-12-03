import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, badRequest, clean, isEmail } from '../../../lib/http';
import { requireUser, storeFields } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const GET_handler: APIRoute = ({ request }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  if (user.role === 'store') {
    const store = db.getStore(user.storeId!);
    return json({ success: true, stores: store ? [store] : [] });
  }
  return json({ success: true, stores: db.getStores() });
};

const POST_handler: APIRoute = async ({ request }) => {
  const user = requireUser(request, ['admin']);
  if (user instanceof Response) return user;
  const body = (await readJson(request)) || {};
  const fields = storeFields(body, 'admin');
  const name = clean(body.name, 160);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 40);
  if (!name || !phone || !isEmail(email)) return badRequest('Store name, a valid email and a telephone number are required');
  const store = db.addStore({
    businessType: 'Restaurant',
    ownerName: '',
    address: '',
    status: 'Active',
    ...fields,
    name,
    email,
    phone,
  } as any);
  return json({ success: true, store });
};

export const GET = tx(GET_handler);
export const POST = tx(POST_handler);
