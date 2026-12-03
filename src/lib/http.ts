import { getRequestUser, type SessionUser } from './auth';

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export const badRequest = (error: string) => json({ error }, 400);

/** Parse a JSON body; returns null when the body is missing or malformed. */
export async function readJson<T = any>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

/** Returns the admin user, or a 401/403 Response to send back as-is. */
export function requireAdmin(request: Request): SessionUser | Response {
  const user = getRequestUser(request);
  if (!user) return json({ error: 'Authentication required' }, 401);
  if (user.role !== 'admin') return json({ error: 'Admin privileges required' }, 403);
  return user;
}

/** Trim and length-cap an optional string field from a form submission. */
export function clean(value: unknown, max = 500): string {
  if (value === undefined || value === null) return '';
  return String(value).trim().slice(0, max);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (value: string) => EMAIL_RE.test(value);

/**
 * Tiny in-memory rate limiter for the public enquiry endpoints
 * (max `limit` submissions per IP per window).
 */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, limit = 8, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > limit;
}
