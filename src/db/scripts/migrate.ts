#!/usr/bin/env tsx
import { db } from '../index';
import { migrateToLatest, migrateDown, getMigrationStatus } from '../migrator';

const command = process.argv[2];

async function main() {
  try {
    switch (command) {
      case 'latest':
        console.log('Running migrations...');
        await migrateToLatest(db);
        break;
      
      case 'down':
        console.log('Reverting last migration...');
        await migrateDown(db);
        break;
      
      case 'status':
        await getMigrationStatus(db);
        break;
      
      default:
        console.log('Usage:');
        console.log('  npm run db:migrate:latest  - Run all pending migrations');
        console.log('  npm run db:migrate:down    - Revert the last migration');
        console.log('  npm run db:migrate status  - Check migration status');
        process.exit(1);
    }

    await db.destroy();
  } catch (error) {
    console.error('Migration failed:', error);
    await db.destroy();
    process.exit(1);
  }
}

main();
