import type { Queryable } from '../db/db.ts';

// The database decides what "now" is, so only one clock matters.
const SESSION_LENGTH = "interval '30 days'";

export async function findUserByPassword(db: Queryable, passwordHash: string) {
  const [user] = await db.query<{ id: number }>('select id from users where password_hash = $1', [
    passwordHash,
  ]);
  return user ?? null;
}

export async function findUserName(db: Queryable, userId: number) {
  const [user] = await db.query<{ name: string }>('select name from users where id = $1', [userId]);
  return user?.name ?? null;
}

/** Creates the user, or gives an existing one a new password. */
export async function setPassword(db: Queryable, name: string, passwordHash: string) {
  const [user] = await db.query<{ id: number }>(
    `insert into users (name, password_hash) values ($1, $2)
     on conflict (name) do update set password_hash = excluded.password_hash
     returning id`,
    [name, passwordHash],
  );
  if (!user) throw new Error('The insert returned no id');
  return user.id;
}

export async function insertSession(db: Queryable, tokenHash: string, userId: number) {
  await db.query(
    `insert into sessions (token_hash, user_id, expires_at)
     values ($1, $2, now() + ${SESSION_LENGTH})`,
    [tokenHash, userId],
  );
}

export async function findSession(db: Queryable, tokenHash: string) {
  const [session] = await db.query<{ user_id: number; is_older_than_a_day: boolean }>(
    `select user_id,
            expires_at < now() + ${SESSION_LENGTH} - interval '1 day' as is_older_than_a_day
     from sessions
     where token_hash = $1 and expires_at > now()`,
    [tokenHash],
  );
  return session ?? null;
}

export async function extendSession(db: Queryable, tokenHash: string) {
  await db.query(
    `update sessions set expires_at = now() + ${SESSION_LENGTH} where token_hash = $1`,
    [tokenHash],
  );
}

export async function deleteSession(db: Queryable, tokenHash: string) {
  await db.query('delete from sessions where token_hash = $1', [tokenHash]);
}

export async function deleteSessionsOf(db: Queryable, userId: number) {
  await db.query('delete from sessions where user_id = $1', [userId]);
}

export async function deleteExpiredSessions(db: Queryable) {
  await db.query('delete from sessions where expires_at <= now()');
}
