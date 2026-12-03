import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, badRequest, clean } from '../../../lib/http';
import { requireUser, publicUser, notFound } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

const ROLES = ['admin', 'staff', 'store'] as const;
const STATUSES = ['Active', 'Inactive', 'Pending'] as const;

/** Admin: approve / deactivate, change role or store, reset password. */
const PUT_handler: APIRoute = async ({ request, params }) => {
  const admin = requireUser(request, ['admin']);
  if (admin instanceof Response) return admin;
  const target = db.getUser(String(params.id));
  if (!target) return notFound('Account');
  const body = (await readJson(request)) || {};
  const updates: Record<string, unknown> = {};

  if ('name' in body) updates.name = clean(body.name, 120) || target.name;
  if ('phone' in body) updates.phone = clean(body.phone, 40);
  if ('status' in body) {
    if (!STATUSES.includes(body.status)) return badRequest('Unknown status');
    if (target.id === admin.id && body.status !== 'Active') return badRequest('You cannot deactivate your own account');
    updates.status = body.status;
  }
  if ('role' in body) {
    if (!ROLES.includes(body.role)) return badRequest('Unknown role');
    if (target.id === admin.id && body.role !== 'admin') return badRequest('You cannot remove your own admin access');
    updates.role = body.role;
  }
  const role = (updates.role as string) || target.role;
  if ('storeId' in body || role !== target.role) {
    if (role === 'store') {
      const store = db.getStore(clean(body.storeId ?? target.storeId, 80));
      if (!store) return badRequest('Please choose the store this login belongs to');
      updates.storeId = store.id;
      updates.storeName = store.name;
    } else {
      updates.storeId = undefined;
      updates.storeName = undefined;
    }
  }
  if ('password' in body) {
    const pw = typeof body.password === 'string' ? body.password : '';
    if (pw.length < 8) return badRequest('New password must be at least 8 characters');
    updates.passwordHash = pw; // hashed by updateUser
  }

  // Approving a sign-up also moves its store out of "Onboarding".
  if (updates.status === 'Active' && target.status === 'Pending' && target.storeId) {
    const store = db.getStore(target.storeId);
    if (store?.status === 'Onboarding') db.updateStore(store.id, { status: 'Active' });
  }

  const updated = db.updateUser(target.id, updates as any);
  return json({ success: true, user: publicUser(updated!) });
};

/** Admin: delete a login. Rejecting a pending sign-up also removes its empty store. */
const DELETE_handler: APIRoute = ({ request, params }) => {
  const admin = requireUser(request, ['admin']);
  if (admin instanceof Response) return admin;
  const target = db.getUser(String(params.id));
  if (!target) return notFound('Account');
  if (target.id === admin.id) return badRequest('You cannot delete your own account');

  if (target.status === 'Pending' && target.storeId) {
    const store = db.getStore(target.storeId);
    const hasData = db.getOrders(target.storeId).length || db.getMenus(target.storeId).length || db.getPayments(target.storeId).length;
    const otherLogins = db.getUsers().some((u) => u.id !== target.id && u.storeId === target.storeId);
    if (store?.status === 'Onboarding' && !hasData && !otherLogins) db.deleteStore(store.id);
  }
  return json({ success: db.deleteUser(target.id) });
};

export const PUT = tx(PUT_handler);
export const DELETE = tx(DELETE_handler);
