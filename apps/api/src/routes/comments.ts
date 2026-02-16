import { FastifyInstance } from 'fastify';

export async function commentRoutes(fastify: FastifyInstance) {
  // Get comments for a post
  fastify.get('/', {
    schema: {
      description: 'Get comments for a post with pagination',
      tags: ['Comments'],
      querystring: {
        type: 'object',
        properties: {
          postId: { type: 'string' },
          limit: { type: 'number', default: 50 },
          after: { type: 'string' },
        },
        required: ['postId'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            comments: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  text: { type: 'string' },
                  timestamp: { type: 'string' },
                  username: { type: 'string' },
                  likeCount: { type: 'number' },
                  repliesCount: { type: 'number' },
                  parentId: { type: 'string' },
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

    const { postId, limit, after } = request.query as {
      postId: string;
      limit?: number;
      after?: string;
    };
    const accessToken = authHeader.slice(7);

    try {
      const params = new URLSearchParams({
        fields: 'id,text,timestamp,username,like_count,replies{id,text,timestamp,username,like_count}',
        limit: String(limit || 50),
        access_token: accessToken,
      });

      if (after) {
        params.set('after', after);
      }

      const response = await fetch(
        `https://graph.facebook.com/v18.0/${postId}/comments?${params}`
      );

      if (!response.ok) {
        const error = await response.json();
        return reply.status(response.status).send({ error: error.error?.message || 'Failed to fetch comments' });
      }

      const data = await response.json() as {
        data: Array<{
          id: string;
          text: string;
          timestamp: string;
          username: string;
          like_count?: number;
          replies?: {
            data: Array<{
              id: string;
              text: string;
              timestamp: string;
              username: string;
              like_count?: number;
            }>;
          };
        }>;
        paging?: {
          cursors: { before: string; after: string };
          next?: string;
        };
      };

      // Flatten comments and replies
      const comments = [];
      for (const comment of data.data) {
        comments.push({
          id: comment.id,
          text: comment.text,
          timestamp: comment.timestamp,
          username: comment.username,
          likeCount: comment.like_count || 0,
          repliesCount: comment.replies?.data.length || 0,
          parentId: null,
        });

        // Add replies
        if (comment.replies?.data) {
          for (const reply of comment.replies.data) {
            comments.push({
              id: reply.id,
              text: reply.text,
              timestamp: reply.timestamp,
              username: reply.username,
              likeCount: reply.like_count || 0,
              repliesCount: 0,
              parentId: comment.id,
            });
          }
        }
      }

      return {
        comments,
        paging: data.paging,
      };
    } catch (error) {
      fastify.log.error(error, 'Error fetching comments');
      return reply.status(500).send({ error: 'Failed to fetch comments' });
    }
  });

  // Reply to a comment
  fastify.post('/:commentId/replies', {
    schema: {
      description: 'Reply to a comment',
      tags: ['Comments'],
      params: {
        type: 'object',
        properties: {
          commentId: { type: 'string' },
        },
        required: ['commentId'],
      },
      body: {
        type: 'object',
        properties: {
          message: { type: 'string' },
        },
        required: ['message'],
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            success: { type: 'boolean' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const { commentId } = request.params as { commentId: string };
    const { message } = request.body as { message: string };
    const accessToken = authHeader.slice(7);

    try {
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${commentId}/replies`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            message,
            access_token: accessToken,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        return reply.status(response.status).send({ 
          error: error.error?.message || 'Failed to post reply' 
        });
      }

      const data = await response.json() as { id: string };
      return reply.status(201).send({
        id: data.id,
        success: true,
      });
    } catch (error) {
      fastify.log.error(error, 'Error posting reply');
      return reply.status(500).send({ error: 'Failed to post reply' });
    }
  });

  // Delete a comment
  fastify.delete('/:commentId', {
    schema: {
      description: 'Delete a comment',
      tags: ['Comments'],
      params: {
        type: 'object',
        properties: {
          commentId: { type: 'string' },
        },
        required: ['commentId'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const { commentId } = request.params as { commentId: string };
    const accessToken = authHeader.slice(7);

    try {
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${commentId}?access_token=${accessToken}`,
        { method: 'DELETE' }
      );

      if (!response.ok) {
        const error = await response.json();
        return reply.status(response.status).send({ 
          error: error.error?.message || 'Failed to delete comment' 
        });
      }

      return { success: true };
    } catch (error) {
      fastify.log.error(error, 'Error deleting comment');
      return reply.status(500).send({ error: 'Failed to delete comment' });
    }
  });

  // Hide a comment
  fastify.post('/:commentId/hide', {
    schema: {
      description: 'Hide a comment',
      tags: ['Comments'],
      params: {
        type: 'object',
        properties: {
          commentId: { type: 'string' },
        },
        required: ['commentId'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const { commentId } = request.params as { commentId: string };
    const accessToken = authHeader.slice(7);

    try {
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${commentId}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            hide: 'true',
            access_token: accessToken,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        return reply.status(response.status).send({ 
          error: error.error?.message || 'Failed to hide comment' 
        });
      }

      return { success: true };
    } catch (error) {
      fastify.log.error(error, 'Error hiding comment');
      return reply.status(500).send({ error: 'Failed to hide comment' });
    }
  });
}
