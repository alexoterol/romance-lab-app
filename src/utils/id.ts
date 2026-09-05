/**
 * Identifier generation.
 *
 * Session ids are idempotency keys: the ledger refuses a second write under
 * the same id, so a duplicate id would silently discard a real study session.
 * They are generated with the platform CSPRNG rather than `Math.random`, which
 * is neither uniformly distributed nor collision-safe at scale.
 */

import * as Crypto from 'expo-crypto';

/**
 * A v4 UUID from the platform's secure random source.
 *
 * Falls back to assembling one from `getRandomBytes` if `randomUUID` is
 * unavailable on the running platform; both paths are CSPRNG-backed.
 */
export function createId(): string {
  const uuid = (Crypto as { randomUUID?: () => string }).randomUUID;
  if (typeof uuid === 'function') return uuid();

  const bytes = Crypto.getRandomBytes(16);
  // Set the version (4) and variant (RFC 4122) bits.
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join('-');
}

/** Shape check for ids arriving from storage or a deep link. */
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidId(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}
