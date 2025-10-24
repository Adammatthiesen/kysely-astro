import type { APIRoute } from 'astro';
import { getAllPosts, createPost } from '../../../db/helpers';

export const GET: APIRoute = async () => {
  try {
    const posts = await getAllPosts();
    
    return new Response(JSON.stringify(posts), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to fetch posts' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.json();
    const { user_id, title, content, published = 0 } = data;
    
    if (!user_id || !title || !content) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: user_id, title, content' }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
    
    const post = await createPost({
      user_id,
      title,
      content,
      published,
    });
    
    return new Response(JSON.stringify(post), {
      status: 201,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to create post' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
};
