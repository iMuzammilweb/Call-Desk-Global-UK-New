/**
 * Shared rules for the client portal API (admin / staff / store accounts).
 *
 * - Every request needs a valid session token, and the account must still exist
 *   and be Active (so deactivating a user cuts off their open sessions).
 * - Store accounts only ever see and change their own store's records.
 * - Request bodies are reduced to known fields before they reach the database,
 *   so nobody can move a record to another store or overwrite its id.
 */
import { getRequestUser, type SessionRole, type SessionUser } from './auth';
import { db, type UserAccount } from './db';
import { json, clean } from './http';

export function requireUser(request: Request, roles?: SessionRole[]): SessionUser | Response {
  const user = getRequestUser(request);
  if (!user) return json({ error: 'Authentication required' }, 401);
  // The root admin lives outside the users list; everyone else must still be active.
  if (user.id !== 'user-admin-root') {
    const account = db.getUser(user.id);
    if (!account || account.status !== 'Active') return json({ error: 'This account is no longer active' }, 401);
  }
  if (roles && !roles.includes(user.role)) return json({ error: 'You do not have permission for this action' }, 403);
  if (user.role === 'store' && (!user.storeId || !db.getStore(user.storeId))) return json({ error: 'No store is linked to this account' }, 403);
  return user;
}

/** Store accounts are pinned to their own store; staff/admin may filter by any. */
export const scopeStoreId = (user: SessionUser, requested?: string | null) =>
  user.role === 'store' ? user.storeId : requested || undefined;

export const canAccessStore = (user: SessionUser, storeId: string) => user.role !== 'store' || user.storeId === storeId;

export const forbidden = () => json({ error: 'This record belongs to another store' }, 403);
export const notFound = (what: string) => json({ error: `${what} not found` }, 404);

const num = (v: unknown, fallback = 0) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? ''));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : fallback;
};
const oneOf = <T extends string>(v: unknown, allowed: readonly T[]): T | undefined =>
  allowed.includes(v as T) ? (v as T) : undefined;

/** Copy only the listed keys that are present in `body`. */
function pick(body: Record<string, unknown>, map: Record<string, (v: unknown) => unknown>) {
  const out: Record<string, unknown> = {};
  for (const [key, fn] of Object.entries(map)) {
    if (key in body) {
      const value = fn(body[key]);
      if (value !== undefined) out[key] = value;
    }
  }
  return out;
}

export const ORDER_TYPES = ['Telephone Order', 'Table Booking', 'Call Inquiry', 'Delivery', 'Collection'] as const;
export const ORDER_STATUSES = ['Received', 'Confirmed', 'In Kitchen', 'Dispatched', 'Completed', 'Cancelled'] as const;
export const ORDER_PAYMENT = ['Paid', 'Pending', 'Cash on Delivery'] as const;
export const PAYMENT_STATUSES = ['Paid', 'Pending', 'Overdue'] as const;
export const PAYMENT_TYPES = ['Monthly Package', 'Setup Fee', 'Telephony Minutes', 'Call Order'] as const;

const orderItems = (v: unknown) =>
  Array.isArray(v)
    ? v.slice(0, 100).map((it: any) => ({
        name: clean(it?.name, 200),
        quantity: Math.max(1, Math.min(999, Math.round(num(it?.quantity, 1)))),
        price: Math.max(0, num(it?.price)),
        ...(it?.notes ? { notes: clean(it.notes, 300) } : {}),
      })).filter((it) => it.name)
    : undefined;

export const orderFields = (body: Record<string, unknown>) =>
  pick(body, {
    customerName: (v) => clean(v, 120),
    customerPhone: (v) => clean(v, 40),
    customerAddress: (v) => clean(v, 300),
    orderType: (v) => oneOf(v, ORDER_TYPES),
    items: orderItems,
    totalAmount: (v) => Math.max(0, num(v)),
    status: (v) => oneOf(v, ORDER_STATUSES),
    paymentStatus: (v) => oneOf(v, ORDER_PAYMENT),
    notes: (v) => clean(v, 1000),
  });

export const menuFields = (body: Record<string, unknown>) =>
  pick(body, {
    category: (v) => clean(v, 80) || 'General',
    name: (v) => clean(v, 160),
    description: (v) => clean(v, 600),
    price: (v) => Math.max(0, num(v)),
    isAvailable: (v) => (typeof v === 'boolean' ? v : undefined),
    dietaryNotes: (v) => clean(v, 160),
  });

export const customerFields = (body: Record<string, unknown>) =>
  pick(body, {
    fullName: (v) => clean(v, 120),
    phone: (v) => clean(v, 40),
    email: (v) => clean(v, 200),
    address: (v) => clean(v, 300),
    notes: (v) => clean(v, 1000),
    totalOrders: (v) => Math.max(0, Math.round(num(v))),
  });

export const paymentFields = (body: Record<string, unknown>) =>
  pick(body, {
    amount: (v) => Math.max(0, num(v)),
    currency: (v) => clean(v, 3).toUpperCase() || 'GBP',
    type: (v) => oneOf(v, PAYMENT_TYPES),
    status: (v) => oneOf(v, PAYMENT_STATUSES),
    invoiceNumber: (v) => clean(v, 40),
    date: (v) => clean(v, 10),
    dueDate: (v) => clean(v, 10),
  });

const STORE_TYPES = ['Restaurant', 'Takeaway', 'Retail', 'Corporate', 'Clinic', 'Hospitality', 'Other'] as const;
const STORE_STATUSES = ['Active', 'Onboarding', 'Paused'] as const;

/** Store owners may edit their own contact details and call instructions only. */
export const storeFields = (body: Record<string, unknown>, role: SessionRole) =>
  pick(body, {
    phone: (v) => clean(v, 40),
    address: (v) => clean(v, 300),
    ownerName: (v) => clean(v, 120),
    openingHours: (v) => clean(v, 300),
    specialInstructions: (v) => clean(v, 2000),
    ...(role === 'admin'
      ? {
          name: (v: unknown) => clean(v, 160),
          email: (v: unknown) => clean(v, 200),
          businessType: (v: unknown) => oneOf(v, STORE_TYPES),
          status: (v: unknown) => oneOf(v, STORE_STATUSES),
          packageId: (v: unknown) => clean(v, 80),
          assignedStaffId: (v: unknown) => clean(v, 80),
        }
      : {}),
  });

/** A user record safe to send to the browser (no password hash). */
export function publicUser(u: UserAccount) {
  const { passwordHash: _hash, ...rest } = u;
  return rest;
}
