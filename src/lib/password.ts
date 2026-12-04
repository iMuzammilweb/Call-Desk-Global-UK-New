import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * Password hashing with scrypt.
 *
 * The site runs on the Cloudflare Workers Free plan, which allows 10 ms of CPU
 * per request. scrypt's default cost (N=16384) takes ~90 ms, so new hashes use
 * N=1024 (~4–5 ms): still salted and memory-hard, and sign-in attempts are rate
 * limited. If the site moves to Workers Paid, raise CURRENT_N (old hashes keep
 * working because the cost is stored in the prefix).
 *
 * Formats:
 *   scrypt-n1024$<salt-hex>$<hash-hex>   current
 *   scrypt$<salt-hex>$<hash-hex>         legacy, N=16384
 */
const CURRENT_N = 1024;
const CURRENT_PREFIX = `scrypt-n${CURRENT_N}$`;
const LEGACY_PREFIX = 'scrypt$';

function costOf(stored: string): number | null {
  if (stored.startsWith(LEGACY_PREFIX)) return 16384;
  const m = /^scrypt-n(\d+)\$/.exec(stored);
  return m ? Number(m[1]) : null;
}

/** True when the stored value is a scrypt hash (not legacy plaintext). */
export function isHashed(stored: string | undefined): boolean {
  return typeof stored === 'string' && costOf(stored) !== null;
}

/** True when the hash uses a heavier cost than the current setting. */
export function needsRehash(stored: string | undefined): boolean {
  return typeof stored === 'string' && costOf(stored) !== CURRENT_N;
}

export function hashPassword(plain: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(plain, salt, 64, { N: CURRENT_N });
  return `${CURRENT_PREFIX}${salt.toString('hex')}$${hash.toString('hex')}`;
}

/** Constant-time password check against a stored scrypt hash. */
export function verifyPassword(plain: string, stored: string | undefined): boolean {
  if (!plain || !stored) return false;
  const N = costOf(stored);
  if (!N || N > 16384) return false;
  const [, saltHex, hashHex] = stored.split('$');
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(plain, Buffer.from(saltHex, 'hex'), expected.length, { N, maxmem: 64 * 1024 * 1024 });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
