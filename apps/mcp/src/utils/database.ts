import pg from 'pg';

import { config } from './config.js';

const database = new pg.Pool({ connectionString: config.databaseUrl });

export default database;
