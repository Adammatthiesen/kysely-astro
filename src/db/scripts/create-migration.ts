#!/usr/bin/env tsx
import { promises as fs } from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createMigration() {
  const migrationName = process.argv[2];

  if (!migrationName) {
    console.error('Please provide a migration name');
    console.error('Usage: npm run db:migrate:create <migration-name>');
    process.exit(1);
  }

  const timestamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0];
  const filename = `${timestamp}_${migrationName}.ts`;
  const migrationsDir = path.join(__dirname, '../migrations');
  const filepath = path.join(migrationsDir, filename);

  const template = `import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // Migration code here
}

export async function down(db: Kysely<any>): Promise<void> {
  // Rollback code here
}
`;

  try {
    await fs.mkdir(migrationsDir, { recursive: true });
    await fs.writeFile(filepath, template);
    console.log(`✓ Created migration: ${filename}`);
  } catch (error) {
    console.error('Failed to create migration:', error);
    process.exit(1);
  }
}

createMigration();
