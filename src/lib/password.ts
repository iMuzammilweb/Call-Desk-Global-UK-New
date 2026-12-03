import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const PREFIX = 'scrypt$';

/** Returns true when the stored value is already a scrypt hash (not legacy plaintext). */
export function isHashed(stored: string | undefined): boolean {
  return typeof stored === 'string' && stored.startsWith(PREFIX);
}

/** Hash a password as `scrypt$<salt-hex>$<hash-hex>`. */
export function hashPassword(plain: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(plain, salt, 64);
  return `${PREFIX}${salt.toString('hex')}$${hash.toString('hex')}`;
}

/** Constant-time password check against a stored scrypt hash. */
export function verifyPassword(plain: string, stored: string | undefined): boolean {
  if (!plain || !stored || !isHashed(stored)) return false;
  const [, saltHex, hashHex] = stored.split('$');
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(plain, Buffer.from(saltHex, 'hex'), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
