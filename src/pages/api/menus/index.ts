import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, badRequest, clean } from '../../../lib/http';
import { requireUser, scopeStoreId, menuFields } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const GET_handler: APIRoute = ({ request, url }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  return json({ success: true, menus: db.getMenus(scopeStoreId(user, url.searchParams.get('storeId'))) });
};

const POST_handler: APIRoute = async ({ request }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const body = (await readJson(request)) || {};
  const storeId = user.role === 'store' ? user.storeId! : clean(body.storeId, 80);
  if (!storeId || !db.getStore(storeId)) return badRequest('Please choose a valid store');
  const fields = menuFields(body) as Record<string, any>;
  if (!fields.name || fields.price === undefined) return badRequest('Item name and price are required');
  const menuItem = db.addMenuItem({ category: 'General', description: '', isAvailable: true, ...fields, storeId } as any);
  return json({ success: true, menuItem });
};

export const GET = tx(GET_handler);
export const POST = tx(POST_handler);
