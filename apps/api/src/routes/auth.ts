import { FastifyInstance } from 'fastify';
import { config } from '../config/env.js';

export async function authRoutes(fastify: FastifyInstance) {
  // Get OAuth authorization URL
  fastify.get('/instagram/url', {
    schema: {
      description: 'Get Instagram OAuth authorization URL',
      tags: ['Authentication'],
      response: {
        200: {
          type: 'object',
          properties: {
            url: { type: 'string' },
          },
        },
      },
    },
  }, async () => {
    const scopes = [
      'instagram_basic',
      'instagram_manage_comments',
      'instagram_content_publish',
      'pages_read_engagement',
    ].join(',');

    const url = new URL('https://www.facebook.com/v18.0/dialog/oauth');
    url.searchParams.set('client_id', config.instagram.clientId || '');
    url.searchParams.set('redirect_uri', config.instagram.redirectUri);
    url.searchParams.set('scope', scopes);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('state', crypto.randomUUID());

    return { url: url.toString() };
  });

  // Exchange authorization code for access token
  fastify.post('/instagram/callback', {
    schema: {
      description: 'Exchange authorization code for access token',
      tags: ['Authentication'],
      body: {
        type: 'object',
        required: ['code'],
        properties: {
          code: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            accessToken: { type: 'string' },
            expiresIn: { type: 'number' },
          },
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const { code } = request.body as { code: string };

    try {
      // Exchange code for access token
      const tokenResponse = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: config.instagram.clientId || '',
          client_secret: config.instagram.clientSecret || '',
          redirect_uri: config.instagram.redirectUri,
          code,
        }),
      });

      if (!tokenResponse.ok) {
        const error = await tokenResponse.json();
        return reply.status(400).send({
          error: 'oauth_error',
          message: error.error?.message || 'Failed to exchange code',
        });
      }

      const tokenData = await tokenResponse.json() as {
        access_token: string;
        token_type: string;
        expires_in: number;
      };

      // Exchange short-lived token for long-lived token
      const longLivedResponse = await fetch(
        `https://graph.facebook.com/v18.0/oauth/access_token?` +
        new URLSearchParams({
          grant_type: 'fb_exchange_token',
          client_id: config.instagram.clientId || '',
          client_secret: config.instagram.clientSecret || '',
          fb_exchange_token: tokenData.access_token,
        })
      );

      if (!longLivedResponse.ok) {
        // Return short-lived token if long-lived exchange fails
        return {
          accessToken: tokenData.access_token,
          expiresIn: tokenData.expires_in,
        };
      }

      const longLivedData = await longLivedResponse.json() as {
        access_token: string;
        token_type: string;
        expires_in: number;
      };

      return {
        accessToken: longLivedData.access_token,
        expiresIn: longLivedData.expires_in,
      };
    } catch (error) {
      fastify.log.error(error, 'OAuth callback error');
      return reply.status(500).send({
        error: 'internal_error',
        message: 'Failed to complete authentication',
      });
    }
  });

  // Logout / revoke token
  fastify.post('/logout', {
    schema: {
      description: 'Logout and revoke access token',
      tags: ['Authentication'],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
          },
        },
      },
    },
  }, async () => {
    // Token revocation would be handled client-side by clearing localStorage
    return { success: true };
  });
}
