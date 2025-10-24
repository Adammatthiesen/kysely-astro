import type { ColumnType } from 'kysely';

export type Generated<T> = T extends ColumnType<infer S, infer I, infer U>
  ? ColumnType<S, I | undefined, U>
  : ColumnType<T, T | undefined, T>;

export type Timestamp = ColumnType<Date, string, string>;

export interface UsersTable {
  id: Generated<number>;
  username: string;
  email: string;
  created_at: Generated<Timestamp>;
  updated_at: Generated<Timestamp>;
}

export interface PostsTable {
  id: Generated<number>;
  user_id: number;
  title: string;
  content: string;
  published: Generated<number>; // SQLite uses 0/1 for boolean
  created_at: Generated<Timestamp>;
  updated_at: Generated<Timestamp>;
}

export interface CommentsTable {
  id: Generated<number>;
  post_id: number;
  user_id: number;
  content: string;
  created_at: Generated<Timestamp>;
}

export interface DB {
  users: UsersTable;
  posts: PostsTable;
  comments: CommentsTable;
}
