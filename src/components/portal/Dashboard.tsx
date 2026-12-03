import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Clock, CreditCard, Inbox, Loader2, PhoneCall, Store, TrendingUp, UserPlus, X } from 'lucide-react';
import { api, card, gbp, shortDate, StatusBadge } from './ui';
import type { UserRole } from '../../lib/types';

interface Overview {
  role: UserRole;
  orders: { today: number; live: number; last30: number; value30: number; total: number };
  days: { date: string; orders: number }[];
  recentOrders: { id: string; storeName: string; customerName: string; totalAmount: number; status: string; orderType: string; createdAt: string }[];
  menuItems: number;
  customers: number;
  billing?: { outstanding: number; overdue: number; paid: number };
  stores?: { total: number; active: number; onboarding: number; paused: number };
  accounts?: { total: number; pending: number; staff: number; stores: number };
  pendingSignups?: { id: string; name: string; email: string; phone?: string; createdAt: string; store?: { name: string; businessType: string; address: string } }[];
  newEnquiries?: number;
}

type Go = (tab: 'orders' | 'menu' | 'customers' | 'payments' | 'accounts' | 'stores') => void;

export function Dashboard({ token, userName, go }: { token: string; userName: string; go: Go }) {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    const r = await api<Overview>(token, '/api/portal/overview');
    if (r.ok) {
      setData(r.data);
      setError('');
    } else setError(r.data.error || 'Could not load the dashboard.');
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (id: string, approve: boolean) => {
    if (!approve && !confirm('Reject this sign-up? The account request will be deleted.')) return;
    setBusyId(id);
    const r = approve
      ? await api(token, `/api/users/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'Active' }) })
      : await api(token, `/api/users/${id}`, { method: 'DELETE' });
    setBusyId('');
    if (!r.ok) setError(r.data.error || 'Could not update the account.');
    load();
  };

  if (error && !data) return <p className="text-[#fca5a5]">{error}</p>;
  if (!data) return <Loader2 className="size-6 animate-spin text-[#9ab2af]" aria-label="Loading" />;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const tiles: { label: string; value: string; icon: typeof PhoneCall; note?: string; onClick?: () => void }[] = [
    { label: 'Orders today', value: String(data.orders.today), icon: PhoneCall, onClick: () => go('orders') },
    { label: 'Live orders', value: String(data.orders.live), icon: Clock, note: 'Received → dispatched', onClick: () => go('orders') },
    { label: 'Orders, last 30 days', value: String(data.orders.last30), icon: TrendingUp, note: `${gbp(data.orders.value30)} order value` },
  ];
  if (data.billing) tiles.push({ label: 'Unpaid invoices', value: gbp(data.billing.outstanding), icon: CreditCard, note: data.billing.overdue ? `${data.billing.overdue} overdue` : 'None overdue', onClick: () => go('payments') });
  if (data.stores) tiles.push({ label: 'Active clients', value: String(data.stores.active), icon: Store, note: `${data.stores.onboarding} onboarding · ${data.stores.paused} paused`, onClick: data.role === 'admin' ? () => go('stores') : undefined });
  if (data.accounts) tiles.push({ label: 'Pending sign-ups', value: String(data.accounts.pending), icon: UserPlus, note: `${data.accounts.total} logins in total`, onClick: () => go('accounts') });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          {greeting}, {userName.split(' ')[0]}
        </h2>
        <p className="mt-1 text-[#9ab2af]">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </div>

      {error && <p className="text-sm text-[#fca5a5]">{error}</p>}

      {!!data.accounts?.pending && (
        <button type="button" onClick={() => go('accounts')} className="flex w-full items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-4 text-left text-amber-100 transition hover:bg-amber-500/15">
          <AlertCircle className="size-5 shrink-0" />
          <span className="flex-1">
            <strong>{data.accounts.pending} new sign-up{data.accounts.pending > 1 ? 's' : ''}</strong> waiting for approval
          </span>
          <span className="flex items-center gap-1 text-sm font-semibold">Review <ArrowRight className="size-4" /></span>
        </button>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map((t) => {
          const body = (
            <>
              <span className="flex items-center justify-between text-sm text-[#9ab2af]">
                {t.label}
                <t.icon className="size-4 text-[#5eead4]" />
              </span>
              <span className="mt-3 block text-3xl font-semibold tracking-tight text-white tabular-nums">{t.value}</span>
              {t.note && <span className="mt-1 block text-sm text-[#9ab2af]">{t.note}</span>}
            </>
          );
          return (
            <li key={t.label}>
              {t.onClick ? (
                <button type="button" onClick={t.onClick} className={`${card} block w-full p-5 text-left transition hover:border-[#12b39a]/50`}>
                  {body}
                </button>
              ) : (
                <div className={`${card} p-5`}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <OrdersChart days={data.days} />
        <section className={`${card} p-5`}>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Latest orders</h3>
            <button type="button" onClick={() => go('orders')} className="text-sm font-medium text-[#5eead4] hover:underline">
              View all
            </button>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="mt-6 flex items-center gap-2 text-sm text-[#9ab2af]">
              <Inbox className="size-4" /> No orders yet. They appear here as soon as calls are logged.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/5">
              {data.recentOrders.map((o) => (
                <li key={o.id} className="flex items-center gap-3 py-3 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-white">{o.customerName}</span>
                    <span className="block truncate text-[#9ab2af]">
                      {data.role !== 'store' ? `${o.storeName} · ` : ''}
                      {o.orderType} · {shortDate(o.createdAt)}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-medium tabular-nums text-white">{gbp(o.totalAmount)}</span>
                    <span className="block text-xs text-[#9ab2af]">{o.status}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {data.pendingSignups && data.pendingSignups.length > 0 && (
        <section className={`${card} p-5`}>
          <h3 className="font-semibold text-white">Sign-ups waiting for approval</h3>
          <ul className="mt-4 grid gap-3 lg:grid-cols-2">
            {data.pendingSignups.map((s) => (
              <li key={s.id} className="rounded-xl border border-white/10 bg-[#041716] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{s.store?.name || s.name}</p>
                    <p className="truncate text-sm text-[#9ab2af]">
                      {s.name} · {s.store?.businessType}
                    </p>
                  </div>
                  <StatusBadge status="Pending" />
                </div>
                <p className="mt-2 break-all text-sm text-[#c9d9d7]">
                  {s.email}
                  {s.phone ? ` · ${s.phone}` : ''}
                </p>
                {s.store?.address && <p className="text-sm text-[#9ab2af]">{s.store.address}</p>}
                <p className="mt-1 text-xs text-[#9ab2af]">Signed up {shortDate(s.createdAt)}</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" disabled={busyId === s.id} onClick={() => decide(s.id, true)} className="inline-flex items-center gap-1.5 rounded-full bg-[#12b39a] px-4 py-2 text-sm font-semibold text-[#022c26] hover:bg-[#5eead4] disabled:opacity-60">
                    <Check className="size-4" /> Approve
                  </button>
                  <button type="button" disabled={busyId === s.id} onClick={() => decide(s.id, false)} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-sm text-[#fca5a5] hover:border-red-400/50 disabled:opacity-60">
                    <X className="size-4" /> Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.role === 'admin' && !!data.newEnquiries && (
        <a href="/admin" className={`${card} flex items-center gap-3 p-5 text-sm text-[#c9d9d7] hover:border-[#12b39a]/50`}>
          <Inbox className="size-5 text-[#5eead4]" />
          <span className="flex-1">
            <strong className="text-white">{data.newEnquiries}</strong> new website enquir{data.newEnquiries > 1 ? 'ies' : 'y'} (consultations, quotes, referrals)
          </span>
          <span className="flex items-center gap-1 font-semibold text-[#5eead4]">
            Open website admin <ArrowRight className="size-4" />
          </span>
        </a>
      )}
    </div>
  );
}

/** Single-series bar chart: orders per day, last 14 days. Hover/focus shows the exact value. */
function OrdersChart({ days }: { days: { date: string; orders: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(4, ...days.map((d) => d.orders));
  const total = days.reduce((s, d) => s + d.orders, 0);
  const label = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  return (
    <section className={`${card} p-5`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold text-white">Orders per day</h3>
        <p className="text-sm text-[#9ab2af]">Last 14 days · {total} total</p>
      </div>
      <div className="relative mt-6 h-48" role="img" aria-label={`Orders per day for the last 14 days, ${total} in total`}>
        {/* recessive gridlines at max and half */}
        {[1, 0.5].map((f) => (
          <div key={f} className="absolute inset-x-0 border-t border-dashed border-white/10" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2.5 right-0 bg-[#0b2120] pl-1 text-[11px] text-[#9ab2af]">{Math.round(max * f)}</span>
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 border-t border-white/20" />
        <div className="absolute inset-0 right-6 flex items-end gap-[2px]">
          {days.map((d, i) => (
            <div
              key={d.date}
              className="group relative flex h-full flex-1 items-end"
              tabIndex={0}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              aria-label={`${label(d.date)}: ${d.orders} orders`}
            >
              <div
                className={`w-full rounded-t-[4px] transition-colors ${hover === i ? 'bg-[#5eead4]' : 'bg-[#12b39a]'}`}
                style={{ height: d.orders ? `${(d.orders / max) * 100}%` : '2px', opacity: d.orders ? 1 : 0.35 }}
              />
              {hover === i && (
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#041716] px-3 py-1.5 text-xs text-white shadow-xl">
                  <span className="text-[#9ab2af]">{label(d.date)}</span> · <strong>{d.orders}</strong> order{d.orders === 1 ? '' : 's'}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mr-6 mt-2 flex justify-between text-[11px] text-[#9ab2af]">
        <span>{label(days[0].date)}</span>
        <span>{label(days[days.length - 1].date)}</span>
      </div>
      <table className="sr-only">
        <caption>Orders per day</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <th scope="row">{label(d.date)}</th>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
