import { FastifyInstance } from 'fastify';
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { config } from '../config/env.js';

// Sentiment analysis output schema
const SentimentResultSchema = z.object({
  comments: z.array(z.object({
    id: z.string(),
    sentiment: z.enum(['POSITIVE', 'NEUTRAL', 'NEGATIVE']),
    confidence: z.number().min(0).max(1),
    topics: z.array(z.string()),
    requiresResponse: z.boolean(),
    suggestedResponseTone: z.enum(['friendly', 'professional', 'apologetic', 'grateful']).optional(),
    flags: z.array(z.enum(['spam', 'offensive', 'question', 'complaint', 'praise', 'suggestion'])),
  })),
  summary: z.object({
    totalComments: z.number(),
    positiveCount: z.number(),
    neutralCount: z.number(),
    negativeCount: z.number(),
    averageConfidence: z.number(),
    topTopics: z.array(z.string()),
    commentsNeedingResponse: z.number(),
  }),
});

export type SentimentResult = z.infer<typeof SentimentResultSchema>;

export async function analysisRoutes(fastify: FastifyInstance) {
  // Analyze comments for a post
  fastify.post('/posts/:postId', {
    schema: {
      description: 'Analyze comments for a post using AI sentiment analysis',
      tags: ['Analysis'],
      params: {
        type: 'object',
        properties: {
          postId: { type: 'string' },
        },
        required: ['postId'],
      },
      body: {
        type: 'object',
        properties: {
          comments: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                text: { type: 'string' },
                username: { type: 'string' },
              },
            },
          },
          postCaption: { type: 'string' },
        },
        required: ['comments'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            comments: { type: 'array' },
            summary: { type: 'object' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const { postId } = request.params as { postId: string };
    const { comments, postCaption } = request.body as {
      comments: Array<{ id: string; text: string; username: string }>;
      postCaption?: string;
    };

    if (!config.ai.apiKey) {
      return reply.status(503).send({ 
        error: 'AI service not configured',
        message: 'Please configure OPENAI_API_KEY environment variable',
      });
    }

    try {
      const result = await generateObject({
        model: openai(config.ai.model),
        schema: SentimentResultSchema,
        prompt: `Analyze the sentiment and characteristics of these Instagram comments.

Post Context: ${postCaption || 'No caption available'}

Comments to analyze:
${comments.map((c) => `[${c.id}] @${c.username}: "${c.text}"`).join('\n')}

For each comment, determine:
1. Sentiment (POSITIVE, NEUTRAL, or NEGATIVE)
2. Confidence score (0-1)
3. Key topics mentioned
4. Whether it requires a response from the account owner
5. Suggested response tone if a response is needed
6. Any flags (spam, offensive, question, complaint, praise, suggestion)

Also provide an overall summary with counts and top topics.`,
      });

      // Store analysis result in localStorage (will be implemented on frontend)
      fastify.log.info({ postId, commentCount: comments.length }, 'Analysis completed');

      return result.object;
    } catch (error) {
      fastify.log.error(error, 'Error analyzing comments');
      return reply.status(500).send({ error: 'Failed to analyze comments' });
    }
  });

  // Generate response suggestion for a comment
  fastify.post('/comments/:commentId/suggest-response', {
    schema: {
      description: 'Generate AI-powered response suggestion for a comment',
      tags: ['Analysis'],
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
          commentText: { type: 'string' },
          commentUsername: { type: 'string' },
          postCaption: { type: 'string' },
          tone: { type: 'string', enum: ['friendly', 'professional', 'apologetic', 'grateful'] },
          accountVoice: { type: 'string' },
        },
        required: ['commentText', 'commentUsername'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            suggestions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  text: { type: 'string' },
                  tone: { type: 'string' },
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

    const { commentText, commentUsername, postCaption, tone, accountVoice } = request.body as {
      commentText: string;
      commentUsername: string;
      postCaption?: string;
      tone?: string;
      accountVoice?: string;
    };

    if (!config.ai.apiKey) {
      return reply.status(503).send({ 
        error: 'AI service not configured',
        message: 'Please configure OPENAI_API_KEY environment variable',
      });
    }

    const ResponseSchema = z.object({
      suggestions: z.array(z.object({
        text: z.string(),
        tone: z.enum(['friendly', 'professional', 'apologetic', 'grateful']),
      })),
    });

    try {
      const result = await generateObject({
        model: openai(config.ai.model),
        schema: ResponseSchema,
        prompt: `Generate 3 response suggestions for this Instagram comment.

Comment from @${commentUsername}: "${commentText}"
${postCaption ? `Post context: ${postCaption}` : ''}
${tone ? `Preferred tone: ${tone}` : 'Generate varied tones'}
${accountVoice ? `Account voice/style: ${accountVoice}` : 'Use a natural, authentic voice'}

Requirements:
- Keep responses concise (1-2 sentences max)
- Be authentic and human-sounding
- Address the commenter by username if appropriate
- Do NOT include hashtags unless absolutely necessary
- Generate 3 different options with varying approaches`,
      });

      return result.object;
    } catch (error) {
      fastify.log.error(error, 'Error generating response suggestions');
      return reply.status(500).send({ error: 'Failed to generate suggestions' });
    }
  });

  // Update sentiment manually (user correction)
  fastify.patch('/comments/:commentId/sentiment', {
    schema: {
      description: 'Manually update the sentiment classification for a comment',
      tags: ['Analysis'],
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
          sentiment: { type: 'string', enum: ['POSITIVE', 'NEUTRAL', 'NEGATIVE'] },
        },
        required: ['sentiment'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            commentId: { type: 'string' },
            sentiment: { type: 'string' },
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
    const { sentiment } = request.body as { sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' };

    // Store the correction (will be stored in localStorage on frontend)
    fastify.log.info({ commentId, sentiment }, 'Sentiment manually updated');

    return {
      success: true,
      commentId,
      sentiment,
    };
  });

  // Get analysis history for an account
  fastify.get('/history', {
    schema: {
      description: 'Get analysis history',
      tags: ['Analysis'],
      querystring: {
        type: 'object',
        properties: {
          accountId: { type: 'string' },
          limit: { type: 'number', default: 20 },
        },
      },
    },
  }, async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    // Analysis history would be stored/retrieved from localStorage on frontend
    // This endpoint is a placeholder for future database integration
    return {
      history: [],
      message: 'Analysis history is stored in local storage',
    };
  });
}
