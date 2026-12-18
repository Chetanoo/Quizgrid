import { readdir, readFile } from 'node:fs/promises';
import type { Db } from './db.ts';

const folder = new URL('../../migrations/', import.meta.url);

/**
 * Runs the SQL files in api/migrations that this database has not seen yet, in order of name.
 * Never edit a file after it has been merged: add a new one instead.
 */
export async function migrate(db: Db): Promise<string[]> {
  await db.run(`
    create table if not exists migrations (
      name       text primary key,
      applied_at timestamptz not null default now()
    )
  `);

  const rows = await db.query<{ name: string }>('select name from migrations');
  const applied = new Set(rows.map((row) => row.name));

  const files = (await readdir(folder)).filter((name) => name.endsWith('.sql')).sort();
  const pending = files.filter((name) => !applied.has(name));

  for (const name of pending) {
    const script = await readFile(new URL(name, folder), 'utf8');
    await db.transaction(async (tx) => {
      await tx.run(script);
      await tx.query('insert into migrations (name) values ($1)', [name]);
    });
  }

  return pending;
}
