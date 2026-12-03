import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { StoreItem } from '../../lib/types';
import { api, btnGhost, btnPrimary, card, Field, inputCls, Modal, Notice, shortDate, StatusBadge } from './ui';

const TYPES: StoreItem['businessType'][] = ['Restaurant', 'Takeaway', 'Retail', 'Corporate', 'Clinic', 'Hospitality', 'Other'];
const STATUSES: StoreItem['status'][] = ['Active', 'Onboarding', 'Paused'];

/** Admin: the client businesses Callingdesk answers calls for. */
export function StoresManagement({ token, stores, onChanged }: { token: string; stores: StoreItem[]; onChanged: () => void }) {
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<StoreItem | 'new' | null>(null);
  const [msg, setMsg] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);

  const shown = useMemo(() => {
    const term = q.toLowerCase().trim();
    return stores.filter((s) => !term || [s.name, s.ownerName, s.email, s.phone, s.address].some((v) => v?.toLowerCase().includes(term)));
  }, [stores, q]);

  const remove = async (s: StoreItem) => {
    if (!confirm(`Delete ${s.name}? Its logins will no longer work. Orders, menus and invoices stay in the records.`)) return;
    const r = await api(token, `/api/stores/${s.id}`, { method: 'DELETE' });
    setMsg(r.ok ? { kind: 'ok', text: `${s.name} deleted.` } : { kind: 'error', text: r.data.error || 'Delete failed.' });
    onChanged();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[#9ab2af]">
          {stores.length} client{stores.length === 1 ? '' : 's'} · {stores.filter((s) => s.status === 'Active').length} active
        </p>
        <div className="flex gap-3">
          <label className="relative flex-1 sm:w-72">
            <span className="sr-only">Search stores</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#9ab2af]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stores…" className={`${inputCls} pl-10`} />
          </label>
          <button type="button" className={btnPrimary} onClick={() => setEditing('new')}>
            <Plus className="size-4" /> Add store
          </button>
        </div>
      </div>

      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}

      <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {shown.map((s) => (
          <li key={s.id} className={`${card} flex flex-col p-5`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-white">{s.name}</p>
                <p className="text-sm text-[#9ab2af]">{s.businessType}</p>
              </div>
              <StatusBadge status={s.status} />
            </div>
            <dl className="mt-4 grid gap-1.5 text-sm">
              <Row label="Owner">{s.ownerName || '—'}</Row>
              <Row label="Phone">{s.phone || '—'}</Row>
              <Row label="Email">
                <span className="break-all">{s.email || '—'}</span>
              </Row>
              <Row label="Address">{s.address || '—'}</Row>
              {s.openingHours && <Row label="Hours">{s.openingHours}</Row>}
            </dl>
            <div className="mt-auto flex items-center justify-between pt-5">
              <span className="text-xs text-[#9ab2af]">Added {shortDate(s.createdAt)}</span>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => setEditing(s)} className={btnGhost}>
                  <Pencil className="size-4" /> Edit
                </button>
                <button type="button" onClick={() => remove(s)} aria-label={`Delete ${s.name}`} title="Delete" className="grid size-9 place-items-center rounded-full border border-white/10 text-[#fca5a5] hover:border-red-400/50 hover:bg-red-500/10">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className={`${card} p-8 text-center text-[#9ab2af]`}>No stores match your search.</p>}

      {editing && (
        <StoreForm
          token={token}
          store={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(text) => {
            setEditing(null);
            setMsg({ kind: 'ok', text });
            onChanged();
          }}
        />
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[72px_1fr] gap-2">
      <dt className="text-[#9ab2af]">{label}</dt>
      <dd className="text-[#c9d9d7]">{children}</dd>
    </div>
  );
}

function StoreForm({ token, store, onClose, onSaved }: { token: string; store: StoreItem | null; onClose: () => void; onSaved: (msg: string) => void }) {
  const [f, setF] = useState({
    name: store?.name || '',
    businessType: store?.businessType || 'Restaurant',
    ownerName: store?.ownerName || '',
    email: store?.email || '',
    phone: store?.phone || '',
    address: store?.address || '',
    status: store?.status || 'Active',
    openingHours: store?.openingHours || '',
    specialInstructions: store?.specialInstructions || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((prev) => ({ ...prev, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = store
      ? await api(token, `/api/stores/${store.id}`, { method: 'PUT', body: JSON.stringify(f) })
      : await api(token, '/api/stores', { method: 'POST', body: JSON.stringify(f) });
    setBusy(false);
    if (!r.ok) return setError(r.data.error || 'Could not save the store.');
    onSaved(store ? `${f.name} updated.` : `${f.name} added. Create a login for it in Accounts.`);
  };

  return (
    <Modal title={store ? `Edit ${store.name}` : 'Add a client store'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Business name">
          <input required value={f.name} onChange={set('name')} className={inputCls} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Business type">
            <select value={f.businessType} onChange={set('businessType')} className={inputCls}>
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select value={f.status} onChange={set('status')} className={inputCls}>
              {STATUSES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Owner / manager">
          <input value={f.ownerName} onChange={set('ownerName')} className={inputCls} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email">
            <input type="email" required value={f.email} onChange={set('email')} className={inputCls} />
          </Field>
          <Field label="Phone">
            <input required value={f.phone} onChange={set('phone')} className={inputCls} />
          </Field>
        </div>
        <Field label="Address">
          <input value={f.address} onChange={set('address')} className={inputCls} />
        </Field>
        <Field label="Opening hours" hint="Shown to agents taking calls, e.g. Mon–Sun 5pm–11pm">
          <input value={f.openingHours} onChange={set('openingHours')} className={inputCls} />
        </Field>
        <Field label="Call instructions for agents">
          <textarea rows={3} value={f.specialInstructions} onChange={set('specialInstructions')} className={inputCls} />
        </Field>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btnGhost} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={btnPrimary} disabled={busy}>
            {busy && <Loader2 className="size-4 animate-spin" />} {store ? 'Save changes' : 'Add store'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
