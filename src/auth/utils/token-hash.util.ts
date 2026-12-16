import { createHash, timingSafeEqual } from 'node:crypto';

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function tokenMatchesHash(token: string, storedHash: string): boolean {
  const tokenHash = Buffer.from(hashToken(token));
  const stored = Buffer.from(storedHash);
  return tokenHash.length === stored.length && timingSafeEqual(tokenHash, stored);
}
