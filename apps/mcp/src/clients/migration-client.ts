import path from 'node:path';
import { runner } from 'node-pg-migrate';

import { config } from '../utils/config.js';
import { Logging } from '../utils/logging.js';

const MIGRATIONS_DIRECTORY = path.resolve(import.meta.dirname, '../../migrations');
const MIGRATIONS_TABLE = 'schema_migration';

export class MigrationClient {
  static async run(): Promise<void> {
    const migrations = await runner({
      databaseUrl: config.databaseUrl,
      dir: MIGRATIONS_DIRECTORY,
      migrationsTable: MIGRATIONS_TABLE,
      direction: 'up',
      log: () => undefined,
    });

    Logging.info(`Database is up to date, ${migrations.length} migration(s) applied`);
  }
}
