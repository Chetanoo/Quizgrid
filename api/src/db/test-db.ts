import { PGlite, type Transaction } from '@electric-sql/pglite';
import type { QueryResultRow } from 'pg';
import type { Db, Queryable } from './db.ts';
import { migrate } from './migrate.ts';

/** A real Postgres with our tables, in memory. Starting one is slow, so use one per test file. */
export async function createTestDb(): Promise<Db> {
  const pglite = new PGlite();

  const queryable = (client: PGlite | Transaction): Queryable => ({
    async query<Row extends QueryResultRow>(sql: string, params?: unknown[]) {
      const result = await client.query<Row>(sql, params);
      return result.rows;
    },
    async run(script) {
      await client.exec(script);
    },
  });

  const db: Db = {
    ...queryable(pglite),
    transaction: (callback) => pglite.transaction((tx) => callback(queryable(tx))),
    close: () => pglite.close(),
  };

  await migrate(db);
  return db;
}

/** Empties all tables, so every test starts from zero. */
export async function clear(db: Db): Promise<void> {
  await db.run('truncate users, topics restart identity cascade');
}
