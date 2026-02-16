# Data Model Specification

**Feature**: Business Account Management & Comment Analysis
**Date**: 2026-02-16
**Storage**: LocalStorage (MVP), Future: Cloudflare D1/PostgreSQL

## Overview

This document defines the data models for the Instagram Business Account Management tool. For the MVP, all data is stored in browser LocalStorage using TypeScript interfaces and Zod schemas for validation.

## Type System

All models are defined using:
1. **TypeScript interfaces** for type safety
2. **Zod schemas** for runtime validation
3. **Type inference** from Zod schemas (`z.infer<typeof Schema>`)

## Core Entities

### 1. User

Represents the application user (not Instagram user).

**TypeScript Interface**:

```typescript
interface User {
  id: string;                    // UUID
  email: string;                 // User's email
  createdAt: string;             // ISO 8601 timestamp
  lastLogin: string;             // ISO 8601 timestamp
  preferences: UserPreferences;
}

interface UserPreferences {
  theme: 'light' | 'dark';
  notifications: {
    negativeComments: boolean;
    priorityComments: boolean;
    dailySummary: boolean;
    weeklySummary: boolean;
  };
  analysisSettings: {
    autoAnalyzeNewPosts: boolean;
    confidenceThreshold: number;  // 0.0 - 1.0
    batchSize: number;             // Comments per batch
  };
}
```

**Zod Schema**:

```typescript
import { z } from 'zod';

export const UserPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark']),
  notifications: z.object({
    negativeComments: z.boolean(),
    priorityComments: z.boolean(),
    dailySummary: z.boolean(),
    weeklySummary: z.boolean(),
  }),
  analysisSettings: z.object({
    autoAnalyzeNewPosts: z.boolean(),
    confidenceThreshold: z.number().min(0).max(1),
    batchSize: z.number().min(10).max(100),
  }),
});

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  createdAt: z.string().datetime(),
  lastLogin: z.string().datetime(),
  preferences: UserPreferencesSchema,
});

export type User = z.infer<typeof UserSchema>;
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;
```

**Validation Rules**:
- Email must be valid format
- Confidence threshold between 0.0 and 1.0
- Batch size between 10 and 100
- All timestamps in ISO 8601 format

**State Transitions**:
- Created → Active (on first login)
- Active → Inactive (after 30 days no login)
- Any → Deleted (on account deletion request)

### 2. Instagram Account

Represents a connected Instagram Business/Creator account.

**TypeScript Interface**:

```typescript
interface InstagramAccount {
  id: string;                      // UUID (our internal ID)
  userId: string;                  // Reference to User
  instagramUserId: string;         // Instagram's user ID
  username: string;                // Instagram username
  accountType: 'BUSINESS' | 'CREATOR';
  profilePictureUrl: string;       // URL to profile image
  accessToken: string;             // OAuth access token (encrypted)
  tokenExpiresAt: string;          // ISO 8601 timestamp
  connectedAt: string;             // ISO 8601 timestamp
  lastSyncedAt: string | null;    // ISO 8601 timestamp
  syncStatus: SyncStatus;
}

type SyncStatus = 
  | 'NEVER_SYNCED'
  | 'SYNCING'
  | 'SYNCED'
  | 'SYNC_FAILED'
  | 'TOKEN_EXPIRED';
```

**Zod Schema**:

```typescript
export const SyncStatusSchema = z.enum([
  'NEVER_SYNCED',
  'SYNCING',
  'SYNCED',
  'SYNC_FAILED',
  'TOKEN_EXPIRED',
]);

export const InstagramAccountSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  instagramUserId: z.string(),
  username: z.string().min(1).max(30),
  accountType: z.enum(['BUSINESS', 'CREATOR']),
  profilePictureUrl: z.string().url(),
  accessToken: z.string(),  // Will be encrypted before storage
  tokenExpiresAt: z.string().datetime(),
  connectedAt: z.string().datetime(),
  lastSyncedAt: z.string().datetime().nullable(),
  syncStatus: SyncStatusSchema,
});

export type InstagramAccount = z.infer<typeof InstagramAccountSchema>;
export type SyncStatus = z.infer<typeof SyncStatusSchema>;
```

**Validation Rules**:
- Username 1-30 characters
- Access token must be present (encrypted in storage)
- Token expiration must be future date
- Profile picture URL must be valid URL

**State Transitions**:
- NEVER_SYNCED → SYNCING (on first sync)
- SYNCING → SYNCED (on successful sync)
- SYNCING → SYNC_FAILED (on error)
- SYNCED → SYNCING (on manual refresh)
- Any → TOKEN_EXPIRED (when token expires)

**Relationships**:
- Many-to-one with User
- One-to-many with Post

### 3. Post

Represents an Instagram media post (image, video, or carousel).

**TypeScript Interface**:

```typescript
interface Post {
  id: string;                      // UUID (our internal ID)
  instagramAccountId: string;      // Reference to InstagramAccount
  instagramPostId: string;         // Instagram's media ID
  mediaType: MediaType;
  mediaUrl: string;                // URL to media thumbnail
  caption: string | null;          // Post caption
  permalink: string;               // URL to post on Instagram
  postedAt: string;                // ISO 8601 timestamp
  likeCount: number;
  commentCount: number;
  engagementRate: number;          // Calculated: (likes + comments) / followers
  analyzedAt: string | null;       // ISO 8601 timestamp
  sentimentSummary: SentimentSummary | null;
}

type MediaType = 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';

interface SentimentSummary {
  positiveCount: number;
  neutralCount: number;
  negativeCount: number;
  priorityCount: number;
  averageConfidence: number;
  totalAnalyzed: number;
}
```

**Zod Schema**:

```typescript
export const MediaTypeSchema = z.enum(['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM']);

export const SentimentSummarySchema = z.object({
  positiveCount: z.number().int().nonnegative(),
  neutralCount: z.number().int().nonnegative(),
  negativeCount: z.number().int().nonnegative(),
  priorityCount: z.number().int().nonnegative(),
  averageConfidence: z.number().min(0).max(1),
  totalAnalyzed: z.number().int().nonnegative(),
});

export const PostSchema = z.object({
  id: z.string().uuid(),
  instagramAccountId: z.string().uuid(),
  instagramPostId: z.string(),
  mediaType: MediaTypeSchema,
  mediaUrl: z.string().url(),
  caption: z.string().nullable(),
  permalink: z.string().url(),
  postedAt: z.string().datetime(),
  likeCount: z.number().int().nonnegative(),
  commentCount: z.number().int().nonnegative(),
  engagementRate: z.number().nonnegative(),
  analyzedAt: z.string().datetime().nullable(),
  sentimentSummary: SentimentSummarySchema.nullable(),
});

export type Post = z.infer<typeof PostSchema>;
export type MediaType = z.infer<typeof MediaTypeSchema>;
export type SentimentSummary = z.infer<typeof SentimentSummarySchema>;
```

**Validation Rules**:
- All counts must be non-negative integers
- Engagement rate must be non-negative decimal
- Media URL and permalink must be valid URLs
- Caption can be null (posts without captions)
- Sentiment summary null until analysis performed

**Calculated Fields**:
- `engagementRate`: (likeCount + commentCount) / followerCount
- `sentimentSummary`: Aggregated from Comment sentiment analysis

**Relationships**:
- Many-to-one with InstagramAccount
- One-to-many with Comment

### 4. Comment

Represents a comment on an Instagram post, including nested replies.

**TypeScript Interface**:

```typescript
interface Comment {
  id: string;                      // UUID (our internal ID)
  postId: string;                  // Reference to Post
  instagramCommentId: string;      // Instagram's comment ID
  parentCommentId: string | null;  // Reference to parent Comment (for replies)
  commenterUsername: string;       // Username of commenter
  commenterProfileUrl: string;     // URL to commenter's profile
  text: string;                    // Comment text
  commentedAt: string;             // ISO 8601 timestamp
  likeCount: number;
  replyCount: number;
  sentiment: Sentiment | null;     // Null until analyzed
  confidenceScore: number | null;  // 0.0 - 1.0
  manuallyCorrected: boolean;
  requiresResponse: boolean;
  respondedAt: string | null;      // ISO 8601 timestamp
  responseText: string | null;
}

type Sentiment = 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
```

**Zod Schema**:

```typescript
export const SentimentSchema = z.enum(['POSITIVE', 'NEUTRAL', 'NEGATIVE']);

export const CommentSchema = z.object({
  id: z.string().uuid(),
  postId: z.string().uuid(),
  instagramCommentId: z.string(),
  parentCommentId: z.string().uuid().nullable(),
  commenterUsername: z.string().min(1).max(30),
  commenterProfileUrl: z.string().url(),
  text: z.string().min(1).max(2200),  // Instagram's comment length limit
  commentedAt: z.string().datetime(),
  likeCount: z.number().int().nonnegative(),
  replyCount: z.number().int().nonnegative(),
  sentiment: SentimentSchema.nullable(),
  confidenceScore: z.number().min(0).max(1).nullable(),
  manuallyCorrected: z.boolean(),
  requiresResponse: z.boolean(),
  respondedAt: z.string().datetime().nullable(),
  responseText: z.string().max(2200).nullable(),
});

export type Comment = z.infer<typeof CommentSchema>;
export type Sentiment = z.infer<typeof SentimentSchema>;
```

**Validation Rules**:
- Text 1-2200 characters (Instagram limit)
- Username 1-30 characters
- Confidence score 0.0-1.0 when present
- Sentiment null until analyzed
- Response text max 2200 characters

**State Transitions**:
- Created → Analyzed (sentiment assigned)
- Analyzed → Corrected (user corrects sentiment)
- Analyzed → Responded (response posted)

**Relationships**:
- Many-to-one with Post
- Self-referential (parent-child for replies)
- One-to-one with SentimentAnalysis

### 5. Sentiment Analysis

Detailed sentiment analysis result for a comment, generated by AI SDK.

**TypeScript Interface**:

```typescript
interface SentimentAnalysis {
  id: string;                      // UUID
  commentId: string;               // Reference to Comment
  sentiment: Sentiment;
  confidence: number;              // 0.0 - 1.0
  reasoning: string;               // AI's explanation
  detectedIntent: CommentIntent;
  isPriority: boolean;
  suggestedResponse: string | null;
  suggestedTone: ResponseTone | null;
  analyzedAt: string;              // ISO 8601 timestamp
  modelUsed: string;               // e.g., "gpt-4-turbo"
  processingTimeMs: number;
}

type CommentIntent = 
  | 'QUESTION'
  | 'COMPLAINT'
  | 'PRAISE'
  | 'FEEDBACK'
  | 'SPAM'
  | 'GENERAL';

type ResponseTone = 
  | 'PROFESSIONAL'
  | 'FRIENDLY'
  | 'APOLOGETIC'
  | 'GRATEFUL';
```

**Zod Schema**:

```typescript
export const CommentIntentSchema = z.enum([
  'QUESTION',
  'COMPLAINT',
  'PRAISE',
  'FEEDBACK',
  'SPAM',
  'GENERAL',
]);

export const ResponseToneSchema = z.enum([
  'PROFESSIONAL',
  'FRIENDLY',
  'APOLOGETIC',
  'GRATEFUL',
]);

export const SentimentAnalysisSchema = z.object({
  id: z.string().uuid(),
  commentId: z.string().uuid(),
  sentiment: SentimentSchema,
  confidence: z.number().min(0).max(1),
  reasoning: z.string().max(500),
  detectedIntent: CommentIntentSchema,
  isPriority: z.boolean(),
  suggestedResponse: z.string().max(500).nullable(),
  suggestedTone: ResponseToneSchema.nullable(),
  analyzedAt: z.string().datetime(),
  modelUsed: z.string(),
  processingTimeMs: z.number().int().nonnegative(),
});

export type SentimentAnalysis = z.infer<typeof SentimentAnalysisSchema>;
export type CommentIntent = z.infer<typeof CommentIntentSchema>;
export type ResponseTone = z.infer<typeof ResponseToneSchema>;
```

**Validation Rules**:
- Confidence 0.0-1.0
- Reasoning max 500 characters
- Suggested response max 500 characters
- Processing time non-negative integer (milliseconds)

**Relationships**:
- One-to-one with Comment

### 6. Response Template

Reusable response templates created by users.

**TypeScript Interface**:

```typescript
interface ResponseTemplate {
  id: string;                      // UUID
  userId: string;                  // Reference to User
  name: string;                    // Template name
  text: string;                    // Template text (may include placeholders)
  tone: ResponseTone;
  category: CommentIntent;         // When to use this template
  useCount: number;
  createdAt: string;               // ISO 8601 timestamp
  lastUsedAt: string | null;       // ISO 8601 timestamp
  placeholders: string[];          // e.g., ["{name}", "{product}"]
}
```

**Zod Schema**:

```typescript
export const ResponseTemplateSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string().min(1).max(100),
  text: z.string().min(1).max(500),
  tone: ResponseToneSchema,
  category: CommentIntentSchema,
  useCount: z.number().int().nonnegative(),
  createdAt: z.string().datetime(),
  lastUsedAt: z.string().datetime().nullable(),
  placeholders: z.array(z.string()),
});

export type ResponseTemplate = z.infer<typeof ResponseTemplateSchema>;
```

**Validation Rules**:
- Name 1-100 characters
- Text 1-500 characters
- Use count non-negative integer
- Placeholders array of strings (e.g., "{name}")

**Relationships**:
- Many-to-one with User

### 7. Analysis Job

Tracks background analysis jobs for progress indication.

**TypeScript Interface**:

```typescript
interface AnalysisJob {
  id: string;                      // UUID
  instagramAccountId: string;      // Reference to InstagramAccount
  jobType: JobType;
  status: JobStatus;
  progress: number;                // 0-100 percentage
  totalItems: number;
  processedItems: number;
  startedAt: string;               // ISO 8601 timestamp
  completedAt: string | null;      // ISO 8601 timestamp
  errorMessage: string | null;
}

type JobType = 
  | 'FULL_SYNC'
  | 'POST_ANALYSIS'
  | 'COMMENT_ANALYSIS'
  | 'BATCH_RESPONSE';

type JobStatus = 
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';
```

**Zod Schema**:

```typescript
export const JobTypeSchema = z.enum([
  'FULL_SYNC',
  'POST_ANALYSIS',
  'COMMENT_ANALYSIS',
  'BATCH_RESPONSE',
]);

export const JobStatusSchema = z.enum([
  'PENDING',
  'IN_PROGRESS',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
]);

export const AnalysisJobSchema = z.object({
  id: z.string().uuid(),
  instagramAccountId: z.string().uuid(),
  jobType: JobTypeSchema,
  status: JobStatusSchema,
  progress: z.number().int().min(0).max(100),
  totalItems: z.number().int().nonnegative(),
  processedItems: z.number().int().nonnegative(),
  startedAt: z.string().datetime(),
  completedAt: z.string().datetime().nullable(),
  errorMessage: z.string().nullable(),
});

export type AnalysisJob = z.infer<typeof AnalysisJobSchema>;
export type JobType = z.infer<typeof JobTypeSchema>;
export type JobStatus = z.infer<typeof JobStatusSchema>;
```

**Validation Rules**:
- Progress 0-100
- Processed items ≤ total items
- Completed at null until job finishes
- Error message null unless status is FAILED

**State Transitions**:
- PENDING → IN_PROGRESS (job starts)
- IN_PROGRESS → COMPLETED (job succeeds)
- IN_PROGRESS → FAILED (job errors)
- IN_PROGRESS → CANCELLED (user cancels)

**Relationships**:
- Many-to-one with InstagramAccount

## LocalStorage Schema

For MVP, data is organized in LocalStorage with the following keys:

```typescript
interface LocalStorageSchema {
  // User data
  'user': User;
  'user:preferences': UserPreferences;
  
  // Instagram accounts
  'instagram:accounts': InstagramAccount[];
  'instagram:account:current': string;  // Current account ID
  
  // Posts (keyed by account ID)
  'posts:{accountId}': Post[];
  
  // Comments (keyed by post ID)
  'comments:{postId}': Comment[];
  
  // Sentiment analysis (keyed by comment ID)
  'sentiment:{commentId}': SentimentAnalysis;
  
  // Response templates
  'templates': ResponseTemplate[];
  
  // Analysis jobs
  'jobs': AnalysisJob[];
  
  // Cache metadata
  'cache:metadata': {
    [key: string]: {
      cachedAt: string;
      expiresAt: string;
    };
  };
}
```

**Storage Limits**:
- LocalStorage typically 5-10MB per domain
- Estimated storage per entity:
  - Post: ~1KB
  - Comment: ~500B
  - SentimentAnalysis: ~1KB
- Capacity: ~5000 comments with full analysis before hitting limits

**Cache Strategy**:
- Posts cached for 15 minutes
- Comments cached for 5 minutes
- Sentiment analysis cached indefinitely
- Manual refresh clears cache

## Entity Relationships Diagram

```
User (1) ──────< (M) InstagramAccount
                      │
                      │ (1)
                      │
                      ▼
                     (M) Post
                          │
                          │ (1)
                          │
                          ▼
                         (M) Comment ◄──── (1:1) ──── SentimentAnalysis
                              │
                              │ (self-referential)
                              │
                              ▼
                            Reply Comment

User (1) ──────< (M) ResponseTemplate

InstagramAccount (1) ──────< (M) AnalysisJob
```

## Migration Path

### From LocalStorage to Cloudflare D1 (SQLite)

When migrating from LocalStorage to persistent storage:

**Tables**:
- `users`
- `user_preferences`
- `instagram_accounts`
- `posts`
- `comments`
- `sentiment_analysis`
- `response_templates`
- `analysis_jobs`

**Indexes**:
- `idx_posts_account_id` on `posts(instagram_account_id)`
- `idx_comments_post_id` on `comments(post_id)`
- `idx_comments_parent_id` on `comments(parent_comment_id)`
- `idx_sentiment_comment_id` on `sentiment_analysis(comment_id)`

**Foreign Keys**:
- All relationships enforced with foreign key constraints
- Cascade deletes for dependent data

### From Cloudflare D1 to PostgreSQL

When scaling beyond D1 limits:

**Additional Features**:
- Full-text search on comments
- Materialized views for analytics
- Partitioning for large tables
- Replication for high availability

## Validation Utilities

**Shared validation functions**:

```typescript
// packages/shared/src/validation.ts
import { z } from 'zod';

export function validateAndParse<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}

export function assertValid<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): asserts data is T {
  schema.parse(data);
}
```

## Type Guards

```typescript
// Type guards for runtime type checking
export function isPost(value: unknown): value is Post {
  return PostSchema.safeParse(value).success;
}

export function isComment(value: unknown): value is Comment {
  return CommentSchema.safeParse(value).success;
}

export function isSentimentAnalysis(value: unknown): value is SentimentAnalysis {
  return SentimentAnalysisSchema.safeParse(value).success;
}
```

## Summary

This data model provides:
- **Type Safety**: TypeScript interfaces + Zod schemas
- **Runtime Validation**: All data validated on read/write
- **Clear Relationships**: Well-defined entity relationships
- **Migration Path**: Easy transition from LocalStorage → D1 → PostgreSQL
- **Constitutional Alignment**: Supports all six constitutional principles
- **Scalability**: Designed to handle growth from MVP to production

All schemas are exported from `packages/shared/src/schemas/` for use in both frontend and backend.
