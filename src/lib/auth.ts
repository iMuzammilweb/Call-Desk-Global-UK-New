import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { env } from 'cloudflare:workers';
import { metaValue } from './d1';

export type SessionRole = 'admin' | 'staff' | 'store';

export interface SessionUser {
  id: string;
  email: string;
  role: SessionRole;
  name: string;
  storeId?: string;
}

interface TokenPayload extends SessionUser {
  exp: number;
}

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

/**
 * Signing secret: SESSION_SECRET (a Cloudflare secret) when set, otherwise a
 * random secret generated once and kept in D1 so sessions survive deploys.
 */
let SECRET = '';
export async function ensureSessionSecret(): Promise<void> {
  if (SECRET) return;
  const fromEnv = (env as { SESSION_SECRET?: string }).SESSION_SECRET;
  SECRET = fromEnv && fromEnv.length >= 32 ? fromEnv : await metaValue('session_secret', () => randomBytes(48).toString('hex'));
}

const b64url = (input: Buffer | string) => Buffer.from(input).toString('base64url');
const sign = (data: string) => {
  if (!SECRET) throw new Error('Session secret not loaded (call ensureSessionSecret first)');
  return createHmac('sha256', SECRET).update(data).digest('base64url');
};

export function createSessionToken(user: SessionUser): string {
  const payload: TokenPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    storeId: user.storeId,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const body = b64url(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string | null | undefined): SessionUser | null {
  if (!token) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;

  const expected = Buffer.from(sign(body));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as TokenPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    const { exp: _exp, ...user } = payload;
    return user;
  } catch {
    return null;
  }
}

export function getRequestUser(request: Request): SessionUser | null {
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  return verifySessionToken(token);
}
