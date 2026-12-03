import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json } from '../../../lib/http';
import { requireUser, scopeStoreId, publicUser } from '../../../lib/portal';
import { tx } from '../../../lib/tx';

/**
 * Dashboard numbers. Store accounts get their own store's figures; staff get
 * operations figures; admins also get billing, accounts and sign-ups.
 */
const GET_handler: APIRoute = ({ request }) => {
  const user = requireUser(request);
  if (user instanceof Response) return user;
  const storeId = scopeStoreId(user, null);

  const orders = db.getOrders(storeId);
  const today = new Date().toISOString().slice(0, 10);
  const since30 = Date.now() - 30 * 86400000;
  const live = ['Received', 'Confirmed', 'In Kitchen', 'Dispatched'];
  const recent30 = orders.filter((o) => Date.parse(o.createdAt) >= since30 && o.status !== 'Cancelled');

  // Orders per day for the last 14 days (oldest first)
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10);
    return { date: d, orders: orders.filter((o) => o.createdAt.slice(0, 10) === d && o.status !== 'Cancelled').length };
  });

  const result: Record<string, unknown> = {
    orders: {
      today: orders.filter((o) => o.createdAt.slice(0, 10) === today).length,
      live: orders.filter((o) => live.includes(o.status)).length,
      last30: recent30.length,
      value30: Math.round(recent30.reduce((sum, o) => sum + (o.totalAmount || 0), 0) * 100) / 100,
      total: orders.length,
    },
    days,
    recentOrders: [...orders]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6)
      .map(({ id, storeName, customerName, totalAmount, status, orderType, createdAt }) => ({ id, storeName, customerName, totalAmount, status, orderType, createdAt })),
    menuItems: db.getMenus(storeId).length,
    customers: db.getCustomers(storeId).length,
  };

  if (user.role !== 'staff') {
    const payments = db.getPayments(storeId);
    result.billing = {
      outstanding: Math.round(payments.filter((p) => p.status !== 'Paid').reduce((s, p) => s + p.amount, 0) * 100) / 100,
      overdue: payments.filter((p) => p.status === 'Overdue').length,
      paid: Math.round(payments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0) * 100) / 100,
    };
  }

  if (user.role !== 'store') {
    const stores = db.getStores();
    result.stores = {
      total: stores.length,
      active: stores.filter((s) => s.status === 'Active').length,
      onboarding: stores.filter((s) => s.status === 'Onboarding').length,
      paused: stores.filter((s) => s.status === 'Paused').length,
    };
  }

  if (user.role === 'admin') {
    const users = db.getUsers();
    result.accounts = {
      total: users.length,
      pending: users.filter((u) => u.status === 'Pending').length,
      staff: users.filter((u) => u.role === 'staff').length,
      stores: users.filter((u) => u.role === 'store').length,
    };
    result.pendingSignups = users
      .filter((u) => u.status === 'Pending')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((u) => ({ ...publicUser(u), store: u.storeId ? db.getStore(u.storeId) : undefined }));
    result.newEnquiries = db.getLeads().filter((l) => l.status === 'New').length;
  }

  return json({ success: true, role: user.role, ...result });
};

export const GET = tx(GET_handler);
