import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, badRequest, clean, isEmail } from '../../../lib/http';
import { requireUser, publicUser } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const ROLES = ['admin', 'staff', 'store'] as const;

/** Admin: list every portal login (password hashes are never returned). */
const GET_handler: APIRoute = ({ request }) => {
  const user = requireUser(request, ['admin']);
  if (user instanceof Response) return user;
  return json({ success: true, users: db.getUsers().map(publicUser) });
};

/** Admin: create a login for a staff member or a client store. */
const POST_handler: APIRoute = async ({ request }) => {
  const user = requireUser(request, ['admin']);
  if (user instanceof Response) return user;
  const body = (await readJson(request)) || {};
  const name = clean(body.name, 120);
  const email = clean(body.email, 200).toLowerCase();
  const role = ROLES.includes(body.role) ? body.role : 'store';
  const password = typeof body.password === 'string' ? body.password : '';
  const storeId = role === 'store' ? clean(body.storeId, 80) : undefined;
  const store = storeId ? db.getStore(storeId) : undefined;

  if (!name) return badRequest('Name is required');
  if (!isEmail(email)) return badRequest('Please enter a valid email address');
  if (password.length < 8) return badRequest('Password must be at least 8 characters');
  if (role === 'store' && !store) return badRequest('Please choose the store this login belongs to');
  if (db.getUserByEmail(email)) return json({ error: 'An account with this email already exists' }, 409);

  const created = db.addUser({
    name,
    email,
    role,
    passwordHash: password,
    storeId: store?.id,
    storeName: store?.name,
    phone: clean(body.phone, 40),
    status: body.status === 'Inactive' ? 'Inactive' : 'Active',
  });
  return json({ success: true, user: publicUser(created) });
};

export const GET = tx(GET_handler);
export const POST = tx(POST_handler);
