# Technical Research: Business Account Management & Comment Analysis

**Date**: 2026-02-16
**Feature**: Business Account Management & Comment Analysis
**Branch**: 001-business-account-management

## Overview

This document consolidates technical research for implementing the Instagram Business Account Management tool with the following technology stack:
- **Frontend**: React 19 with TypeScript
- **Backend**: Node.js (local development, future Cloudflare Workers migration)
- **AI Integration**: Vercel AI SDK v6 with structured output (Zod schemas)
- **Instagram API**: Instagram Platform Comment Moderation API
- **Storage**: LocalStorage (MVP), future persistent storage TBD

## Technology Decisions

### 1. Frontend Framework: React 19 with TypeScript + shadcn/ui

**Decision**: Use React 19 (latest) with TypeScript in strict mode and shadcn/ui for UI components

**Rationale**:
- React 19 introduces React Compiler for automatic optimization
- Built-in support for Server Components and Actions
- Improved TypeScript integration with better type inference
- Suspense improvements for data fetching
- Enhanced concurrent rendering capabilities
- TypeScript provides type safety for Instagram API responses and AI SDK schemas
- **shadcn/ui** provides high-quality, accessible, customizable components

**shadcn/ui Benefits**:
- **Copy-paste components**: Not a dependency, you own the code
- **Built on Radix UI**: Accessible, unstyled primitives (WCAG 2.1 Level AA)
- **Tailwind CSS**: Utility-first styling, highly customizable
- **TypeScript-first**: Full type safety out of the box
- **Beautiful defaults**: Modern design that can be customized
- **Comprehensive component library**: 50+ components including charts, data tables, forms
- **Dark mode support**: Built-in theme system
- **No runtime overhead**: Components are copied into your project

**Alternatives Considered**:
- Material-UI: Heavy bundle size, harder to customize
- Ant Design: Good but opinionated design system
- Chakra UI: Nice but adds runtime dependency
- Headless UI: Great but requires more styling work
- **Chosen**: shadcn/ui for accessibility, customization, and zero runtime overhead

**Implementation Notes**:
- Use Vite as build tool for fast HMR and optimal bundling
- Enable React Compiler for automatic memoization
- Use TypeScript 5.6+ for latest features
- Install shadcn/ui CLI for easy component addition
- Use Tailwind CSS for styling (required by shadcn/ui)
- Implement component-based architecture aligned with constitutional maintainability principle

**Key shadcn/ui Components for This Project**:
- **Card**: Post cards, comment cards, summary cards
- **Button**: Actions throughout the app
- **Badge**: Sentiment badges, priority indicators
- **Table/Data Table**: Comment lists with sorting/filtering
- **Dialog/Sheet**: Response composer, settings
- **Form**: Template creation, settings forms
- **Chart**: Sentiment trends, engagement metrics
- **Tabs**: Dashboard sections
- **Dropdown Menu**: Actions, filters
- **Toast**: Notifications
- **Progress**: Analysis job progress
- **Skeleton**: Loading states
- **Avatar**: User/commenter avatars
- **Tooltip**: Help text and explanations

### 2. Backend: Node.js with Fastify

**Decision**: Node.js 20 LTS with Fastify framework, architected for future Cloudflare Workers migration

**Rationale**:
- Node.js 20 LTS provides stability and long-term support
- Fastify is significantly faster than Express (up to 2x throughput)
- Built-in TypeScript support with excellent type inference
- Schema-based validation with JSON Schema (complements Zod)
- Plugin architecture aligns with modular design principles
- Async/await first design (better for modern Node.js)
- Native fetch API support in Node.js 20
- Compatible with Vercel AI SDK v6
- Better performance for high-volume comment analysis

**Alternatives Considered**:
- Express: More familiar but slower, less TypeScript-friendly
- Hono directly: Better for Cloudflare Workers but less familiar for local dev
- NestJS: Too heavy for MVP requirements
- **Chosen**: Fastify for performance and TypeScript support with modular architecture for easy migration path

**Migration Path to Cloudflare Workers**:
- Use standard Request/Response objects (Web APIs)
- Avoid Node.js-specific APIs (fs, path) in business logic
- Structure code in modules that can run in Workers environment
- Use environment variables for configuration
- Plan to migrate to Hono when moving to Cloudflare Workers
- Fastify's plugin system makes it easier to extract business logic for migration

### 3. AI Integration: Vercel AI SDK v6

**Decision**: Use Vercel AI SDK v6 (`ai` package) with `streamText` and Zod schema validation

**Rationale**:
- AI SDK v6 provides unified interface for multiple LLM providers
- Built-in support for structured output using Zod schemas
- Streaming support for real-time sentiment analysis feedback
- Type-safe responses with TypeScript + Zod integration
- Easy provider switching (OpenAI, Anthropic, Google, etc.)
- Aligns with constitutional principle of accurate & transparent analysis

**Key Features Used**:
- `streamText`: Stream sentiment analysis results in real-time
- `generateObject`: Generate structured sentiment data with Zod validation
- Schema validation ensures consistent output format
- Provider-agnostic implementation

**Implementation Pattern**:

```typescript
import { streamText, generateObject } from 'ai';
import { z } from 'zod';

const SentimentSchema = z.object({
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  confidence: z.number().min(0).max(1),
  reasoning: z.string(),
  priority: z.boolean(),
  suggestedResponse: z.string().optional(),
});

// Structured sentiment analysis
const result = await generateObject({
  model: openai('gpt-4-turbo'),
  schema: SentimentSchema,
  prompt: `Analyze sentiment: "${commentText}"`,
});
```

**Alternatives Considered**:
- Direct OpenAI SDK: Less abstraction, provider lock-in
- LangChain: Too heavy, unnecessary complexity for our use case
- Custom implementation: Reinventing the wheel
- **Chosen**: AI SDK v6 for flexibility and type safety

### 4. Instagram API Integration

**Decision**: Use Instagram Platform Comment Moderation API via Instagram Graph API

**Reference**: [Instagram Comment Moderation Documentation](https://developers.facebook.com/docs/instagram-platform/comment-moderation)

**Rationale**:
- Official API ensures compliance with Instagram Platform Policy
- Provides webhooks for real-time comment notifications
- Supports all required operations: get comments, reply, hide/unhide, delete
- Rate limits are documented and manageable (200 calls/hour)
- Requires Instagram Business or Creator account (aligns with target users)

**Authentication Options**:
Two authentication paths available:

1. **Instagram API with Instagram Login** (Recommended for MVP):
   - Host: `graph.instagram.com`
   - Login: Business Login for Instagram
   - Permissions: `instagram_business_basic`, `instagram_business_manage_comments`
   - Access Token: Instagram User access token
   - Simpler for single-account use case

2. **Instagram API with Facebook Login**:
   - Host: `graph.facebook.com`
   - Login: Facebook Login for Business
   - Permissions: `instagram_basic`, `instagram_manage_comments`, `pages_read_engagement`
   - Access Token: Facebook Page access token
   - Required for multi-account agency use case

**Decision for MVP**: Start with Instagram Login (simpler), plan for Facebook Login in P1 for multi-account support

**Key Endpoints**:
- `GET /{IG_MEDIA_ID}/comments` - Get comments on media
- `GET /{IG_COMMENT_ID}/replies` - Get comment replies
- `POST /{IG_COMMENT_ID}/replies` - Reply to comment
- `POST /{IG_COMMENT_ID}` - Hide/unhide comment
- `DELETE /{IG_COMMENT_ID}` - Delete comment
- `POST /{IG_MEDIA_ID}` - Disable/enable comments

**Webhook Integration**:
- Subscribe to `comments` and `live_comments` events
- Receive real-time notifications when comments are posted
- Reduces API calls and improves responsiveness
- Critical for staying within rate limits

**Rate Limit Strategy**:
- 200 calls per hour per user
- Implement request queue with priority system
- Cache responses aggressively (15min for posts, 5min for comments)
- Use webhooks to minimize polling
- Display rate limit status to users

### 5. Storage Strategy

**Decision**: Three-tier storage approach

**Tier 1 - MVP (LocalStorage)**:
- Store sentiment analysis results in browser LocalStorage
- Store OAuth tokens in memory (session-only for security)
- Store user preferences in LocalStorage
- Maximum 5-10MB storage per domain
- No server-side persistence required for MVP

**Rationale for LocalStorage MVP**:
- Zero infrastructure cost
- Instant setup, no database configuration
- Sufficient for single-user testing and validation
- Data stays on user's device (privacy-friendly)
- Easy to implement and debug

**Limitations**:
- Data lost on browser clear/device change
- No cross-device sync
- No multi-user support
- Limited to ~5MB storage

**Tier 2 - Future (Cloudflare KV/D1)**:
- Cloudflare KV for key-value storage (OAuth tokens, user sessions)
- Cloudflare D1 (SQLite) for relational data (posts, comments, sentiment)
- Aligns with Cloudflare Workers migration path
- Low latency, edge-distributed storage

**Tier 3 - Scale (PostgreSQL/Supabase)**:
- PostgreSQL for complex queries and relationships
- Supabase for real-time features and easy setup
- Required when scaling beyond 1000 users
- Full ACID compliance for data integrity

**Implementation for MVP**:

```typescript
// LocalStorage wrapper with type safety
interface StorageSchema {
  posts: Post[];
  comments: Record<string, Comment[]>;
  sentimentAnalysis: Record<string, SentimentResult>;
  userPreferences: UserPreferences;
}

class LocalStorageService {
  set<K extends keyof StorageSchema>(
    key: K,
    value: StorageSchema[K]
  ): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  get<K extends keyof StorageSchema>(key: K): StorageSchema[K] | null {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  }
}
```

### 6. Sentiment Analysis Architecture

**Decision**: Hybrid approach using AI SDK v6 with structured output

**Flow**:
1. Fetch comments from Instagram API
2. Batch comments (10-50 per request for efficiency)
3. Use AI SDK `generateObject` with Zod schema for structured sentiment
4. Stream results to frontend using `streamText` for real-time feedback
5. Store results in LocalStorage with timestamp
6. Allow manual corrections and re-analysis

**Zod Schema Design**:

```typescript
import { z } from 'zod';

export const CommentSentimentSchema = z.object({
  commentId: z.string(),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().max(500),
  isPriority: z.boolean(),
  detectedIntent: z.enum(['question', 'complaint', 'praise', 'feedback', 'spam']),
  suggestedResponse: z.string().max(500).optional(),
  tone: z.enum(['professional', 'friendly', 'apologetic', 'grateful']).optional(),
});

export const BatchSentimentSchema = z.object({
  postId: z.string(),
  analyzedAt: z.string().datetime(),
  totalComments: z.number(),
  sentiments: z.array(CommentSentimentSchema),
  summary: z.object({
    positiveCount: z.number(),
    neutralCount: z.number(),
    negativeCount: z.number(),
    priorityCount: z.number(),
  }),
});

export type CommentSentiment = z.infer<typeof CommentSentimentSchema>;
export type BatchSentiment = z.infer<typeof BatchSentimentSchema>;
```

**Prompt Engineering**:
- System prompt defines sentiment categories clearly
- Include examples for edge cases (sarcasm, emojis, multi-language)
- Request confidence scores with reasoning
- Ask for priority flagging based on spec criteria
- Generate contextual response suggestions

**Performance Optimization**:
- Batch processing: Analyze 10-50 comments per API call
- Parallel processing: Multiple batches simultaneously
- Caching: Store results to avoid re-analysis
- Streaming: Show results as they arrive (better UX)

### 7. Development Environment Setup

**Decision**: Monorepo structure with separate frontend/backend

**Project Structure**:

```
instagram-analyze-tool/
├── apps/
│   ├── web/                    # React frontend (Vite)
│   │   ├── src/
│   │   │   ├── components/     # React components
│   │   │   ├── hooks/          # Custom hooks
│   │   │   ├── services/       # API clients
│   │   │   ├── stores/         # State management
│   │   │   ├── types/          # TypeScript types
│   │   │   └── utils/          # Utilities
│   │   ├── package.json
│   │   └── vite.config.ts
│   └── api/                    # Node.js backend
│       ├── src/
│       │   ├── routes/         # Express routes
│       │   ├── services/       # Business logic
│       │   ├── middleware/     # Express middleware
│       │   ├── types/          # TypeScript types
│       │   └── utils/          # Utilities
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── shared/                 # Shared types and schemas
│       ├── src/
│       │   ├── schemas/        # Zod schemas
│       │   └── types/          # Shared TypeScript types
│       └── package.json
├── specs/                      # Feature specifications
├── .specify/                   # Project governance
├── package.json                # Root package.json
└── turbo.json                  # Turborepo config (optional)
```

**Rationale**:
- Clear separation of concerns (frontend/backend)
- Shared package for types and schemas (DRY principle)
- Easy to scale and add new apps/packages
- Supports future Cloudflare Workers migration
- Aligns with constitutional maintainability principle

**Development Tools**:
- **Package Manager**: pnpm (faster, more efficient than npm)
- **Build Tool**: Vite for frontend, tsx for backend dev
- **Type Checking**: TypeScript strict mode
- **Linting**: ESLint with TypeScript rules
- **Formatting**: Prettier
- **Testing**: Vitest for unit tests, Playwright for E2E
- **Git Hooks**: Husky for pre-commit checks

### 8. OAuth Implementation

**Decision**: Implement Instagram OAuth 2.0 flow with PKCE

**Flow**:
1. User clicks "Connect Instagram"
2. Backend generates PKCE code challenge
3. Redirect to Instagram authorization URL
4. User authorizes app
5. Instagram redirects back with authorization code
6. Backend exchanges code for access token
7. Store token securely (encrypted in memory for MVP)
8. Use token for API requests

**Security Measures**:
- PKCE (Proof Key for Code Exchange) prevents authorization code interception
- State parameter prevents CSRF attacks
- Token stored in memory only (not LocalStorage for security)
- Token encryption at rest when moving to persistent storage
- Automatic token refresh before expiration
- Clear token on logout/disconnect

**Implementation Libraries**:
- `oauth4webapi` for OAuth 2.0 client implementation
- Native crypto for PKCE code generation
- `@fastify/session` for session management
- `@fastify/cookie` for cookie handling

### 9. Error Handling & Resilience

**Decision**: Comprehensive error handling with user-friendly messages

**Strategy**:
- Typed error classes for different error categories
- Global error boundary in React
- Express error middleware for API errors
- Retry logic with exponential backoff for API calls
- Rate limit detection and queuing
- Graceful degradation when services unavailable

**Error Categories**:
- `InstagramAPIError`: Instagram API failures
- `AuthenticationError`: OAuth/token issues
- `RateLimitError`: Rate limit exceeded
- `SentimentAnalysisError`: AI SDK failures
- `StorageError`: LocalStorage quota exceeded
- `ValidationError`: Zod schema validation failures

**User-Facing Error Messages**:
- Clear explanation of what went wrong
- Actionable steps to resolve
- No technical jargon or stack traces
- Retry buttons where applicable

### 10. Testing Strategy

**Decision**: Multi-layer testing approach

**Unit Tests** (Vitest):
- Zod schema validation
- Utility functions
- Business logic (sentiment classification, priority detection)
- React hooks
- API service methods

**Integration Tests** (Vitest):
- Instagram API client with mocked responses
- AI SDK integration with mocked LLM responses
- LocalStorage service
- OAuth flow (mocked)

**E2E Tests** (Playwright):
- Complete user journey: connect → view posts → analyze → respond
- Error scenarios: rate limit, API failure, invalid token
- Cross-browser testing (Chrome, Firefox, Safari)

**Manual Testing**:
- Real Instagram account integration
- Sentiment analysis accuracy validation
- Response suggestion quality review
- Performance testing with large datasets

## Best Practices

### React 19 + shadcn/ui Best Practices

1. **Use React Compiler**: Enable automatic optimization
2. **Server Components**: Use where appropriate (future Next.js migration)
3. **Suspense Boundaries**: Wrap async components
4. **Error Boundaries**: Catch and display errors gracefully
5. **Concurrent Rendering**: Leverage for better UX
6. **TypeScript Strict Mode**: Catch errors at compile time
7. **shadcn/ui Components**: Use for consistent, accessible UI
8. **Tailwind CSS**: Utility-first styling with design system
9. **Component Composition**: Build complex UIs from shadcn/ui primitives
10. **Theme Customization**: Use CSS variables for brand colors
11. **Dark Mode**: Implement using shadcn/ui's theme system

**shadcn/ui Setup**:

```bash
# Initialize shadcn/ui in your project
npx shadcn@latest init

# Add components as needed
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add badge
npx shadcn@latest add table
npx shadcn@latest add chart
npx shadcn@latest add dialog
npx shadcn@latest add form
npx shadcn@latest add toast
```

**Example Component Usage**:

```tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function CommentCard({ comment, sentiment }: CommentCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{comment.commenterUsername}</span>
          <Badge variant={sentiment === 'POSITIVE' ? 'success' : 'destructive'}>
            {sentiment}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p>{comment.text}</p>
        <Button onClick={() => handleRespond(comment.id)}>
          Respond
        </Button>
      </CardContent>
    </Card>
  );
}
```

### Fastify Backend Best Practices

1. **Plugin Architecture**: Encapsulate features in plugins
2. **Schema Validation**: Use Fastify's built-in JSON Schema validation alongside Zod
3. **Async/Await**: Leverage Fastify's async-first design
4. **Environment Variables**: Use `.env` for configuration
5. **Logging**: Use Fastify's built-in Pino logger (high performance)
6. **Security**: @fastify/helmet, @fastify/cors, @fastify/rate-limit
7. **Error Handling**: Fastify's error handling hooks
8. **Type Safety**: Leverage Fastify's TypeScript support with typed routes

**Fastify-Specific Implementation Patterns**:

```typescript
// Example Fastify route with TypeScript and Zod
import Fastify from 'fastify';
import { z } from 'zod';

const fastify = Fastify({
  logger: true,  // Built-in Pino logger
});

// Type-safe route with Zod validation
fastify.post('/posts/:postId/analyze', {
  schema: {
    params: {
      type: 'object',
      properties: {
        postId: { type: 'string', format: 'uuid' }
      },
      required: ['postId']
    },
    body: {
      type: 'object',
      properties: {
        reanalyze: { type: 'boolean' }
      }
    }
  }
}, async (request, reply) => {
  const { postId } = request.params;
  const { reanalyze } = request.body;
  
  // Business logic here
  const result = await analyzePost(postId, reanalyze);
  
  return reply.code(202).send(result);
});

// Plugin example for modularity
async function instagramPlugin(fastify, options) {
  fastify.decorate('instagram', instagramClient);
  
  fastify.get('/instagram/accounts', async (request, reply) => {
    const accounts = await fastify.instagram.getAccounts();
    return accounts;
  });
}

fastify.register(instagramPlugin);
```

**Performance Benefits**:
- 2x faster than Express in benchmarks
- Lower memory footprint
- Better handling of async operations
- Built-in request/response validation reduces overhead

### Instagram API Best Practices

1. **Respect Rate Limits**: Implement request queue
2. **Use Webhooks**: Minimize polling
3. **Cache Aggressively**: Reduce API calls
4. **Handle Errors**: Graceful degradation
5. **Batch Requests**: Combine multiple operations
6. **Monitor Usage**: Track API call count

### AI SDK v6 Best Practices

1. **Schema-First**: Define Zod schemas before prompts
2. **Prompt Engineering**: Clear, specific instructions
3. **Error Handling**: Handle LLM failures gracefully
4. **Streaming**: Use for better UX
5. **Cost Optimization**: Batch requests, cache results
6. **Provider Flexibility**: Abstract provider-specific code

## Integration Patterns

### Instagram API → AI SDK → Storage Flow

```typescript
// 1. Fetch comments from Instagram
const comments = await instagramClient.getComments(postId);

// 2. Analyze with AI SDK
const sentimentResults = await generateObject({
  model: openai('gpt-4-turbo'),
  schema: BatchSentimentSchema,
  prompt: buildSentimentPrompt(comments),
});

// 3. Store results
storageService.set('sentimentAnalysis', {
  [postId]: sentimentResults,
});

// 4. Return to frontend
return sentimentResults;
```

### Webhook → Real-time Analysis Flow

```typescript
// Webhook endpoint receives new comment
app.post('/webhooks/instagram/comments', async (req, res) => {
  const { commentId, text, mediaId } = req.body;
  
  // Acknowledge webhook immediately
  res.status(200).send('OK');
  
  // Process asynchronously
  processCommentAsync(commentId, text, mediaId);
});

async function processCommentAsync(commentId, text, mediaId) {
  // Analyze sentiment
  const sentiment = await analyzeSentiment(text);
  
  // Store result
  await storageService.updateComment(commentId, sentiment);
  
  // Notify frontend via WebSocket (future enhancement)
  // ws.send({ type: 'NEW_SENTIMENT', commentId, sentiment });
}
```

## Migration Path to Cloudflare Workers

**Phase 1** (Current - Local Node.js):
- Express.js backend
- LocalStorage frontend
- Development on localhost

**Phase 2** (Cloudflare Workers):
- Replace Express with Hono framework
- Replace LocalStorage with Cloudflare KV/D1
- Deploy to Cloudflare Workers
- Use Cloudflare OAuth
- Edge-distributed for low latency

**Code Preparation**:
- Use Web APIs (fetch, Request, Response)
- Avoid Node.js-specific APIs in business logic
- Structure code in small, modular functions
- Use environment variables for all config
- Keep dependencies minimal

## Open Questions Resolved

All technical unknowns have been resolved through this research phase:

1. ✅ **React version**: React 19 with TypeScript
2. ✅ **Backend framework**: Node.js with Express (migration path to Hono)
3. ✅ **AI integration**: Vercel AI SDK v6 with structured output
4. ✅ **Instagram API**: Comment Moderation API with OAuth
5. ✅ **Storage**: LocalStorage MVP, Cloudflare KV/D1 future
6. ✅ **Authentication**: Instagram OAuth 2.0 with PKCE
7. ✅ **Sentiment analysis**: AI SDK + Zod schemas
8. ✅ **Project structure**: Monorepo with apps/packages
9. ✅ **Testing**: Vitest + Playwright
10. ✅ **Migration path**: Clear path to Cloudflare Workers

## Next Steps

1. Generate data model specification
2. Create API contracts (OpenAPI spec)
3. Write quickstart guide for local development
4. Update agent context with technology stack
5. Begin Phase 1 implementation

## References

- [Instagram Comment Moderation API](https://developers.facebook.com/docs/instagram-platform/comment-moderation)
- [Vercel AI SDK v6 Documentation](https://sdk.vercel.ai/docs)
- [React 19 Documentation](https://react.dev/)
- [Zod Schema Validation](https://zod.dev/)
- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
