import { Kysely, Migrator, FileMigrationProvider } from 'kysely';
import { promises as fs } from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createMigrator(db: Kysely<any>): Promise<Migrator> {
  return new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      path,
      migrationFolder: path.join(__dirname, './migrations'),
    }),
  });
}

export async function migrateToLatest(db: Kysely<any>) {
  const migrator = await createMigrator(db);
  const { error, results } = await migrator.migrateToLatest();

  results?.forEach((it) => {
    if (it.status === 'Success') {
      console.log(`✓ Migration "${it.migrationName}" was executed successfully`);
    } else if (it.status === 'Error') {
      console.error(`✗ Failed to execute migration "${it.migrationName}"`);
    }
  });

  if (error) {
    console.error('Failed to migrate');
    console.error(error);
    process.exit(1);
  }

  console.log('Migrations complete!');
}

export async function migrateDown(db: Kysely<any>) {
  const migrator = await createMigrator(db);
  const { error, results } = await migrator.migrateDown();

  results?.forEach((it) => {
    if (it.status === 'Success') {
      console.log(`✓ Migration "${it.migrationName}" was reverted successfully`);
    } else if (it.status === 'Error') {
      console.error(`✗ Failed to revert migration "${it.migrationName}"`);
    }
  });

  if (error) {
    console.error('Failed to revert migration');
    console.error(error);
    process.exit(1);
  }

  console.log('Migration reverted!');
}

export async function getMigrationStatus(db: Kysely<any>) {
  const migrator = await createMigrator(db);
  const migrations = await migrator.getMigrations();

  console.log('\nMigration Status:');
  console.log('================\n');

  for (const migration of migrations) {
    const status = migration.executedAt
      ? `✓ Executed at ${migration.executedAt.toISOString()}`
      : '✗ Not executed';
    console.log(`${migration.name}: ${status}`);
  }

  console.log('');
}
