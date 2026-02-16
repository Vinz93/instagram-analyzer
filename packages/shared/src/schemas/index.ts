import { z } from 'zod';

// ============================================
// User Account Schema
// ============================================
export const UserAccountSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  settings: z.object({
    theme: z.enum(['light', 'dark', 'system']).default('system'),
    language: z.string().default('en'),
    notifications: z.object({
      email: z.boolean().default(false),
      push: z.boolean().default(false),
    }).default({}),
  }).default({}),
});

export type UserAccount = z.infer<typeof UserAccountSchema>;

// ============================================
// Instagram Account Schema
// ============================================
export const InstagramAccountSchema = z.object({
  id: z.string(),
  userId: z.string().uuid(),
  username: z.string(),
  name: z.string().optional(),
  profilePictureUrl: z.string().url().optional(),
  followersCount: z.number().int().nonnegative().default(0),
  followsCount: z.number().int().nonnegative().default(0),
  mediaCount: z.number().int().nonnegative().default(0),
  biography: z.string().optional(),
  website: z.string().url().optional(),
  accessToken: z.string(), // Encrypted in storage
  tokenExpiresAt: z.string().datetime(),
  connectedAt: z.string().datetime(),
  lastSyncedAt: z.string().datetime().optional(),
});

export type InstagramAccount = z.infer<typeof InstagramAccountSchema>;

// ============================================
// Post Schema
// ============================================
export const MediaTypeSchema = z.enum(['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM']);

export const PostSchema = z.object({
  id: z.string(),
  instagramAccountId: z.string(),
  caption: z.string().default(''),
  mediaType: MediaTypeSchema,
  mediaUrl: z.string().url().optional(),
  thumbnailUrl: z.string().url().optional(),
  permalink: z.string().url(),
  timestamp: z.string().datetime(),
  likeCount: z.number().int().nonnegative().default(0),
  commentsCount: z.number().int().nonnegative().default(0),
  lastAnalyzedAt: z.string().datetime().optional(),
  analysisId: z.string().uuid().optional(),
});

export type Post = z.infer<typeof PostSchema>;

// ============================================
// Comment Schema
// ============================================
export const SentimentSchema = z.enum(['POSITIVE', 'NEUTRAL', 'NEGATIVE']);

export const CommentFlagSchema = z.enum([
  'spam',
  'offensive',
  'question',
  'complaint',
  'praise',
  'suggestion',
]);

export const CommentSchema = z.object({
  id: z.string(),
  postId: z.string(),
  parentId: z.string().nullable().default(null),
  text: z.string(),
  username: z.string(),
  timestamp: z.string().datetime(),
  likeCount: z.number().int().nonnegative().default(0),
  repliesCount: z.number().int().nonnegative().default(0),
  isHidden: z.boolean().default(false),
  // Analysis fields
  sentiment: SentimentSchema.optional(),
  confidence: z.number().min(0).max(1).optional(),
  topics: z.array(z.string()).default([]),
  flags: z.array(CommentFlagSchema).default([]),
  requiresResponse: z.boolean().default(false),
  suggestedResponseTone: z.enum(['friendly', 'professional', 'apologetic', 'grateful']).optional(),
  // User corrections
  userCorrectedSentiment: SentimentSchema.optional(),
  correctedAt: z.string().datetime().optional(),
});

export type Comment = z.infer<typeof CommentSchema>;
export type Sentiment = z.infer<typeof SentimentSchema>;
export type CommentFlag = z.infer<typeof CommentFlagSchema>;

// ============================================
// Response Template Schema
// ============================================
export const ResponseTemplateSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string().min(1).max(100),
  content: z.string().min(1).max(1000),
  category: z.string().default('general'),
  variables: z.array(z.string()).default([]),
  usageCount: z.number().int().nonnegative().default(0),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ResponseTemplate = z.infer<typeof ResponseTemplateSchema>;

// ============================================
// Analysis Job Schema
// ============================================
export const AnalysisStatusSchema = z.enum(['PENDING', 'RUNNING', 'COMPLETED', 'FAILED']);

export const AnalysisJobSchema = z.object({
  id: z.string().uuid(),
  postId: z.string(),
  status: AnalysisStatusSchema,
  startedAt: z.string().datetime(),
  completedAt: z.string().datetime().optional(),
  error: z.string().optional(),
  result: z.object({
    totalComments: z.number().int().nonnegative(),
    positiveCount: z.number().int().nonnegative(),
    neutralCount: z.number().int().nonnegative(),
    negativeCount: z.number().int().nonnegative(),
    averageConfidence: z.number().min(0).max(1),
    topTopics: z.array(z.string()),
    commentsNeedingResponse: z.number().int().nonnegative(),
  }).optional(),
});

export type AnalysisJob = z.infer<typeof AnalysisJobSchema>;
export type AnalysisStatus = z.infer<typeof AnalysisStatusSchema>;

// ============================================
// API Response Schemas
// ============================================
export const PaginationSchema = z.object({
  cursors: z.object({
    before: z.string().optional(),
    after: z.string().optional(),
  }).optional(),
  next: z.string().optional(),
  previous: z.string().optional(),
  totalCount: z.number().int().nonnegative().optional(),
});

export type Pagination = z.infer<typeof PaginationSchema>;

export const ApiErrorSchema = z.object({
  error: z.string(),
  message: z.string().optional(),
  code: z.string().optional(),
  details: z.record(z.unknown()).optional(),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;
