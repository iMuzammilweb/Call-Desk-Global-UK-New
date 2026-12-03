import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** Small shared pieces for the portal's own tabs (Dashboard, Accounts, Stores). */

export async function api<T = any>(token: string, url: string, init: RequestInit = {}): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (init.body) headers.set('Content-Type', 'application/json');
  try {
    const res = await fetch(url, { ...init, headers });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) window.dispatchEvent(new CustomEvent('portal:session-expired'));
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: 'Network error. Please check your connection.' } as any };
  }
}

export const gbp = (n: number) => '£' + (n || 0).toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const shortDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export const card = 'rounded-2xl border border-white/10 bg-white/[0.03]';
export const inputCls =
  'w-full rounded-xl border border-white/10 bg-[#041716] px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-[#5f7876] focus:border-[#12b39a]';
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#12b39a] px-5 py-2.5 text-sm font-semibold text-[#022c26] transition hover:bg-[#5eead4] disabled:cursor-not-allowed disabled:opacity-60';
export const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-[#c9d9d7] transition hover:border-white/30 hover:text-white disabled:opacity-50';

const TONES: Record<string, string> = {
  Active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Pending: 'bg-amber-500/15 text-amber-200 border-amber-500/30',
  Onboarding: 'bg-sky-500/15 text-sky-200 border-sky-500/30',
  Inactive: 'bg-white/5 text-[#9ab2af] border-white/15',
  Paused: 'bg-white/5 text-[#9ab2af] border-white/15',
};
export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONES[status] || TONES.Inactive}`}>{status}</span>;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[#c9d9d7]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-[#9ab2af]">{hint}</span>}
    </label>
  );
}

/** Accessible modal on the native <dialog> element (focus trap + Escape for free). */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(560px,calc(100vw-32px))] rounded-3xl border border-white/10 bg-[#0a2423] p-0 text-[#f1f7f6] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#9ab2af] hover:bg-white/5 hover:text-white" aria-label="Close">
          <X className="size-4" />
        </button>
      </div>
      <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>
    </dialog>
  );
}

export function Notice({ kind, children }: { kind: 'error' | 'ok'; children: ReactNode }) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 text-sm ${
        kind === 'error' ? 'border-red-500/30 bg-red-500/10 text-[#fca5a5]' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
      }`}
    >
      {children}
    </p>
  );
}
