import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LockKeyhole,
  LogOut,
  Menu as MenuIcon,
  PhoneCall,
  Settings2,
  UserCog,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import type { StoreItem, UserRole } from '../../lib/types';
import { OrdersManagement } from './OrdersManagement';
import { MenuManagement } from './MenuManagement';
import { CustomersDirectory } from './CustomersDirectory';
import { PaymentsManagement } from './PaymentsManagement';
import { Dashboard } from './Dashboard';
import { AccountsManagement } from './AccountsManagement';
import { StoresManagement } from './StoresManagement';
import { api, btnGhost, btnPrimary, Field, inputCls, Modal, Notice } from './ui';

/**
 * Client portal (/portal): one sign-in for Callingdesk admins, call-handling
 * staff and client stores. Store accounts only see their own records (the API
 * enforces that; the UI just hides what does not apply). Businesses can sign
 * up here; their account stays Pending until an admin approves it.
 */

interface PortalUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  storeId?: string;
  storeName?: string;
}

type Tab = 'dashboard' | 'orders' | 'menu' | 'customers' | 'payments' | 'accounts' | 'stores';

const TOKEN_KEY = 'cg_portal_token';
const tokenStore = {
  get: () => {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  },
  set: (t: string | null) => {
    try {
      if (t) sessionStorage.setItem(TOKEN_KEY, t);
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage unavailable */
    }
  },
};

const ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Callingdesk Admin',
  staff: 'Call Handling Team',
  store: 'Client Account',
};

const TABS: { id: Tab; label: string; icon: typeof PhoneCall; hint: string; roles?: UserRole[] }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, hint: 'Today at a glance' },
  { id: 'orders', label: 'Orders & Calls', icon: PhoneCall, hint: 'Telephone orders, bookings and enquiries' },
  { id: 'menu', label: 'Menu & Scripts', icon: Utensils, hint: 'Items and prices our agents quote' },
  { id: 'customers', label: 'Customers', icon: Users, hint: 'Caller directory and notes' },
  { id: 'payments', label: 'Billing & Invoices', icon: CreditCard, hint: 'Package invoices and payment status' },
  { id: 'accounts', label: 'Accounts & Sign-ups', icon: UserCog, hint: 'Approve sign-ups and manage every login', roles: ['admin'] },
  { id: 'stores', label: 'Client Stores', icon: Building2, hint: 'The businesses we answer calls for', roles: ['admin'] },
];

export default function PortalApp() {
  const [token, setToken] = useState('');
  const [user, setUser] = useState<PortalUser | null>(null);
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [navOpen, setNavOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [expired, setExpired] = useState(false);

  const signOut = useCallback(() => {
    tokenStore.set(null);
    setToken('');
    setUser(null);
    setStores([]);
  }, []);

  const loadStores = useCallback(async (t: string) => {
    const r = await api<{ stores: StoreItem[] }>(t, '/api/stores');
    if (r.ok) setStores(r.data.stores || []);
  }, []);

  const loadSession = useCallback(
    async (t: string) => {
      const me = await api<{ user: PortalUser }>(t, '/api/auth/me');
      if (!me.ok) {
        signOut();
        return false;
      }
      setToken(t);
      setUser(me.data.user);
      await loadStores(t);
      return true;
    },
    [signOut, loadStores],
  );

  useEffect(() => {
    const saved = tokenStore.get();
    (saved ? loadSession(saved) : Promise.resolve(false)).finally(() => setChecking(false));
  }, [loadSession]);

  // Any 401 (expired session, account deactivated) returns to the sign-in screen.
  useEffect(() => {
    const onExpired = () => {
      signOut();
      setExpired(true);
    };
    window.addEventListener('portal:session-expired', onExpired);
    return () => window.removeEventListener('portal:session-expired', onExpired);
  }, [signOut]);

  const allowed = TABS.filter((t) => !t.roles || (user && t.roles.includes(user.role)));

  // Restore the last tab from the URL hash (#orders, #accounts, …)
  useEffect(() => {
    if (!user) return;
    const fromHash = window.location.hash.slice(1) as Tab;
    if (allowed.some((t) => t.id === fromHash)) setTab(fromHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const go = (t: Tab) => {
    setTab(t);
    setNavOpen(false);
    history.replaceState(null, '', `#${t}`);
    window.scrollTo({ top: 0 });
  };

  if (checking) {
    return (
      <div className="grid min-h-dvh place-items-center text-[#9ab2af]">
        <Loader2 className="size-6 animate-spin" aria-label="Loading" />
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        expired={expired}
        onSignedIn={async (t) => {
          tokenStore.set(t);
          setExpired(false);
          await loadSession(t);
        }}
      />
    );
  }

  const active = allowed.find((t) => t.id === tab) || allowed[0];
  const props = { currentUser: user, authToken: token, stores };

  return (
    <div className="flex min-h-dvh">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-[#071a1a] transition-transform duration-300 lg:translate-x-0 ${
          navOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 shrink-0 items-center justify-between px-6">
          <a href="/" className="font-semibold tracking-tight text-white">
            callingdesk <span className="text-[#5eead4]">global</span>
          </a>
          <button type="button" className="rounded-lg p-2 text-[#9ab2af] hover:bg-white/5 lg:hidden" onClick={() => setNavOpen(false)} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <div className="mx-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5eead4]">{ROLE_LABEL[user.role]}</p>
          <p className="mt-1 truncate font-semibold text-white">{user.storeName || user.name}</p>
          <p className="truncate text-sm text-[#9ab2af]">{user.email}</p>
        </div>
        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto px-3" aria-label="Portal">
          {allowed.map((t, i) => (
            <div key={t.id}>
              {t.roles && !allowed[i - 1]?.roles && <p className="mb-1 mt-5 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5f7876]">Management</p>}
              <button
                type="button"
                onClick={() => go(t.id)}
                aria-current={active.id === t.id ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  active.id === t.id ? 'bg-[#12b39a] text-[#022c26]' : 'text-[#c9d9d7] hover:bg-white/5 hover:text-white'
                }`}
              >
                <t.icon className="size-[18px] shrink-0" />
                {t.label}
              </button>
            </div>
          ))}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          {user.role === 'admin' && (
            <a href="/admin" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-[#c9d9d7] hover:bg-white/5 hover:text-white">
              <Settings2 className="size-[18px]" /> Website admin
            </a>
          )}
          {user.id !== 'user-admin-root' && (
            <button type="button" onClick={() => setPwOpen(true)} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm text-[#c9d9d7] hover:bg-white/5 hover:text-white">
              <KeyRound className="size-[18px]" /> Change password
            </button>
          )}
          <a href="/" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-[#c9d9d7] hover:bg-white/5 hover:text-white">
            <ArrowLeft className="size-[18px]" /> Back to website
          </a>
          <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm text-[#fca5a5] hover:bg-red-500/10">
            <LogOut className="size-[18px]" /> Sign out
          </button>
        </div>
      </aside>
      {navOpen && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setNavOpen(false)} />}

      <div className="min-w-0 flex-1 lg:pl-72">
        <header className="sticky top-0 z-20 flex h-20 items-center gap-4 border-b border-white/10 bg-[#051c1c]/85 px-5 backdrop-blur-xl sm:px-8">
          <button type="button" className="rounded-lg p-2 text-[#c9d9d7] hover:bg-white/5 lg:hidden" onClick={() => setNavOpen(true)} aria-label="Open menu">
            <MenuIcon className="size-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-white sm:text-xl">{active.label}</h1>
            <p className="hidden truncate text-sm text-[#9ab2af] sm:block">{active.hint}</p>
          </div>
          <p className="ml-auto hidden text-sm text-[#9ab2af] md:block">
            Signed in as <span className="text-white">{user.name}</span>
          </p>
        </header>
        <main className="p-5 sm:p-8">
          {active.id === 'dashboard' && <Dashboard token={token} userName={user.name} go={go} />}
          {active.id === 'orders' && <OrdersManagement key="orders" {...props} />}
          {active.id === 'menu' && <MenuManagement key="menu" {...props} />}
          {active.id === 'customers' && <CustomersDirectory key="customers" {...props} />}
          {active.id === 'payments' && <PaymentsManagement key="payments" {...props} />}
          {active.id === 'accounts' && <AccountsManagement token={token} currentUserId={user.id} stores={stores} onStoresChanged={() => loadStores(token)} />}
          {active.id === 'stores' && <StoresManagement token={token} stores={stores} onChanged={() => loadStores(token)} />}
        </main>
      </div>

      {pwOpen && <ChangePassword token={token} onClose={() => setPwOpen(false)} />}
    </div>
  );
}

function ChangePassword({ token, onClose }: { token: string; onClose: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (next !== confirmPw) return setError('The new passwords do not match.');
    setBusy(true);
    setError('');
    const r = await api(token, '/api/auth/password', { method: 'POST', body: JSON.stringify({ currentPassword: current, newPassword: next }) });
    setBusy(false);
    if (!r.ok) return setError(r.data.error || 'Could not change the password.');
    setDone(true);
  };

  return (
    <Modal title="Change password" onClose={onClose}>
      {done ? (
        <div className="space-y-4">
          <Notice kind="ok">Your password has been changed.</Notice>
          <div className="flex justify-end">
            <button type="button" className={btnPrimary} onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="Current password">
            <input type="password" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={inputCls} />
          </Field>
          <Field label="New password" hint="At least 8 characters.">
            <input type="password" required minLength={8} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Confirm new password">
            <input type="password" required minLength={8} autoComplete="new-password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} className={inputCls} />
          </Field>
          {error && <Notice kind="error">{error}</Notice>}
          <div className="flex justify-end gap-2">
            <button type="button" className={btnGhost} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary} disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />} Update password
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

/* ---------------- Sign in / Sign up ---------------- */

function AuthScreen({ onSignedIn, expired }: { onSignedIn: (token: string) => Promise<void>; expired: boolean }) {
  const [mode, setMode] = useState<'signin' | 'signup'>(() => (typeof location !== 'undefined' && location.hash === '#signup' ? 'signup' : 'signin'));
  const [signedUp, setSignedUp] = useState(false);

  const switchTo = (m: 'signin' | 'signup') => {
    setMode(m);
    history.replaceState(null, '', m === 'signup' ? '#signup' : location.pathname);
  };

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 size-[560px] rounded-full bg-[#12b39a]/20 blur-[140px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-40 size-[480px] rounded-full bg-[#65a30d]/15 blur-[140px]" />
      <div className={`relative w-full ${mode === 'signup' && !signedUp ? 'max-w-xl' : 'max-w-md'}`}>
        <a href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-[#9ab2af] hover:text-white">
          <ArrowLeft className="size-4" /> Back to website
        </a>
        <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-8 shadow-2xl backdrop-blur-xl sm:p-10">
          {signedUp ? (
            <div className="text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#12b39a]/15 text-[#5eead4]">
                <CheckCircle2 className="size-7" />
              </span>
              <h1 className="mt-6 text-2xl font-semibold text-white">Thanks for signing up</h1>
              <p className="mt-3 text-[#9ab2af]">
                Your account is waiting for approval. Our team will review it and get in touch shortly. You can sign in as soon as it is activated.
              </p>
              <button
                type="button"
                className={`${btnPrimary} mt-8 w-full py-3`}
                onClick={() => {
                  setSignedUp(false);
                  switchTo('signin');
                }}
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <>
              <span className="grid size-12 place-items-center rounded-2xl bg-[#12b39a]/15 text-[#5eead4]">
                <LockKeyhole className="size-5" />
              </span>
              <h1 className="mt-6 text-3xl font-semibold tracking-tight text-white">{mode === 'signin' ? 'Client Portal' : 'Create your account'}</h1>
              <p className="mt-2 text-[#9ab2af]">
                {mode === 'signin'
                  ? 'Sign in to view your orders, menu, customers and invoices.'
                  : 'Tell us about your business. Your account is activated once our team has approved it.'}
              </p>
              {expired && mode === 'signin' && (
                <div className="mt-6">
                  <Notice kind="error">Your session has ended. Please sign in again.</Notice>
                </div>
              )}
              {mode === 'signin' ? <SignInForm onSignedIn={onSignedIn} /> : <SignUpForm onDone={() => setSignedUp(true)} />}
              <p className="mt-6 text-center text-sm text-[#9ab2af]">
                {mode === 'signin' ? (
                  <>
                    New to Callingdesk Global?{' '}
                    <button type="button" onClick={() => switchTo('signup')} className="font-medium text-[#5eead4] hover:underline">
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button type="button" onClick={() => switchTo('signin')} className="font-medium text-[#5eead4] hover:underline">
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const authInput =
  'w-full rounded-xl border border-white/10 bg-[#041716] px-4 py-3 text-white outline-none transition placeholder:text-[#5f7876] focus:border-[#12b39a]';

function PasswordInput({ id, value, onChange, autoComplete }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? 'text' : 'password'} autoComplete={autoComplete} required value={value} onChange={(e) => onChange(e.target.value)} className={`${authInput} pr-12`} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-[#9ab2af] hover:text-white" aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function SignInForm({ onSignedIn }: { onSignedIn: (token: string) => Promise<void> }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        setError(data.error || 'Sign-in failed. Please try again.');
        return;
      }
      await onSignedIn(data.token);
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
      <div>
        <label htmlFor="portal-email" className="mb-2 block text-sm font-medium text-[#c9d9d7]">
          Email address
        </label>
        <input id="portal-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={authInput} placeholder="you@business.co.uk" />
      </div>
      <div>
        <label htmlFor="portal-password" className="mb-2 block text-sm font-medium text-[#c9d9d7]">
          Password
        </label>
        <PasswordInput id="portal-password" value={password} onChange={setPassword} autoComplete="current-password" />
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      <button type="submit" disabled={busy || !email || !password} className={`${btnPrimary} w-full py-3.5 text-base`}>
        {busy && <Loader2 className="size-4 animate-spin" />} Sign in
      </button>
    </form>
  );
}

const BUSINESS_TYPES = ['Restaurant', 'Takeaway', 'Retail', 'Hospitality', 'Corporate', 'Clinic', 'Other'];

function SignUpForm({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ businessName: '', businessType: 'Restaurant', ownerName: '', email: '', phone: '', address: '', password: '', website: '' });
  const [confirmPw, setConfirmPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.password.length < 8) return setError('Password must be at least 8 characters.');
    if (f.password !== confirmPw) return setError('The passwords do not match.');
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error || 'Sign-up failed. Please try again.');
      onDone();
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const label = 'mb-2 block text-sm font-medium text-[#c9d9d7]';
  return (
    <form onSubmit={submit} className="mt-8 space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
        <div>
          <label htmlFor="su-business" className={label}>
            Business name
          </label>
          <input id="su-business" required autoComplete="organization" value={f.businessName} onChange={set('businessName')} className={authInput} />
        </div>
        <div>
          <label htmlFor="su-type" className={label}>
            Business type
          </label>
          <select id="su-type" value={f.businessType} onChange={set('businessType')} className={authInput}>
            {BUSINESS_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="su-name" className={label}>
            Your name
          </label>
          <input id="su-name" required autoComplete="name" value={f.ownerName} onChange={set('ownerName')} className={authInput} />
        </div>
        <div>
          <label htmlFor="su-phone" className={label}>
            Phone number
          </label>
          <input id="su-phone" required type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} className={authInput} />
        </div>
      </div>
      <div>
        <label htmlFor="su-email" className={label}>
          Email address
        </label>
        <input id="su-email" required type="email" autoComplete="email" value={f.email} onChange={set('email')} className={authInput} placeholder="you@business.co.uk" />
      </div>
      <div>
        <label htmlFor="su-address" className={label}>
          Business address <span className="font-normal text-[#9ab2af]">(optional)</span>
        </label>
        <input id="su-address" autoComplete="street-address" value={f.address} onChange={set('address')} className={authInput} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="su-password" className={label}>
            Password
          </label>
          <PasswordInput id="su-password" value={f.password} onChange={(v) => setF((p) => ({ ...p, password: v }))} autoComplete="new-password" />
        </div>
        <div>
          <label htmlFor="su-confirm" className={label}>
            Confirm password
          </label>
          <PasswordInput id="su-confirm" value={confirmPw} onChange={setConfirmPw} autoComplete="new-password" />
        </div>
      </div>
      {/* Honeypot for bots; hidden from people and screen readers */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set('website')} className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      {error && <Notice kind="error">{error}</Notice>}
      <button type="submit" disabled={busy} className={`${btnPrimary} w-full py-3.5 text-base`}>
        {busy && <Loader2 className="size-4 animate-spin" />} Create account
      </button>
      <p className="text-center text-xs text-[#9ab2af]">
        By creating an account you agree to our{' '}
        <a href="/terms" className="underline hover:text-white">
          Terms
        </a>{' '}
        and{' '}
        <a href="/privacy" className="underline hover:text-white">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
