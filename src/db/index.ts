import { Kysely, SqliteDialect } from 'kysely';
import Database from 'better-sqlite3';
import type { DB } from './types';

const dialect = new SqliteDialect({
  database: new Database('database.db'),
});

export const db = new Kysely<DB>({
  dialect,
});

export type { DB } from './types';
