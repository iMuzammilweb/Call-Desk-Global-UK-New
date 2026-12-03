import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json } from '../../../lib/http';
import { requireUser } from '../../../lib/portal';

export const GET: APIRoute = ({ request }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const store = user.storeId ? db.getStore(user.storeId) : undefined;
  return json({ success: true, user: { ...user, storeName: store?.name } });
};
