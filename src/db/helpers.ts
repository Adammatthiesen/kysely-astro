import type { Insertable, Updateable } from 'kysely';
import { db } from './index';
import type { UsersTable, PostsTable, CommentsTable } from './types';

// User helpers
export async function getAllUsers() {
  return await db.selectFrom('users').selectAll().execute();
}

export async function getUserById(id: number) {
  return await db
    .selectFrom('users')
    .selectAll()
    .where('id', '=', id)
    .executeTakeFirst();
}

export async function getUserByUsername(username: string) {
  return await db
    .selectFrom('users')
    .selectAll()
    .where('username', '=', username)
    .executeTakeFirst();
}

export async function createUser(user: Omit<UsersTable, 'id' | 'created_at' | 'updated_at'>) {
  return await db
    .insertInto('users')
    .values(user)
    .returningAll()
    .executeTakeFirstOrThrow();
}

export async function updateUser(id: number, user: Partial<Omit<UsersTable, 'id' | 'created_at' | 'updated_at'>>) {
  return await db
    .updateTable('users')
    .set(user)
    .where('id', '=', id)
    .returningAll()
    .executeTakeFirst();
}

export async function deleteUser(id: number) {
  return await db
    .deleteFrom('users')
    .where('id', '=', id)
    .returningAll()
    .executeTakeFirst();
}

// Post helpers
export async function getAllPosts(options?: { published?: boolean; limit?: number }) {
  let query = db.selectFrom('posts').selectAll();

  if (options?.published !== undefined) {
    query = query.where('published', '=', options.published ? 1 : 0);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  return await query.orderBy('created_at', 'desc').execute();
}

export async function getPostById(id: number) {
  return await db
    .selectFrom('posts')
    .selectAll()
    .where('id', '=', id)
    .executeTakeFirst();
}

export async function getPostsByUserId(userId: number) {
  return await db
    .selectFrom('posts')
    .selectAll()
    .where('user_id', '=', userId)
    .orderBy('created_at', 'desc')
    .execute();
}

export async function getPostWithAuthor(id: number) {
  return await db
    .selectFrom('posts')
    .innerJoin('users', 'users.id', 'posts.user_id')
    .select([
      'posts.id',
      'posts.title',
      'posts.content',
      'posts.published',
      'posts.created_at',
      'posts.updated_at',
      'users.id as author_id',
      'users.username as author_username',
      'users.email as author_email',
    ])
    .where('posts.id', '=', id)
    .executeTakeFirst();
}

export async function createPost(post: Insertable<PostsTable>) {
  return await db
    .insertInto('posts')
    .values(post)
    .returningAll()
    .executeTakeFirstOrThrow();
}

export async function updatePost(id: number, post: Updateable<PostsTable>) {
  return await db
    .updateTable('posts')
    .set(post)
    .where('id', '=', id)
    .returningAll()
    .executeTakeFirst();
}

export async function deletePost(id: number) {
  return await db
    .deleteFrom('posts')
    .where('id', '=', id)
    .returningAll()
    .executeTakeFirst();
}

// Comment helpers
export async function getCommentsByPostId(postId: number) {
  return await db
    .selectFrom('comments')
    .innerJoin('users', 'users.id', 'comments.user_id')
    .select([
      'comments.id',
      'comments.content',
      'comments.created_at',
      'users.id as author_id',
      'users.username as author_username',
    ])
    .where('comments.post_id', '=', postId)
    .orderBy('comments.created_at', 'asc')
    .execute();
}

export async function createComment(comment: Omit<CommentsTable, 'id' | 'created_at'>) {
  return await db
    .insertInto('comments')
    .values(comment)
    .returningAll()
    .executeTakeFirstOrThrow();
}

export async function deleteComment(id: number) {
  return await db
    .deleteFrom('comments')
    .where('id', '=', id)
    .returningAll()
    .executeTakeFirst();
}

// Advanced queries
export async function getPostsWithCommentCount() {
  return await db
    .selectFrom('posts')
    .innerJoin('users', 'users.id', 'posts.user_id')
    .leftJoin('comments', 'comments.post_id', 'posts.id')
    .select([
      'posts.id',
      'posts.title',
      'posts.published',
      'posts.created_at',
      'users.username as author_username',
      (eb) => eb.fn.count('comments.id').as('comment_count'),
    ])
    .groupBy(['posts.id', 'posts.title', 'posts.published', 'posts.created_at', 'users.username'])
    .orderBy('posts.created_at', 'desc')
    .execute();
}

export async function searchPosts(searchTerm: string) {
  return await db
    .selectFrom('posts')
    .innerJoin('users', 'users.id', 'posts.user_id')
    .select([
      'posts.id',
      'posts.title',
      'posts.content',
      'posts.published',
      'posts.created_at',
      'users.username as author_username',
    ])
    .where((eb) =>
      eb.or([
        eb('posts.title', 'like', `%${searchTerm}%`),
        eb('posts.content', 'like', `%${searchTerm}%`),
      ])
    )
    .orderBy('posts.created_at', 'desc')
    .execute();
}
