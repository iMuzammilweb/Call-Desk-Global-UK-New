/**
 * Browser-side helper for the admin console: keeps the signed session token
 * (sessionStorage, cleared when the tab closes) and attaches it to API calls.
 */
const KEY = 'cg_admin_token';

export function getAdminToken(): string {
  try {
    return sessionStorage.getItem(KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(KEY, token);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}

/** fetch() with the admin Bearer token. A 401 clears the token and signals a logout. */
export async function adminFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = getAdminToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(input, { ...init, headers });
  if (res.status === 401 && !input.endsWith('/admin/login') && !input.endsWith('/admin/change-password')) {
    setAdminToken(null);
    window.dispatchEvent(new CustomEvent('admin:session-expired'));
  }
  return res;
}
