import type { Db } from '../db/db.ts';
import { HttpError } from '../http/errors.ts';
import { createPassword, createToken, hashPassword, hashToken } from './secrets.ts';
import * as repository from './session.repository.ts';

/** Returns the token for the cookie. The database only gets its hash. */
export async function logIn(db: Db, password: string): Promise<string> {
  const user = await repository.findUserByPassword(db, hashPassword(password));
  if (!user) throw new HttpError(401, 'wrong_password', 'This password is not correct');

  const token = createToken();
  await repository.deleteExpiredSessions(db);
  await repository.insertSession(db, hashToken(token), user.id);
  return token;
}

/** Returns null if the token is unknown or too old. */
export async function checkToken(db: Db, token: string) {
  const session = await repository.findSession(db, hashToken(token));
  if (!session) return null;

  // Each visit starts the 30 days again, but one write per day is enough.
  if (session.is_older_than_a_day) await repository.extendSession(db, hashToken(token));

  return { userId: session.user_id, extended: session.is_older_than_a_day };
}

export async function logOut(db: Db, token: string): Promise<void> {
  await repository.deleteSession(db, hashToken(token));
}

/** Returns the new password. This is the only moment when anybody can read it. */
export async function resetPassword(db: Db, name: string): Promise<string> {
  const password = createPassword();
  await db.transaction(async (tx) => {
    const userId = await repository.setPassword(tx, name, hashPassword(password));
    await repository.deleteSessionsOf(tx, userId); // logs out all devices with the old password
  });
  return password;
}
