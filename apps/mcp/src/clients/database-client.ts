import pg from 'pg';

import { config } from '../utils/config.js';

export type TDatabaseExecutor = pg.Pool | pg.PoolClient;

const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: config.databasePoolSize,
});

function withoutNulls<TRow extends pg.QueryResultRow>(row: TRow): TRow {
  return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null)) as TRow;
}

export class DatabaseClient {
  static async query<TRow extends pg.QueryResultRow>(
    text: string,
    values: unknown[] = [],
    executor: TDatabaseExecutor = pool
  ): Promise<TRow[]> {
    const { rows } = await executor.query<TRow>(text, values);

    return rows.map((row) => withoutNulls(row));
  }

  static async withTransaction<TResult>(
    run: (transaction: TDatabaseExecutor) => Promise<TResult>
  ): Promise<TResult> {
    const connection = await pool.connect();

    try {
      await connection.query('BEGIN');
      const result = await run(connection);
      await connection.query('COMMIT');

      return result;
    } catch (error) {
      await connection.query('ROLLBACK');
      throw error;
    } finally {
      connection.release();
    }
  }

  static async close(): Promise<void> {
    await pool.end();
  }
}
