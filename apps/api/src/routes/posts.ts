import { FastifyInstance } from 'fastify';

export async function postRoutes(fastify: FastifyInstance) {
  // Get posts for an Instagram account
  fastify.get('/', {
    schema: {
      description: 'Get posts for an Instagram account with pagination',
      tags: ['Posts'],
      querystring: {
        type: 'object',
        properties: {
          accountId: { type: 'string' },
          limit: { type: 'number', default: 25 },
          after: { type: 'string' },
        },
        required: ['accountId'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            posts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  caption: { type: 'string' },
                  mediaType: { type: 'string' },
                  mediaUrl: { type: 'string' },
                  thumbnailUrl: { type: 'string' },
                  permalink: { type: 'string' },
                  timestamp: { type: 'string' },
                  likeCount: { type: 'number' },
                  commentsCount: { type: 'number' },
                },
              },
            },
            paging: {
              type: 'object',
              properties: {
                cursors: {
                  type: 'object',
                  properties: {
                    before: { type: 'string' },
                    after: { type: 'string' },
                  },
                },
                next: { type: 'string' },
              },
            },
          },
        },
      },
    },
  }, async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const { accountId, limit, after } = request.query as {
      accountId: string;
      limit?: number;
      after?: string;
    };
    const accessToken = authHeader.slice(7);

    try {
      const params = new URLSearchParams({
        fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count',
        limit: String(limit || 25),
        access_token: accessToken,
      });

      if (after) {
        params.set('after', after);
      }

      const response = await fetch(
        `https://graph.facebook.com/v18.0/${accountId}/media?${params}`
      );

      if (!response.ok) {
        const error = await response.json();
        return reply.status(response.status).send({ error: error.error?.message || 'Failed to fetch posts' });
      }

      const data = await response.json() as {
        data: Array<{
          id: string;
          caption?: string;
          media_type: string;
          media_url?: string;
          thumbnail_url?: string;
          permalink: string;
          timestamp: string;
          like_count?: number;
          comments_count?: number;
        }>;
        paging?: {
          cursors: { before: string; after: string };
          next?: string;
        };
      };

      return {
        posts: data.data.map((post) => ({
          id: post.id,
          caption: post.caption || '',
          mediaType: post.media_type,
          mediaUrl: post.media_url,
          thumbnailUrl: post.thumbnail_url,
          permalink: post.permalink,
          timestamp: post.timestamp,
          likeCount: post.like_count || 0,
          commentsCount: post.comments_count || 0,
        })),
        paging: data.paging,
      };
    } catch (error) {
      fastify.log.error(error, 'Error fetching posts');
      return reply.status(500).send({ error: 'Failed to fetch posts' });
    }
  });

  // Get single post details
  fastify.get('/:postId', {
    schema: {
      description: 'Get details for a specific post',
      tags: ['Posts'],
      params: {
        type: 'object',
        properties: {
          postId: { type: 'string' },
        },
        required: ['postId'],
      },
    },
  }, async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const { postId } = request.params as { postId: string };
    const accessToken = authHeader.slice(7);

    try {
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${postId}?` +
        new URLSearchParams({
          fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count,children{id,media_type,media_url}',
          access_token: accessToken,
        })
      );

      if (!response.ok) {
        return reply.status(404).send({ error: 'Post not found' });
      }

      const data = await response.json();
      return data;
    } catch (error) {
      fastify.log.error(error, 'Error fetching post');
      return reply.status(500).send({ error: 'Failed to fetch post' });
    }
  });
}
