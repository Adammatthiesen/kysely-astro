# Quick Reference Guide

## 🚀 Quick Commands

```bash
# Setup (first time only)
npm install
npm run db:migrate:latest
npm run db:seed

# Or use the setup script
./setup.sh

# Development
npm run dev                    # Start dev server
npm run build                  # Build for production
npm run preview                # Preview production build

# Database
npm run db:migrate:latest      # Run migrations
npm run db:migrate:down        # Revert last migration
npm run db:migrate status      # Check migration status
npm run db:migrate:create NAME # Create new migration
npm run db:seed                # Seed database
```

## 📁 Key Files

| File                 | Purpose                    |
| -------------------- | -------------------------- |
| `src/db/index.ts`    | Kysely database instance   |
| `src/db/types.ts`    | Database TypeScript types  |
| `src/db/helpers.ts`  | Query helper functions     |
| `src/db/migrations/` | Database schema migrations |
| `src/pages/`         | Astro pages (routes)       |
| `src/pages/api/`     | API endpoints              |
| `database.db`        | SQLite database file       |

## 🗄️ Database Schema

```
users
├── id (PK, auto-increment)
├── username (unique)
├── email (unique)
├── created_at
└── updated_at

posts
├── id (PK, auto-increment)
├── user_id (FK → users.id)
├── title
├── content
├── published (0 or 1)
├── created_at
└── updated_at

comments
├── id (PK, auto-increment)
├── post_id (FK → posts.id)
├── user_id (FK → users.id)
├── content
└── created_at
```

## 🔌 API Endpoints

### Posts
- `GET /api/posts` - List all posts
- `POST /api/posts` - Create post (requires: user_id, title, content)
- `GET /api/posts/:id` - Get single post
- `PATCH /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

### Users
- `GET /api/users` - List all users
- `POST /api/users` - Create user (requires: username, email)

## 💡 Common Patterns

### Query a Table

```typescript
import { db } from './db';

const users = await db.selectFrom('users').selectAll().execute();
```

### Insert Data

```typescript
const newUser = await db
  .insertInto('users')
  .values({ username: 'alice', email: 'alice@example.com' })
  .returningAll()
  .executeTakeFirstOrThrow();
```

### Update Data

```typescript
await db
  .updateTable('users')
  .set({ email: 'newemail@example.com' })
  .where('id', '=', 1)
  .execute();
```

### Delete Data

```typescript
await db
  .deleteFrom('users')
  .where('id', '=', 1)
  .execute();
```

### Join Tables

```typescript
const result = await db
  .selectFrom('posts')
  .innerJoin('users', 'users.id', 'posts.user_id')
  .select(['posts.title', 'users.username'])
  .execute();
```

### Use Helpers

```typescript
import { getAllUsers, createPost, getCommentsByPostId } from './db/helpers';

const users = await getAllUsers();
const post = await createPost({ user_id: 1, title: 'Hi', content: 'Hello' });
const comments = await getCommentsByPostId(1);
```

## 🎯 Example Queries

### Get all published posts with author

```typescript
const posts = await db
  .selectFrom('posts')
  .innerJoin('users', 'users.id', 'posts.user_id')
  .select([
    'posts.id',
    'posts.title',
    'posts.content',
    'users.username as author'
  ])
  .where('posts.published', '=', 1)
  .orderBy('posts.created_at', 'desc')
  .execute();
```

### Count comments per post

```typescript
const stats = await db
  .selectFrom('posts')
  .leftJoin('comments', 'comments.post_id', 'posts.id')
  .select([
    'posts.id',
    'posts.title',
    (eb) => eb.fn.count('comments.id').as('comment_count')
  ])
  .groupBy(['posts.id', 'posts.title'])
  .execute();
```

### Search posts by keyword

```typescript
const results = await db
  .selectFrom('posts')
  .selectAll()
  .where((eb) => eb.or([
    eb('title', 'like', '%keyword%'),
    eb('content', 'like', '%keyword%')
  ]))
  .execute();
```

## 🔧 Troubleshooting

| Issue               | Solution                                                  |
| ------------------- | --------------------------------------------------------- |
| Database locked     | Close all connections with `await db.destroy()`           |
| Migration failed    | Run `npm run db:migrate:down` then fix and retry          |
| TypeScript errors   | Run `npm install` to ensure all types are installed       |
| Changes not showing | Clear cache: `rm -rf .astro dist` then restart dev server |

## 📚 Resources

- [Kysely Docs](https://kysely.dev/)
- [Kysely LLM Guide](https://kysely.dev/llms-full.txt)
- [Astro Docs](https://docs.astro.build/)
- [README.md](./README.md) - Full documentation
- [DEVELOPMENT.md](./DEVELOPMENT.md) - Development guide
