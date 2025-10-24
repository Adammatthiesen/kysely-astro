import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('posts')
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('user_id', 'integer', (col) =>
      col.references('users.id').onDelete('cascade').notNull()
    )
    .addColumn('title', 'text', (col) => col.notNull())
    .addColumn('content', 'text', (col) => col.notNull())
    .addColumn('published', 'integer', (col) => col.defaultTo(0).notNull())
    .addColumn('created_at', 'text', (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull()
    )
    .addColumn('updated_at', 'text', (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull()
    )
    .execute();

  // Create index on user_id for faster queries
  await db.schema
    .createIndex('posts_user_id_index')
    .on('posts')
    .column('user_id')
    .execute();

  // Create trigger to update the updated_at column
  await sql`
    CREATE TRIGGER update_posts_updated_at
    AFTER UPDATE ON posts
    FOR EACH ROW
    BEGIN
      UPDATE posts SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END
  `.execute(db);
}

export async function down(db: Kysely<any>): Promise<void> {
  await sql`DROP TRIGGER IF EXISTS update_posts_updated_at`.execute(db);
  await db.schema.dropIndex('posts_user_id_index').execute();
  await db.schema.dropTable('posts').execute();
}
