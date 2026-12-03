import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Check, KeyRound, Loader2, Pencil, Plus, Power, Search, Trash2, Wand2 } from 'lucide-react';
import type { StoreItem, UserRole } from '../../lib/types';
import { api, btnGhost, btnPrimary, card, Field, inputCls, Modal, Notice, shortDate, StatusBadge } from './ui';

interface Account {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  storeId?: string;
  storeName?: string;
  phone?: string;
  status: 'Active' | 'Inactive' | 'Pending';
  lastLoginAt?: string;
  createdAt: string;
}

const ROLE_NAME: Record<UserRole, string> = { admin: 'Admin', staff: 'Staff', store: 'Client store' };
const FILTERS = ['All', 'Pending', 'Active', 'Inactive'] as const;

const makePassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
  const bytes = crypto.getRandomValues(new Uint32Array(14));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};

export function AccountsManagement({ token, currentUserId, stores, onStoresChanged }: { token: string; currentUserId: string; stores: StoreItem[]; onStoresChanged: () => void }) {
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const [editing, setEditing] = useState<Account | 'new' | null>(null);
  const [resetting, setResetting] = useState<Account | null>(null);
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    const r = await api<{ users: Account[] }>(token, '/api/users');
    if (r.ok) setAccounts(r.data.users);
    else setMsg({ kind: 'error', text: r.data.error || 'Could not load accounts.' });
  }, [token]);
  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: accounts?.length || 0, Pending: 0, Active: 0, Inactive: 0 };
    accounts?.forEach((a) => (c[a.status] = (c[a.status] || 0) + 1));
    return c;
  }, [accounts]);

  const shown = useMemo(() => {
    const term = q.toLowerCase().trim();
    return (accounts || [])
      .filter((a) => filter === 'All' || a.status === filter)
      .filter((a) => !term || [a.name, a.email, a.storeName, a.phone].some((v) => v?.toLowerCase().includes(term)))
      .sort((a, b) => (a.status === 'Pending' ? -1 : 0) - (b.status === 'Pending' ? -1 : 0) || b.createdAt.localeCompare(a.createdAt));
  }, [accounts, filter, q]);

  const update = async (a: Account, body: object, done: string) => {
    setBusyId(a.id);
    const r = await api(token, `/api/users/${a.id}`, { method: 'PUT', body: JSON.stringify(body) });
    setBusyId('');
    setMsg(r.ok ? { kind: 'ok', text: done } : { kind: 'error', text: r.data.error || 'Update failed.' });
    if (r.ok) {
      load();
      onStoresChanged();
    }
  };

  const remove = async (a: Account) => {
    const text = a.status === 'Pending' ? `Reject the sign-up from ${a.name}?` : `Delete the login for ${a.name} (${a.email})? This cannot be undone.`;
    if (!confirm(text)) return;
    setBusyId(a.id);
    const r = await api(token, `/api/users/${a.id}`, { method: 'DELETE' });
    setBusyId('');
    setMsg(r.ok ? { kind: 'ok', text: a.status === 'Pending' ? 'Sign-up rejected.' : 'Login deleted.' } : { kind: 'error', text: r.data.error || 'Delete failed.' });
    if (r.ok) {
      load();
      onStoresChanged();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter accounts">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                filter === f ? 'border-[#12b39a] bg-[#12b39a] text-[#022c26]' : 'border-white/15 text-[#c9d9d7] hover:text-white'
              }`}
            >
              {f} <span className="tabular-nums opacity-75">({counts[f] || 0})</span>
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <label className="relative flex-1 lg:w-72">
            <span className="sr-only">Search accounts</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#9ab2af]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, store…" className={`${inputCls} pl-10`} />
          </label>
          <button type="button" className={btnPrimary} onClick={() => setEditing('new')}>
            <Plus className="size-4" /> Add login
          </button>
        </div>
      </div>

      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}

      <div className={`${card} overflow-x-auto`}>
        {!accounts ? (
          <div className="p-8">
            <Loader2 className="size-6 animate-spin text-[#9ab2af]" aria-label="Loading" />
          </div>
        ) : shown.length === 0 ? (
          <p className="p-8 text-center text-[#9ab2af]">No accounts match this view.</p>
        ) : (
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-[#9ab2af]">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Account</th>
                <th className="px-5 py-3.5 font-semibold">Role</th>
                <th className="px-5 py-3.5 font-semibold">Store</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Last sign-in</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {shown.map((a) => {
                const self = a.id === currentUserId;
                const busy = busyId === a.id;
                return (
                  <tr key={a.id} className={a.status === 'Pending' ? 'bg-amber-500/[0.04]' : undefined}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">
                        {a.name} {self && <span className="text-xs text-[#5eead4]">(you)</span>}
                      </p>
                      <p className="text-[#9ab2af]">{a.email}</p>
                      {a.phone && <p className="text-xs text-[#9ab2af]">{a.phone}</p>}
                    </td>
                    <td className="px-5 py-4 text-[#c9d9d7]">{ROLE_NAME[a.role]}</td>
                    <td className="px-5 py-4 text-[#c9d9d7]">{a.role === 'store' ? stores.find((s) => s.id === a.storeId)?.name || a.storeName || '—' : '—'}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={a.status} />
                      <p className="mt-1 text-xs text-[#9ab2af]">Joined {shortDate(a.createdAt)}</p>
                    </td>
                    <td className="px-5 py-4 text-[#9ab2af]">{a.lastLoginAt ? shortDate(a.lastLoginAt) : 'Never'}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1.5">
                        {a.status === 'Pending' ? (
                          <button type="button" disabled={busy} onClick={() => update(a, { status: 'Active' }, `${a.name} approved. They can now sign in.`)} className="inline-flex items-center gap-1.5 rounded-full bg-[#12b39a] px-3.5 py-1.5 text-xs font-semibold text-[#022c26] hover:bg-[#5eead4] disabled:opacity-60">
                            <Check className="size-3.5" /> Approve
                          </button>
                        ) : (
                          !self && (
                            <IconAction
                              label={a.status === 'Active' ? 'Deactivate' : 'Activate'}
                              disabled={busy}
                              onClick={() => update(a, { status: a.status === 'Active' ? 'Inactive' : 'Active' }, a.status === 'Active' ? `${a.name} deactivated and signed out.` : `${a.name} activated.`)}
                            >
                              <Power className="size-4" />
                            </IconAction>
                          )
                        )}
                        <IconAction label="Edit" onClick={() => setEditing(a)}>
                          <Pencil className="size-4" />
                        </IconAction>
                        <IconAction label="Reset password" onClick={() => setResetting(a)}>
                          <KeyRound className="size-4" />
                        </IconAction>
                        {!self && (
                          <IconAction label={a.status === 'Pending' ? 'Reject' : 'Delete'} danger disabled={busy} onClick={() => remove(a)}>
                            <Trash2 className="size-4" />
                          </IconAction>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <AccountForm
          token={token}
          account={editing === 'new' ? null : editing}
          stores={stores}
          isSelf={editing !== 'new' && editing.id === currentUserId}
          onClose={() => setEditing(null)}
          onSaved={(text) => {
            setEditing(null);
            setMsg({ kind: 'ok', text });
            load();
            onStoresChanged();
          }}
        />
      )}
      {resetting && (
        <ResetPassword
          token={token}
          account={resetting}
          onClose={() => setResetting(null)}
          onDone={() => {
            setMsg({ kind: 'ok', text: `Password updated for ${resetting.name}. Share it with them securely.` });
            setResetting(null);
          }}
        />
      )}
    </div>
  );
}

function IconAction({ label, onClick, children, danger, disabled }: { label: string; onClick: () => void; children: ReactNode; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid size-8 place-items-center rounded-lg border border-white/10 transition disabled:opacity-50 ${
        danger ? 'text-[#fca5a5] hover:border-red-400/50 hover:bg-red-500/10' : 'text-[#c9d9d7] hover:border-white/30 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

function AccountForm({ token, account, stores, isSelf, onClose, onSaved }: { token: string; account: Account | null; stores: StoreItem[]; isSelf: boolean; onClose: () => void; onSaved: (msg: string) => void }) {
  const [name, setName] = useState(account?.name || '');
  const [email, setEmail] = useState(account?.email || '');
  const [phone, setPhone] = useState(account?.phone || '');
  const [role, setRole] = useState<UserRole>(account?.role || 'store');
  const [storeId, setStoreId] = useState(account?.storeId || stores[0]?.id || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body: Record<string, unknown> = { name, phone, role, storeId: role === 'store' ? storeId : undefined };
    if (!account) Object.assign(body, { email, password });
    const r = account
      ? await api(token, `/api/users/${account.id}`, { method: 'PUT', body: JSON.stringify(body) })
      : await api(token, '/api/users', { method: 'POST', body: JSON.stringify(body) });
    setBusy(false);
    if (!r.ok) return setError(r.data.error || 'Could not save.');
    onSaved(account ? 'Account updated.' : `Login created for ${name}. Share the email and password with them securely.`);
  };

  return (
    <Modal title={account ? 'Edit login' : 'Add a login'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name">
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Email address" hint={account ? 'Email cannot be changed. Create a new login instead.' : undefined}>
          <input type="email" required disabled={!!account} value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputCls} disabled:opacity-60`} />
        </Field>
        <Field label="Phone (optional)">
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Access level">
          <select value={role} disabled={isSelf} onChange={(e) => setRole(e.target.value as UserRole)} className={inputCls}>
            <option value="store">Client store: sees only their own store</option>
            <option value="staff">Staff: takes orders for every store</option>
            <option value="admin">Admin: full access, including accounts and billing</option>
          </select>
        </Field>
        {role === 'store' && (
          <Field label="Store">
            <select required value={storeId} onChange={(e) => setStoreId(e.target.value)} className={inputCls}>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        {!account && (
          <Field label="Password" hint="At least 8 characters.">
            <div className="flex gap-2">
              <input required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} font-mono`} autoComplete="new-password" />
              <button type="button" className={btnGhost} onClick={() => setPassword(makePassword())} title="Generate a strong password">
                <Wand2 className="size-4" /> Generate
              </button>
            </div>
          </Field>
        )}
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btnGhost} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={btnPrimary} disabled={busy}>
            {busy && <Loader2 className="size-4 animate-spin" />} {account ? 'Save changes' : 'Create login'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ResetPassword({ token, account, onClose, onDone }: { token: string; account: Account; onClose: () => void; onDone: () => void }) {
  const [password, setPassword] = useState(makePassword());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await api(token, `/api/users/${account.id}`, { method: 'PUT', body: JSON.stringify({ password }) });
    setBusy(false);
    if (!r.ok) return setError(r.data.error || 'Could not reset the password.');
    onDone();
  };
  return (
    <Modal title={`Reset password: ${account.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="New password" hint="Copy it before saving. It will not be shown again.">
          <div className="flex gap-2">
            <input required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} font-mono`} />
            <button type="button" className={btnGhost} onClick={() => setPassword(makePassword())}>
              <Wand2 className="size-4" /> New
            </button>
          </div>
        </Field>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex justify-end gap-2">
          <button type="button" className={btnGhost} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={btnPrimary} disabled={busy}>
            {busy && <Loader2 className="size-4 animate-spin" />} Set password
          </button>
        </div>
      </form>
    </Modal>
  );
}
