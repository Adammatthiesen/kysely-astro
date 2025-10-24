#!/usr/bin/env tsx
import { db } from '../index';
import { createUser, createPost, createComment } from '../helpers';

async function seed() {
  console.log('🌱 Seeding database...\n');

  try {
    // Create users
    console.log('Creating users...');
    const alice = await createUser({
      username: 'alice',
      email: 'alice@example.com',
    });
    console.log(`✓ Created user: ${alice.username}`);

    const bob = await createUser({
      username: 'bob',
      email: 'bob@example.com',
    });
    console.log(`✓ Created user: ${bob.username}`);

    const charlie = await createUser({
      username: 'charlie',
      email: 'charlie@example.com',
    });
    console.log(`✓ Created user: ${charlie.username}\n`);

    // Create posts
    console.log('Creating posts...');
    const post1 = await createPost({
      user_id: alice.id,
      title: 'Getting Started with Kysely',
      content: `Kysely is a type-safe TypeScript SQL query builder. It provides excellent TypeScript support and works great with Astro!

In this post, we'll explore how to set up Kysely with SQLite and create a full-stack application with migrations, queries, and more.

The combination of Kysely's type safety with Astro's performance makes for an excellent developer experience.`,
      published: 1,
    });
    console.log(`✓ Created post: ${post1.title}`);

    const post2 = await createPost({
      user_id: bob.id,
      title: 'Building APIs with Astro',
      content: `Astro makes it incredibly easy to build API endpoints alongside your pages. You can use the same database connections and helpers across your entire application.

API routes in Astro support all HTTP methods (GET, POST, PATCH, DELETE) and return standard Response objects. This makes them compatible with any frontend framework or tool.

Check out the /api/posts endpoint to see how we're using Kysely to build RESTful APIs!`,
      published: 1,
    });
    console.log(`✓ Created post: ${post2.title}`);

    const post3 = await createPost({
      user_id: alice.id,
      title: 'Database Migrations Made Easy',
      content: `Managing database schema changes is crucial for any application. Kysely includes a powerful migration system that makes this process straightforward.

You can create migrations with npm run db:migrate:create, run them with npm run db:migrate:latest, and even roll them back with npm run db:migrate:down.

All migrations are written in TypeScript, giving you the same type safety as your queries!`,
      published: 1,
    });
    console.log(`✓ Created post: ${post3.title}`);

    const post4 = await createPost({
      user_id: charlie.id,
      title: 'Draft: Advanced Kysely Queries',
      content: `This is a draft post exploring advanced query techniques with Kysely including joins, aggregations, subqueries, and more.

Coming soon!`,
      published: 0,
    });
    console.log(`✓ Created post: ${post4.title}\n`);

    // Create comments
    console.log('Creating comments...');
    await createComment({
      post_id: post1.id,
      user_id: bob.id,
      content: 'Great introduction! Kysely has been a game-changer for my projects.',
    });
    console.log('✓ Created comment on post 1');

    await createComment({
      post_id: post1.id,
      user_id: charlie.id,
      content: 'Thanks for sharing! The type safety is incredible.',
    });
    console.log('✓ Created comment on post 1');

    await createComment({
      post_id: post2.id,
      user_id: alice.id,
      content: 'The API examples are really helpful. Love how clean the code is!',
    });
    console.log('✓ Created comment on post 2');

    await createComment({
      post_id: post2.id,
      user_id: charlie.id,
      content: 'I built a full REST API using this pattern. Works perfectly!',
    });
    console.log('✓ Created comment on post 2');

    await createComment({
      post_id: post3.id,
      user_id: bob.id,
      content: 'Migrations are so much easier with Kysely compared to raw SQL files.',
    });
    console.log('✓ Created comment on post 3');

    console.log('\n✅ Database seeded successfully!');
    console.log('\nRun "npm run dev" to start the development server.');
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await db.destroy();
  }
}

seed();
