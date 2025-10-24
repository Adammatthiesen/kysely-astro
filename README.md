# Kysely + Astro Demo

A full-stack demo application showcasing how to use [Kysely](https://kysely.dev/), a type-safe TypeScript SQL query builder, with [Astro](https://astro.build/).

This project demonstrates:
- ✅ Database setup with SQLite and Kysely
- ✅ Type-safe database schema with TypeScript
- ✅ Migration system for schema management
- ✅ Helper functions for common database operations
- ✅ Astro pages with server-side rendering
- ✅ RESTful API endpoints
- ✅ Sample data seeding
- ✅ CRUD operations (Create, Read, Update, Delete)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- npm or your preferred package manager

### Installation

1. **Install dependencies:**

```bash
npm install
```

2. **Run database migrations:**

```bash
npm run db:migrate:latest
```

This will create the database schema (users, posts, and comments tables).

3. **Seed the database with sample data:**

```bash
npm run db:seed
```

4. **Start the development server:**

```bash
npm run dev
```

Visit `http://localhost:4321` to see the application!

## 📁 Project Structure

```
├── src/
│   ├── db/
│   │   ├── index.ts              # Database connection & Kysely instance
│   │   ├── types.ts              # TypeScript database types
│   │   ├── helpers.ts            # Database helper functions
│   │   ├── migrator.ts           # Migration utilities
│   │   ├── migrations/           # Database migrations
│   │   │   ├── 20241024T000001_create_users_table.ts
│   │   │   ├── 20241024T000002_create_posts_table.ts
│   │   │   └── 20241024T000003_create_comments_table.ts
│   │   └── scripts/
│   │       ├── migrate.ts        # Migration runner script
│   │       ├── create-migration.ts  # Migration generator
│   │       └── seed.ts           # Database seeding script
│   └── pages/
│       ├── index.astro           # Home page (list of posts)
│       ├── users.astro           # Users list page
│       ├── posts/
│       │   └── [id].astro        # Individual post page
│       └── api/
│           ├── posts/
│           │   ├── index.ts      # GET /api/posts, POST /api/posts
│           │   └── [id].ts       # GET/PATCH/DELETE /api/posts/:id
│           └── users/
│               └── index.ts      # GET /api/users, POST /api/users
├── database.db                   # SQLite database (created after migrations)
├── package.json
├── astro.config.mjs
└── tsconfig.json
```

## 🗄️ Database Schema

### Users Table
```typescript
{
  id: number (auto-increment)
  username: string (unique)
  email: string (unique)
  created_at: Date
  updated_at: Date
}
```

### Posts Table
```typescript
{
  id: number (auto-increment)
  user_id: number (foreign key -> users.id)
  title: string
  content: string
  published: boolean (0 or 1)
  created_at: Date
  updated_at: Date
}
```

### Comments Table
```typescript
{
  id: number (auto-increment)
  post_id: number (foreign key -> posts.id)
  user_id: number (foreign key -> users.id)
  content: string
  created_at: Date
}
```

## 🔧 Available Scripts

### Database Management

```bash
# Run all pending migrations
npm run db:migrate:latest

# Revert the last migration
npm run db:migrate:down

# Check migration status
npm run db:migrate status

# Create a new migration
npm run db:migrate:create <migration-name>

# Seed the database with sample data
npm run db:seed
```

### Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📝 Creating Migrations

Create a new migration file:

```bash
npm run db:migrate:create add_user_bio
```

This creates a timestamped migration file in `src/db/migrations/`. Edit the file to add your schema changes:

```typescript
import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable('users')
    .addColumn('bio', 'text')
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable('users')
    .dropColumn('bio')
    .execute();
}
```

Then run the migration:

```bash
npm run db:migrate:latest
```

## 🔍 Using Database Helpers

The project includes pre-built helper functions in `src/db/helpers.ts`:

### User Operations

```typescript
import { getAllUsers, getUserById, createUser, updateUser, deleteUser } from './db/helpers';

// Get all users
const users = await getAllUsers();

// Get a specific user
const user = await getUserById(1);

// Create a new user
const newUser = await createUser({
  username: 'john',
  email: 'john@example.com'
});

// Update a user
await updateUser(1, { email: 'newemail@example.com' });

// Delete a user
await deleteUser(1);
```

### Post Operations

```typescript
import { getAllPosts, getPostById, createPost, updatePost } from './db/helpers';

// Get all published posts
const posts = await getAllPosts({ published: true });

// Get posts with comment count
const postsWithCounts = await getPostsWithCommentCount();

// Create a post
const post = await createPost({
  user_id: 1,
  title: 'My Post',
  content: 'Post content here',
  published: 1
});

// Update a post
await updatePost(1, { title: 'Updated Title' });
```

### Comment Operations

```typescript
import { getCommentsByPostId, createComment } from './db/helpers';

// Get all comments for a post
const comments = await getCommentsByPostId(1);

// Create a comment
await createComment({
  post_id: 1,
  user_id: 2,
  content: 'Great post!'
});
```

## 🌐 API Endpoints

### Posts

- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create a new post
- `GET /api/posts/:id` - Get a specific post
- `PATCH /api/posts/:id` - Update a post
- `DELETE /api/posts/:id` - Delete a post

**Example: Create a post**

```bash
curl -X POST http://localhost:4321/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "title": "New Post",
    "content": "This is the content",
    "published": 1
  }'
```

### Users

- `GET /api/users` - Get all users
- `POST /api/users` - Create a new user

**Example: Create a user**

```bash
curl -X POST http://localhost:4321/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "jane",
    "email": "jane@example.com"
  }'
```

## 🎨 Advanced Kysely Queries

### Joins

```typescript
// Get post with author information
const postWithAuthor = await db
  .selectFrom('posts')
  .innerJoin('users', 'users.id', 'posts.user_id')
  .select([
    'posts.id',
    'posts.title',
    'posts.content',
    'users.username as author_name'
  ])
  .where('posts.id', '=', 1)
  .executeTakeFirst();
```

### Aggregations

```typescript
// Count comments per post
const postStats = await db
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

### Filtering

```typescript
// Search posts
const results = await db
  .selectFrom('posts')
  .selectAll()
  .where((eb) => eb.or([
    eb('title', 'like', '%keyword%'),
    eb('content', 'like', '%keyword%')
  ]))
  .execute();
```

### Transactions

```typescript
await db.transaction().execute(async (trx) => {
  const user = await trx
    .insertInto('users')
    .values({ username: 'alice', email: 'alice@example.com' })
    .returningAll()
    .executeTakeFirstOrThrow();
  
  await trx
    .insertInto('posts')
    .values({
      user_id: user.id,
      title: 'First Post',
      content: 'Content here'
    })
    .execute();
});
```

## 🔐 Type Safety

Kysely provides excellent TypeScript support. All queries are type-checked at compile time:

```typescript
// ✅ This works - 'username' exists on users table
const user = await db
  .selectFrom('users')
  .select('username')
  .executeTakeFirst();

// ❌ TypeScript error - 'nonexistent' doesn't exist
const error = await db
  .selectFrom('users')
  .select('nonexistent')  // Type error!
  .executeTakeFirst();
```

## 📚 Learn More

- [Kysely Documentation](https://kysely.dev/)
- [Kysely LLM Reference](https://kysely.dev/llms-full.txt) - Comprehensive guide for AI assistants
- [Astro Documentation](https://docs.astro.build/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)

## 🤝 Contributing

This is a demo project, but feel free to use it as a starting point for your own projects!

## 📄 License

MIT
