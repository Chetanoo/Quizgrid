import { Pool, type QueryResultRow } from 'pg';

/** Something that can run SQL: the database itself, or one transaction. */
export interface Queryable {
  query<Row extends QueryResultRow>(sql: string, params?: unknown[]): Promise<Row[]>;
  /** Runs a script with several statements. Takes no parameters. */
  run(script: string): Promise<void>;
}

export interface Db extends Queryable {
  /** Saves everything the callback does, or nothing if it throws. */
  transaction<T>(callback: (tx: Queryable) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

export function connect(connectionString: string): Db {
  const pool = new Pool({ connectionString });

  // A connection can break while nobody uses it, for example when Neon goes to sleep.
  // Without this handler, Node would stop the whole app.
  pool.on('error', (error) => {
    console.error('Lost an idle database connection:', error.message);
  });

  const queryable = (client: Pick<Pool, 'query'>): Queryable => ({
    async query<Row extends QueryResultRow>(sql: string, params?: unknown[]) {
      const result = await client.query<Row>(sql, params);
      return result.rows;
    },
    async run(script) {
      await client.query(script);
    },
  });

  return {
    ...queryable(pool),
    async transaction(callback) {
      // All queries of a transaction must use the same connection.
      const client = await pool.connect();
      try {
        await client.query('begin');
        const result = await callback(queryable(client));
        await client.query('commit');
        client.release();
        return result;
      } catch (error) {
        // If even the rollback fails, the connection is broken: close it instead of reusing it.
        await client.query('rollback').then(
          () => client.release(),
          () => client.release(true),
        );
        throw error;
      }
    },
    async close() {
      await pool.end();
    },
  };
}
