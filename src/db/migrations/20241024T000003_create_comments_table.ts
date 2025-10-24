import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('comments')
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('post_id', 'integer', (col) =>
      col.references('posts.id').onDelete('cascade').notNull()
    )
    .addColumn('user_id', 'integer', (col) =>
      col.references('users.id').onDelete('cascade').notNull()
    )
    .addColumn('content', 'text', (col) => col.notNull())
    .addColumn('created_at', 'text', (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull()
    )
    .execute();

  // Create indexes for faster queries
  await db.schema
    .createIndex('comments_post_id_index')
    .on('comments')
    .column('post_id')
    .execute();

  await db.schema
    .createIndex('comments_user_id_index')
    .on('comments')
    .column('user_id')
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropIndex('comments_user_id_index').execute();
  await db.schema.dropIndex('comments_post_id_index').execute();
  await db.schema.dropTable('comments').execute();
}
