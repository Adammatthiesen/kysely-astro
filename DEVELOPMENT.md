# Development Guide

## Getting Started

Follow these steps to get the project running:

### 1. Install Dependencies

```bash
npm install
```

This will install:
- **Astro** - The web framework
- **Kysely** - Type-safe SQL query builder
- **better-sqlite3** - SQLite3 database driver
- **tsx** - TypeScript execution for scripts
- **TypeScript** - Type checking

### 2. Initialize the Database

Run the migrations to create the database schema:

```bash
npm run db:migrate:latest
```

This creates:
- `users` table with auto-updating timestamps
- `posts` table with foreign key to users
- `comments` table with foreign keys to posts and users
- Indexes for better query performance
- Triggers for automatic `updated_at` timestamps

### 3. Add Sample Data

Populate the database with sample data:

```bash
npm run db:seed
```

This creates:
- 3 sample users (alice, bob, charlie)
- 4 sample posts (3 published, 1 draft)
- 5 sample comments

### 4. Start Development

```bash
npm run dev
```

The site will be available at `http://localhost:4321`

## Project Features

### 🗄️ Database Layer

**Location**: `src/db/`

- **index.ts** - Kysely database instance
- **types.ts** - TypeScript types for all tables
- **helpers.ts** - Pre-built query functions
- **migrator.ts** - Migration utilities
- **migrations/** - Schema change history

### 🌐 Pages

**Location**: `src/pages/`

- **index.astro** - Home page with post list
- **users.astro** - User directory
- **posts/[id].astro** - Individual post with comments

All pages use server-side rendering for dynamic data.

### 🔌 API Routes

**Location**: `src/pages/api/`

RESTful endpoints for:
- Posts (CRUD operations)
- Users (Create, Read)

### 📝 Scripts

**Location**: `src/db/scripts/`

- **migrate.ts** - Run/revert migrations
- **create-migration.ts** - Generate new migration files
- **seed.ts** - Populate database with sample data

## Common Tasks

### Creating a New Migration

```bash
npm run db:migrate:create add_categories
```

This creates a new file: `src/db/migrations/YYYYMMDDTHHMMSS_add_categories.ts`

Edit the file to add your schema changes:

```typescript
import { Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable('categories')
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('name', 'text', (col) => col.notNull().unique())
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('categories').execute();
}
```

### Running Migrations

```bash
# Run all pending migrations
npm run db:migrate:latest

# Check migration status
npm run db:migrate status

# Revert the last migration
npm run db:migrate:down
```

### Adding a New Database Helper

Edit `src/db/helpers.ts`:

```typescript
export async function getPublishedPostsByUser(userId: number) {
  return await db
    .selectFrom('posts')
    .selectAll()
    .where('user_id', '=', userId)
    .where('published', '=', 1)
    .orderBy('created_at', 'desc')
    .execute();
}
```

### Creating a New API Endpoint

Create a new file in `src/pages/api/`:

```typescript
// src/pages/api/search.ts
import type { APIRoute } from 'astro';
import { searchPosts } from '../../db/helpers';

export const GET: APIRoute = async ({ url }) => {
  const query = url.searchParams.get('q');
  
  if (!query) {
    return new Response(
      JSON.stringify({ error: 'Missing query parameter' }),
      { status: 400 }
    );
  }
  
  const results = await searchPosts(query);
  
  return new Response(JSON.stringify(results), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
```

### Adding a New Page

Create a new Astro file in `src/pages/`:

```astro
---
// src/pages/about.astro
import { getAllUsers } from '../db/helpers';

const totalUsers = (await getAllUsers()).length;
---

<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>About</title>
  </head>
  <body>
    <h1>About This Project</h1>
    <p>We have {totalUsers} registered users!</p>
  </body>
</html>
```

## Database Best Practices

### 1. Use Transactions for Related Operations

```typescript
import { db } from './db';

await db.transaction().execute(async (trx) => {
  const user = await trx
    .insertInto('users')
    .values({ username: 'jane', email: 'jane@example.com' })
    .returningAll()
    .executeTakeFirstOrThrow();
  
  await trx
    .insertInto('posts')
    .values({
      user_id: user.id,
      title: 'Welcome!',
      content: 'My first post'
    })
    .execute();
});
```

### 2. Leverage Type Safety

```typescript
// TypeScript will catch errors at compile time
const post = await db
  .selectFrom('posts')
  .select(['id', 'title', 'invalid_column']) // Error: invalid_column doesn't exist
  .executeTakeFirst();
```

### 3. Use Indexes for Frequently Queried Columns

In your migrations:

```typescript
await db.schema
  .createIndex('posts_title_index')
  .on('posts')
  .column('title')
  .execute();
```

### 4. Always Include Down Migrations

Make your migrations reversible:

```typescript
export async function down(db: Kysely<any>): Promise<void> {
  // Undo what the `up` function did
  await db.schema.dropTable('new_table').execute();
}
```

## Testing API Endpoints

### Using cURL

```bash
# Get all posts
curl http://localhost:4321/api/posts

# Get a specific post
curl http://localhost:4321/api/posts/1

# Create a new user
curl -X POST http://localhost:4321/api/users \
  -H "Content-Type: application/json" \
  -d '{"username": "test", "email": "test@example.com"}'

# Create a new post
curl -X POST http://localhost:4321/api/posts \
  -H "Content-Type: application/json" \
  -d '{"user_id": 1, "title": "Test Post", "content": "Content", "published": 1}'

# Update a post
curl -X PATCH http://localhost:4321/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Title"}'

# Delete a post
curl -X DELETE http://localhost:4321/api/posts/1
```

## Troubleshooting

### Database is Locked

If you get a "database is locked" error, make sure to close all connections:

```typescript
await db.destroy();
```

### Migration Failed

To recover from a failed migration:

1. Check `database.db` to see the current state
2. Fix the migration file
3. Run `npm run db:migrate:down` to revert if needed
4. Run `npm run db:migrate:latest` again

### TypeScript Errors

Make sure all dependencies are installed:

```bash
rm -rf node_modules package-lock.json
npm install
```

### Can't See Changes

Clear the Astro cache:

```bash
rm -rf .astro dist
npm run dev
```

## Resources

- [Kysely Documentation](https://kysely.dev/)
- [Kysely GitHub](https://github.com/kysely-org/kysely)
- [Astro Documentation](https://docs.astro.build/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
