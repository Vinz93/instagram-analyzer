import { FastifyInstance } from 'fastify';

export async function accountRoutes(fastify: FastifyInstance) {
  // Get connected Instagram accounts
  fastify.get('/', {
    schema: {
      description: 'Get connected Instagram business accounts',
      tags: ['Accounts'],
      headers: {
        type: 'object',
        properties: {
          authorization: { type: 'string' },
        },
        required: ['authorization'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            accounts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  username: { type: 'string' },
                  name: { type: 'string' },
                  profilePictureUrl: { type: 'string' },
                  followersCount: { type: 'number' },
                  followsCount: { type: 'number' },
                  mediaCount: { type: 'number' },
                },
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

    const accessToken = authHeader.slice(7);

    try {
      // Get Facebook Pages linked to the user
      const pagesResponse = await fetch(
        `https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}`
      );

      if (!pagesResponse.ok) {
        return reply.status(401).send({ error: 'Invalid access token' });
      }

      const pagesData = await pagesResponse.json() as {
        data: Array<{
          id: string;
          name: string;
          access_token: string;
        }>;
      };

      // Get Instagram Business Accounts linked to Pages
      const accounts = [];
      for (const page of pagesData.data) {
        const igResponse = await fetch(
          `https://graph.facebook.com/v18.0/${page.id}?` +
          new URLSearchParams({
            fields: 'instagram_business_account{id,username,name,profile_picture_url,followers_count,follows_count,media_count}',
            access_token: page.access_token,
          })
        );

        if (igResponse.ok) {
          const igData = await igResponse.json() as {
            instagram_business_account?: {
              id: string;
              username: string;
              name: string;
              profile_picture_url: string;
              followers_count: number;
              follows_count: number;
              media_count: number;
            };
          };

          if (igData.instagram_business_account) {
            accounts.push({
              id: igData.instagram_business_account.id,
              username: igData.instagram_business_account.username,
              name: igData.instagram_business_account.name,
              profilePictureUrl: igData.instagram_business_account.profile_picture_url,
              followersCount: igData.instagram_business_account.followers_count,
              followsCount: igData.instagram_business_account.follows_count,
              mediaCount: igData.instagram_business_account.media_count,
            });
          }
        }
      }

      return { accounts };
    } catch (error) {
      fastify.log.error(error, 'Error fetching accounts');
      return reply.status(500).send({ error: 'Failed to fetch accounts' });
    }
  });

  // Get account details
  fastify.get('/:accountId', {
    schema: {
      description: 'Get specific Instagram account details',
      tags: ['Accounts'],
      params: {
        type: 'object',
        properties: {
          accountId: { type: 'string' },
        },
        required: ['accountId'],
      },
    },
  }, async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const { accountId } = request.params as { accountId: string };
    const accessToken = authHeader.slice(7);

    try {
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${accountId}?` +
        new URLSearchParams({
          fields: 'id,username,name,profile_picture_url,followers_count,follows_count,media_count,biography,website',
          access_token: accessToken,
        })
      );

      if (!response.ok) {
        return reply.status(404).send({ error: 'Account not found' });
      }

      const data = await response.json();
      return data;
    } catch (error) {
      fastify.log.error(error, 'Error fetching account');
      return reply.status(500).send({ error: 'Failed to fetch account' });
    }
  });
}
