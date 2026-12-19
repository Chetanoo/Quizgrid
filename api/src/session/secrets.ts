import { createHash, randomBytes, randomInt } from 'node:crypto';

// Passwords and session tokens are long and random, so nobody can guess them from their hash and
// a fast hash is enough. Passwords that people invent need a slow one, such as argon2.

/** Without letters and digits that look the same: i, l, o, 0, 1. */
const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';

/** For example: k7mf-2qxp-9rtd-h4wn */
export function createPassword(): string {
  const group = () =>
    Array.from({ length: 4 }, () => alphabet.charAt(randomInt(alphabet.length))).join('');
  return Array.from({ length: 4 }, group).join('-');
}

/** Dashes, spaces and capital letters make no difference, because phones like to add them. */
export function hashPassword(password: string): string {
  return hash(password.toLowerCase().replace(/[^a-z0-9]/g, ''));
}

export function createToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return hash(token);
}

function hash(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
