import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json } from '../../../lib/http';
import { requireUser } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const GET_handler: APIRoute = ({ request }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const store = user.storeId ? db.getStore(user.storeId) : undefined;
  return json({ success: true, user: { ...user, storeName: store?.name } });
};

export const GET = tx(GET_handler);
