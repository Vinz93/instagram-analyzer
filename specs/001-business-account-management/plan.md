# Implementation Plan: Business Account Management & Comment Analysis

## Overview

**Feature**: Business Account Management & Comment Analysis
**Priority**: High
**Estimated Effort**: 4-6 weeks (MVP)
**Owner**: Development Team
**Branch**: 001-business-account-management

## Constitution Check

This plan has been reviewed against the Project Constitution v1.0.0:

- [x] **Privacy & Data Protection First** - OAuth 2.0 with PKCE, encrypted tokens, no plain-text storage, session management
- [x] **Accurate & Transparent Sentiment Analysis** - AI SDK v6 with Zod schemas, confidence scores, manual correction capability
- [x] **Actionable Insights Over Raw Data** - Dashboard with visualizations, priority comment detection, sentiment trends
- [x] **Intelligent Response Assistance** - AI-generated suggestions with manual approval, no auto-posting, customizable responses
- [x] **Performance & Scalability** - Pagination, background jobs, caching (15min posts, 5min comments), rate limit management
- [x] **Extensibility & Maintainability** - Monorepo structure, TypeScript strict mode, modular architecture, comprehensive testing

## Objectives

### Primary Objectives

1. **Enable Instagram Business Account Connection**: Implement secure OAuth 2.0 flow for connecting Instagram Business/Creator accounts
2. **Fetch and Display Posts**: Retrieve posts from Instagram API with pagination and display in dashboard
3. **Analyze Comment Sentiment**: Use AI SDK v6 to classify comments as positive/neutral/negative with confidence scores
4. **Provide Actionable Insights**: Dashboard showing sentiment breakdown, trends, and priority comments
5. **Assist with Responses**: Generate contextual response suggestions with manual approval workflow

### Secondary Objectives

1. **Local Development First**: Build for local Node.js environment with clear migration path to Cloudflare Workers
2. **MVP Storage**: Use LocalStorage for MVP, design for easy migration to persistent storage
3. **Type Safety**: Leverage TypeScript and Zod for end-to-end type safety
4. **Developer Experience**: Fast HMR, clear error messages, comprehensive documentation

## Technical Approach

### Architecture

**Architecture Pattern**: Three-tier monorepo with shared types

```
┌─────────────────────────────────────────────────────────────┐
│                         Browser                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  React 19 Frontend (Vite + shadcn/ui + Tailwind)      │ │
│  │  - Components (UI)                                     │ │
│  │  - Hooks (State & Effects)                             │ │
│  │  - Services (API Client)                               │ │
│  │  - Stores (Zustand - Global State)                     │ │
│  │  - LocalStorage (Data Persistence)                     │ │
│  └────────────────────────────────────────────────────────┘ │
│                           │                                  │
│                           │ HTTP/REST                        │
│                           ▼                                  │
└─────────────────────────────────────────────────────────────┘
                            │
┌───────────────────────────┼─────────────────────────────────┐
│                    Node.js Backend                           │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Fastify API Server                                    │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │   Routes     │  │   Plugins    │  │   Services   │ │ │
│  │  │  (Handlers)  │  │  (Auth,CORS) │  │  (Business)  │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
│                           │                                  │
│                           │                                  │
│         ┌─────────────────┼─────────────────┐               │
│         │                 │                 │               │
│         ▼                 ▼                 ▼               │
│  ┌────────────┐    ┌───────────┐    ┌───────────────┐     │
│  │ Instagram  │    │  AI SDK   │    │  In-Memory    │     │
│  │   Graph    │    │    v6     │    │    Cache      │     │
│  │    API     │    │ (OpenAI)  │    │  (Node-cache) │     │
│  └────────────┘    └───────────┘    └───────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            │
                    ┌───────┴────────┐
                    │                │
                    ▼                ▼
            ┌──────────────┐  ┌──────────────┐
            │  Instagram   │  │   OpenAI     │
            │   Platform   │  │     API      │
            └──────────────┘  └──────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    Shared Package                            │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Zod Schemas + TypeScript Types                        │ │
│  │  - Comment, Post, Sentiment, User, etc.               │ │
│  │  - Shared validation logic                             │ │
│  │  - Type inference (z.infer<typeof Schema>)             │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

**Key Architectural Decisions**:

1. **Monorepo Structure**: Separate apps for frontend/backend, shared package for types
2. **LocalStorage for MVP**: Browser-based persistence, no database setup required
3. **AI SDK v6**: Provider-agnostic sentiment analysis with structured output
4. **Instagram Graph API**: Official API for compliance and reliability
5. **Fastify**: High-performance, TypeScript-first, plugin architecture for modularity
6. **React 19 + shadcn/ui**: Latest React features with accessible, customizable UI components
7. **Tailwind CSS**: Utility-first styling (required by shadcn/ui)
8. **TypeScript Strict**: End-to-end type safety with Zod runtime validation

### Components

#### Frontend Components (`apps/web/src/components/`)

**Note**: Most UI primitives (Button, Card, Badge, Dialog, etc.) come from shadcn/ui in `components/ui/`. Custom components below compose these primitives.

**Layout Components**:
- `Layout.tsx` - Main app layout with navigation
- `Header.tsx` - Top navigation bar
- `Sidebar.tsx` - Left sidebar navigation (using shadcn/ui Sidebar)
- `Footer.tsx` - Footer with links

**Auth Components**:
- `ConnectInstagramButton.tsx` - OAuth initiation (shadcn/ui Button)
- `AccountSwitcher.tsx` - Switch between accounts (shadcn/ui Dropdown Menu)

**Dashboard Components**:
- `Dashboard.tsx` - Main dashboard view (shadcn/ui Tabs)
- `SentimentSummaryCard.tsx` - Sentiment breakdown (shadcn/ui Card)
- `TrendChart.tsx` - Sentiment trends (shadcn/ui Chart)
- `RecentPostsGrid.tsx` - Grid of recent posts (shadcn/ui Card grid)
- `PriorityCommentsFeed.tsx` - Priority comments (shadcn/ui Table)

**Post Components**:
- `PostList.tsx` - Paginated list (shadcn/ui Pagination)
- `PostCard.tsx` - Individual post (shadcn/ui Card)
- `PostDetail.tsx` - Detailed view (shadcn/ui Card + Tabs)
- `SentimentBreakdown.tsx` - Sentiment charts (shadcn/ui Chart)

**Comment Components**:
- `CommentList.tsx` - Paginated list (shadcn/ui Data Table)
- `CommentCard.tsx` - Individual comment (shadcn/ui Card)
- `CommentThread.tsx` - Nested replies (shadcn/ui Collapsible)
- `SentimentBadge.tsx` - Sentiment indicator (shadcn/ui Badge)
- `PriorityBadge.tsx` - Priority flag (shadcn/ui Badge)

**Response Components**:
- `ResponseComposer.tsx` - Compose responses (shadcn/ui Dialog)
- `ResponseSuggestion.tsx` - AI suggestions (shadcn/ui Card)
- `ToneSelector.tsx` - Select tone (shadcn/ui Select)
- `ResponsePreview.tsx` - Preview (shadcn/ui Card)

**Template Components**:
- `TemplateList.tsx` - List of templates (shadcn/ui Table)
- `TemplateCard.tsx` - Individual template (shadcn/ui Card)
- `TemplateEditor.tsx` - Create/edit (shadcn/ui Form + Dialog)

**Job Components**:
- `JobProgressBar.tsx` - Progress indicator (shadcn/ui Progress)
- `JobStatusBadge.tsx` - Job status (shadcn/ui Badge)
- `JobList.tsx` - List of jobs (shadcn/ui Table)

**shadcn/ui Components** (in `components/ui/`):
- All UI primitives from [shadcn/ui](https://ui.shadcn.com/docs/components)
- `Button`, `Input`, `Select`, `Dialog`, `Toast`, `Tooltip`, etc.
- `Card`, `Badge`, `Avatar`, `Skeleton`, `Progress`, etc.
- `Table`, `Data Table`, `Chart`, `Form`, etc.
- Installed via CLI: `npx shadcn@latest add <component>`

**Custom Shared Components**:
- `ErrorBoundary.tsx` - Error boundary wrapper
- `ThemeProvider.tsx` - Dark mode theme provider

#### Backend Services (`apps/api/src/services/`)

**Instagram Service** (`instagram.service.ts`):
- `authenticateUser()` - Handle OAuth flow
- `refreshAccessToken()` - Refresh expired tokens
- `getPosts()` - Fetch posts from Instagram API
- `getComments()` - Fetch comments for a post
- `postReply()` - Post response to comment
- `hideComment()` - Hide/unhide comment
- `deleteComment()` - Delete comment

**Sentiment Service** (`sentiment.service.ts`):
- `analyzeComment()` - Analyze single comment sentiment
- `analyzeBatch()` - Analyze multiple comments
- `generateResponse()` - Generate response suggestion
- `correctSentiment()` - Handle manual corrections
- `calculateSummary()` - Aggregate sentiment metrics

**Storage Service** (`storage.service.ts`):
- `savePost()` - Store post data
- `getPost()` - Retrieve post
- `saveComment()` - Store comment
- `getComments()` - Retrieve comments with filters
- `saveSentiment()` - Store sentiment analysis
- `getSentiment()` - Retrieve sentiment
- `saveTemplate()` - Store response template
- `getTemplates()` - Retrieve templates

**Job Service** (`job.service.ts`):
- `createJob()` - Create background job
- `updateProgress()` - Update job progress
- `completeJob()` - Mark job complete
- `failJob()` - Mark job failed
- `cancelJob()` - Cancel running job

**Cache Service** (`cache.service.ts`):
- `get()` - Retrieve cached data
- `set()` - Store data in cache
- `invalidate()` - Clear cache entry
- `clear()` - Clear all cache

**Rate Limit Service** (`rate-limit.service.ts`):
- `checkLimit()` - Check if under rate limit
- `incrementCount()` - Increment API call count
- `getRemainingCalls()` - Get remaining calls
- `getResetTime()` - Get rate limit reset time

### Data Flow

#### OAuth Authentication Flow

```
1. User clicks "Connect Instagram"
   └─> Frontend: Navigate to /auth/instagram/authorize

2. Backend: Generate PKCE code challenge
   └─> Redirect to Instagram OAuth URL

3. Instagram: User authorizes app
   └─> Redirect to /auth/instagram/callback?code=...

4. Backend: Exchange code for access token
   ├─> Validate state parameter (CSRF protection)
   ├─> Exchange code + PKCE verifier for token
   ├─> Store encrypted token in session
   └─> Create InstagramAccount record

5. Backend: Redirect to dashboard
   └─> Frontend: Display connected account
```

#### Post Sync and Analysis Flow

```
1. User connects account OR clicks "Refresh"
   └─> Frontend: POST /instagram/accounts/{id}/sync

2. Backend: Create sync job
   ├─> Create AnalysisJob (type: FULL_SYNC, status: PENDING)
   └─> Return job ID to frontend

3. Backend: Process job asynchronously
   ├─> Fetch posts from Instagram API (paginated)
   ├─> For each post:
   │   ├─> Store post data
   │   ├─> Fetch comments (paginated)
   │   └─> Store comments
   ├─> Update job progress (0-100%)
   └─> Mark job COMPLETED

4. Frontend: Poll job status
   ├─> GET /jobs/{jobId} every 2 seconds
   ├─> Update progress bar
   └─> When COMPLETED, refresh dashboard

5. User clicks "Analyze Post"
   └─> Frontend: POST /posts/{id}/analyze

6. Backend: Create analysis job
   ├─> Create AnalysisJob (type: COMMENT_ANALYSIS)
   └─> Process comments in batches

7. Backend: Sentiment analysis (per batch)
   ├─> Prepare batch of 10-50 comments
   ├─> Call AI SDK generateObject with Zod schema
   ├─> Parse structured sentiment results
   ├─> Store SentimentAnalysis for each comment
   ├─> Update Comment records with sentiment
   ├─> Calculate Post sentimentSummary
   └─> Update job progress

8. Frontend: Display results
   ├─> Show sentiment breakdown (pie chart)
   ├─> List comments with sentiment badges
   └─> Highlight priority comments
```

#### Response Suggestion and Posting Flow

```
1. User clicks "Respond" on comment
   └─> Frontend: Open ResponseComposer modal

2. Frontend: Request suggestion
   └─> POST /comments/{id}/suggest-response

3. Backend: Generate suggestion
   ├─> Retrieve comment and post context
   ├─> Call AI SDK generateObject
   │   ├─> Prompt: comment text + context + tone
   │   └─> Schema: { suggestion, tone, alternatives }
   ├─> Return suggestions to frontend

4. Frontend: Display suggestions
   ├─> Show primary suggestion
   ├─> Show alternative suggestions
   └─> Allow user to edit

5. User edits and clicks "Post"
   └─> Frontend: POST /comments/{id}/respond
       Body: { text: "edited response" }

6. Backend: Post to Instagram
   ├─> Validate user has permission
   ├─> Check rate limit
   ├─> Call Instagram API: POST /{commentId}/replies
   ├─> Update Comment record (respondedAt, responseText)
   └─> Return success

7. Frontend: Update UI
   ├─> Close modal
   ├─> Mark comment as "Responded"
   └─> Show success notification
```

#### Manual Sentiment Correction Flow

```
1. User clicks sentiment badge
   └─> Frontend: Show dropdown with options

2. User selects correct sentiment
   └─> Frontend: PATCH /comments/{id}/sentiment
       Body: { sentiment: "POSITIVE" }

3. Backend: Update sentiment
   ├─> Update Comment.sentiment
   ├─> Set Comment.manuallyCorrected = true
   ├─> Update SentimentAnalysis record
   ├─> Recalculate Post.sentimentSummary
   └─> Log correction for learning

4. Frontend: Update UI
   ├─> Update sentiment badge color
   ├─> Update post sentiment summary
   └─> Show "Corrected" indicator
```

## Implementation Phases

### Phase 0: Project Setup (Week 1, Days 1-2)

**Goals**: Initialize monorepo, configure tooling, set up development environment

**Tasks**:
- Initialize pnpm workspace
- Create `apps/web` (React + Vite + TypeScript)
- Install and configure Tailwind CSS
- Initialize shadcn/ui (`npx shadcn@latest init`)
- Add core shadcn/ui components (Button, Card, Badge, Dialog, etc.)
- Create `apps/api` (Node.js + Fastify + TypeScript)
- Create `packages/shared` (Zod schemas + types)
- Configure TypeScript (strict mode, path aliases)
- Set up ESLint + Prettier
- Configure Vite (HMR, env variables, proxy)
- Set up Git hooks (Husky + lint-staged)
- Create `.env.example` files
- Write initial README and quickstart guide

**Deliverables**:
- Working monorepo structure
- Development servers running (frontend + backend)
- Linting and formatting configured
- Documentation for setup

### Phase 1: Authentication & Instagram Integration (Week 1-2, Days 3-7)

**Goals**: Implement Instagram OAuth and basic API integration

**Tasks**:
- **Backend**:
  - Implement OAuth 2.0 with PKCE flow
  - Create `/auth/instagram/authorize` endpoint
  - Create `/auth/instagram/callback` endpoint
  - Implement session management (@fastify/session)
  - Create Instagram API client wrapper
  - Implement token refresh logic
  - Create `/instagram/accounts` endpoints (list, get, delete)
  - Implement rate limit tracking
  
- **Frontend**:
  - Create ConnectInstagramButton component
  - Implement OAuth redirect handling
  - Create AccountSwitcher component
  - Implement session persistence check
  - Create auth context/store (Zustand)

- **Shared**:
  - Define InstagramAccount schema (Zod)
  - Define User schema (Zod)
  - Export TypeScript types

**Deliverables**:
- Working OAuth flow (connect account)
- Session management
- Account list/detail/disconnect endpoints
- Frontend auth state management

**Testing**:
- Unit tests for OAuth flow
- Integration tests for Instagram API client
- E2E test: Connect account → View account → Disconnect

### Phase 2: Post Retrieval & Display (Week 2, Days 8-10)

**Goals**: Fetch posts from Instagram and display in dashboard

**Tasks**:
- **Backend**:
  - Implement `/instagram/accounts/{id}/sync` endpoint
  - Create job service for background processing
  - Implement Instagram API pagination handling
  - Create `/posts` endpoints (list, get)
  - Implement post caching (15 minutes)
  - Create `/jobs` endpoints (list, get, cancel)

- **Frontend**:
  - Create Dashboard component
  - Create PostList component
  - Create PostCard component
  - Implement pagination controls
  - Create JobProgressBar component
  - Implement sync trigger button
  - Create post detail view

- **Shared**:
  - Define Post schema (Zod)
  - Define AnalysisJob schema (Zod)
  - Define Pagination schema (Zod)

**Deliverables**:
- Post sync functionality
- Dashboard with post grid
- Background job tracking
- Post detail view

**Testing**:
- Unit tests for job service
- Integration tests for Instagram post fetching
- E2E test: Sync posts → View dashboard → Click post

### Phase 3: Comment Retrieval & Storage (Week 2-3, Days 11-14)

**Goals**: Fetch comments and store in LocalStorage

**Tasks**:
- **Backend**:
  - Implement comment fetching from Instagram API
  - Handle nested replies (parent-child relationships)
  - Create `/posts/{id}/comments` endpoint
  - Implement comment filtering and sorting
  - Create `/comments/{id}` endpoint
  - Implement comment caching (5 minutes)

- **Frontend**:
  - Create CommentList component
  - Create CommentCard component
  - Create CommentThread component (nested replies)
  - Implement filter controls (sentiment, priority)
  - Implement sort controls (date, likes, confidence)
  - Create LocalStorage service wrapper

- **Shared**:
  - Define Comment schema (Zod)
  - Define filter/sort types

**Deliverables**:
- Comment fetching and storage
- Comment list with filters/sorting
- Nested reply display
- LocalStorage persistence

**Testing**:
- Unit tests for comment parsing
- Integration tests for comment API
- E2E test: View post → See comments → Filter comments

### Phase 4: Sentiment Analysis Integration (Week 3-4, Days 15-21)

**Goals**: Integrate AI SDK v6 for sentiment analysis

**Tasks**:
- **Backend**:
  - Install and configure AI SDK v6
  - Create sentiment service
  - Implement `analyzeComment()` with Zod schema
  - Implement `analyzeBatch()` for efficiency
  - Create `/posts/{id}/analyze` endpoint
  - Create `/sentiment/analyze` endpoint (testing)
  - Implement sentiment caching (indefinite)
  - Calculate post-level sentiment summaries

- **Frontend**:
  - Create SentimentBadge component
  - Create SentimentBreakdown component (pie chart)
  - Create TrendChart component (line graph)
  - Implement analyze button
  - Show confidence scores
  - Display analysis progress

- **Shared**:
  - Define SentimentAnalysis schema (Zod)
  - Define SentimentSummary schema (Zod)
  - Define CommentIntent enum
  - Define ResponseTone enum

**Deliverables**:
- Working sentiment analysis
- Sentiment visualization components
- Batch processing for efficiency
- Confidence score display

**Testing**:
- Unit tests for sentiment service
- Integration tests with AI SDK (mocked)
- E2E test: Analyze post → View sentiment → Check accuracy

### Phase 5: Priority Detection & Manual Correction (Week 4, Days 22-25)

**Goals**: Implement priority comment detection and manual sentiment correction

**Tasks**:
- **Backend**:
  - Implement priority detection logic
  - Create `/comments/{id}/sentiment` PATCH endpoint
  - Store correction history
  - Recalculate summaries on correction

- **Frontend**:
  - Create PriorityBadge component
  - Create PriorityCommentsFeed component
  - Implement sentiment correction dropdown
  - Show "Corrected" indicator
  - Update dashboard on correction

- **Shared**:
  - Define priority detection rules
  - Define correction types

**Deliverables**:
- Priority comment detection
- Manual sentiment correction
- Correction history tracking
- Updated dashboard metrics

**Testing**:
- Unit tests for priority detection
- Integration tests for correction flow
- E2E test: Correct sentiment → Verify update

### Phase 6: Response Suggestion & Posting (Week 4-5, Days 26-30)

**Goals**: Generate response suggestions and post to Instagram

**Tasks**:
- **Backend**:
  - Implement response suggestion with AI SDK
  - Create `/comments/{id}/suggest-response` endpoint
  - Create `/comments/{id}/respond` endpoint
  - Implement Instagram reply posting
  - Handle rate limits for posting
  - Track response history

- **Frontend**:
  - Create ResponseComposer component
  - Create ResponseSuggestion component
  - Create ToneSelector component
  - Create ResponsePreview component
  - Implement confirmation dialog
  - Show success/error notifications

- **Shared**:
  - Define response suggestion schema
  - Define response posting schema

**Deliverables**:
- Response suggestion generation
- Response composer UI
- Instagram reply posting
- Response tracking

**Testing**:
- Unit tests for response generation
- Integration tests for Instagram posting
- E2E test: Request suggestion → Edit → Post → Verify on Instagram

### Phase 7: Response Templates (Week 5, Days 31-33)

**Goals**: Allow users to create and use response templates

**Tasks**:
- **Backend**:
  - Create `/templates` endpoints (CRUD)
  - Implement template placeholder parsing
  - Track template usage statistics

- **Frontend**:
  - Create TemplateList component
  - Create TemplateCard component
  - Create TemplateEditor component
  - Integrate templates into ResponseComposer
  - Show template suggestions based on context

- **Shared**:
  - Define ResponseTemplate schema (Zod)

**Deliverables**:
- Template CRUD functionality
- Template library UI
- Template usage in responses
- Usage statistics

**Testing**:
- Unit tests for template parsing
- Integration tests for template CRUD
- E2E test: Create template → Use template → Post response

### Phase 8: Polish & Testing (Week 5-6, Days 34-42)

**Goals**: Polish UI, comprehensive testing, performance optimization

**Tasks**:
- **Frontend**:
  - Implement loading states (Suspense)
  - Implement error boundaries
  - Add animations and transitions
  - Optimize bundle size
  - Implement dark mode
  - Add accessibility features (ARIA labels, keyboard nav)
  - Mobile responsive design

- **Backend**:
  - Implement comprehensive error handling
  - Add request/response logging
  - Optimize API response times
  - Implement request validation (Zod)
  - Add API documentation (Swagger UI)

- **Testing**:
  - Write unit tests (80%+ coverage)
  - Write integration tests
  - Write E2E tests (Playwright)
  - Performance testing
  - Security testing (OWASP)
  - Accessibility testing (axe-core)

- **Documentation**:
  - Update README
  - Write API documentation
  - Create user guide
  - Document deployment process

**Deliverables**:
- Polished UI with animations
- Comprehensive test suite
- Performance optimizations
- Complete documentation
- Production-ready MVP

**Testing**:
- Full E2E test suite
- Performance benchmarks
- Security audit
- Accessibility audit

## Dependencies

### External Dependencies

**Instagram Graph API**:
- Purpose: Fetch posts, comments, post replies
- Rate Limit: 200 calls/hour per user
- Documentation: https://developers.facebook.com/docs/instagram-platform/comment-moderation
- Failure Mode: Graceful degradation, queue requests, show rate limit status

**AI Provider (OpenAI/Anthropic/Google)**:
- Purpose: Sentiment analysis and response generation
- Rate Limit: Varies by provider (OpenAI: 10K requests/min on paid tier)
- Cost: ~$0.01-0.03 per 1000 comments analyzed
- Failure Mode: Retry with exponential backoff, fallback to cached results

**Vercel AI SDK v6**:
- Purpose: Unified interface for LLM providers
- Version: 6.x (latest)
- Documentation: https://sdk.vercel.ai/docs

### Internal Dependencies

**Phase Dependencies**:
- Phase 1 (Auth) → Phase 2 (Posts) → Phase 3 (Comments)
- Phase 3 (Comments) → Phase 4 (Sentiment)
- Phase 4 (Sentiment) → Phase 5 (Priority/Correction)
- Phase 5 → Phase 6 (Responses)
- Phase 6 → Phase 7 (Templates)
- All phases → Phase 8 (Polish/Testing)

**Module Dependencies**:
- `packages/shared` → `apps/web` and `apps/api`
- Instagram Service → All backend services
- Sentiment Service → Response Service
- Storage Service → All backend services

## Risks & Mitigations

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Instagram API rate limits exceeded | High | Medium | Implement aggressive caching, request queue, webhooks (future), show clear rate limit status to users |
| AI API costs higher than expected | Medium | Medium | Implement batch processing, cache results indefinitely, allow users to control analysis frequency |
| LocalStorage quota exceeded (5MB) | High | Medium | Implement storage monitoring, clear old data automatically, provide export/import, plan migration to persistent storage |
| Instagram API changes/deprecation | High | Low | Monitor changelog, implement version detection, graceful degradation, abstract API client for easy updates |
| OAuth token expiration during operation | Medium | High | Implement automatic token refresh, detect expiration proactively, pause operations and prompt re-auth |
| Sentiment analysis accuracy below 70% | High | Medium | Use proven models (GPT-4), implement manual correction, learn from corrections, provide confidence scores |
| Performance degradation with large accounts (10K+ posts) | Medium | Medium | Implement pagination everywhere, lazy loading, virtual scrolling, background processing, progress indicators |
| Browser compatibility issues | Low | Low | Use modern browsers only (Chrome 90+, Firefox 88+, Safari 14+), polyfills for critical features |
| Security vulnerabilities (XSS, CSRF) | High | Low | Input validation (Zod), output encoding, CSRF tokens, Content Security Policy, regular security audits |
| Cloudflare Workers migration complexity | Medium | Medium | Use Web APIs from start, avoid Node.js-specific code in business logic, document migration steps |

## Testing Strategy

### Unit Testing (Vitest)

**Coverage Target**: 80%+

**Backend Tests**:
- Instagram service methods (mocked API)
- Sentiment service (mocked AI SDK)
- Storage service (mocked LocalStorage)
- Job service (state transitions)
- Rate limit service (counting logic)
- Utility functions (validation, parsing)

**Frontend Tests**:
- React components (React Testing Library)
- Custom hooks
- Store logic (Zustand)
- API client methods
- Utility functions

**Shared Tests**:
- Zod schema validation
- Type guards
- Validation utilities

### Integration Testing (Vitest)

**Backend Integration Tests**:
- Instagram OAuth flow (mocked Instagram)
- Instagram API client (mocked responses)
- AI SDK integration (mocked LLM)
- Fastify plugin chain and hooks
- Error handling flow

**Frontend Integration Tests**:
- API client with backend
- State management with components
- LocalStorage persistence
- Form submission flows

### End-to-End Testing (Playwright)

**Critical User Journeys**:
1. Connect Instagram account → View dashboard
2. Sync posts → View post list → View post detail
3. Analyze post → View sentiment breakdown → Filter comments
4. Correct sentiment → Verify dashboard updates
5. Generate response suggestion → Edit → Post to Instagram
6. Create template → Use template in response
7. Disconnect account → Verify data deletion

**Browser Coverage**:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)

**Device Coverage**:
- Desktop (1920x1080)
- Tablet (768x1024)
- Mobile (375x667)

### Performance Testing

**Metrics**:
- Dashboard load time < 3 seconds (100 posts)
- Comment analysis < 10 seconds (100 comments)
- API response time < 2 seconds (95th percentile)
- Bundle size < 500KB (gzipped)

**Tools**:
- Lighthouse (performance audit)
- WebPageTest (real-world performance)
- Chrome DevTools (profiling)

### Security Testing

**Checks**:
- OWASP Top 10 vulnerabilities
- XSS prevention (input/output validation)
- CSRF protection (tokens)
- OAuth security (PKCE, state parameter)
- Token encryption (at rest)
- Secure session management

**Tools**:
- OWASP ZAP (automated scanning)
- Manual penetration testing
- Dependency vulnerability scanning (npm audit)

### Accessibility Testing

**Standards**: WCAG 2.1 Level AA

**Checks**:
- Keyboard navigation
- Screen reader compatibility
- Color contrast ratios
- Focus indicators
- ARIA labels
- Semantic HTML

**Tools**:
- axe-core (automated testing)
- NVDA/JAWS (screen reader testing)
- Lighthouse (accessibility audit)

## Success Metrics

### Functional Metrics

- ✅ User can connect Instagram account (OAuth success rate > 95%)
- ✅ Posts sync within 30 seconds (100 posts)
- ✅ Comments analyzed within 10 seconds (100 comments)
- ✅ Sentiment accuracy > 70% (validated against manual classification)
- ✅ Response suggestions generated within 5 seconds
- ✅ Responses posted to Instagram successfully (> 95% success rate)

### Performance Metrics

- ✅ Dashboard loads < 3 seconds (100 posts)
- ✅ Comment filtering responds < 1 second
- ✅ API responses < 2 seconds (95th percentile)
- ✅ Bundle size < 500KB (gzipped)
- ✅ Lighthouse score > 90 (performance)

### Quality Metrics

- ✅ Test coverage > 80%
- ✅ Zero critical security vulnerabilities
- ✅ Accessibility score > 90 (Lighthouse)
- ✅ TypeScript strict mode with zero errors
- ✅ ESLint with zero errors

### User Experience Metrics

- ✅ All primary workflows completable within 5 clicks
- ✅ Error messages clear and actionable
- ✅ Loading states visible for all async operations
- ✅ Mobile responsive (works on 375px width)
- ✅ Dark mode support

## Timeline

### Week 1: Foundation
- **Days 1-2**: Project setup, tooling configuration
- **Days 3-7**: Authentication & Instagram integration

### Week 2: Core Features
- **Days 8-10**: Post retrieval & display
- **Days 11-14**: Comment retrieval & storage

### Week 3-4: Intelligence
- **Days 15-21**: Sentiment analysis integration
- **Days 22-25**: Priority detection & manual correction
- **Days 26-30**: Response suggestion & posting

### Week 5-6: Polish
- **Days 31-33**: Response templates
- **Days 34-42**: Polish, testing, documentation

### Total: 6 weeks (42 days)

**Milestones**:
- **Week 1 End**: Authentication working
- **Week 2 End**: Posts and comments displayed
- **Week 4 End**: Sentiment analysis working
- **Week 5 End**: Response posting working
- **Week 6 End**: MVP complete, tested, documented

## Next Steps

1. **Review and Approve Plan**: Get stakeholder sign-off
2. **Set Up Project**: Run Phase 0 tasks
3. **Begin Phase 1**: Start with authentication
4. **Daily Standups**: Track progress, blockers
5. **Weekly Reviews**: Demo progress, adjust timeline
6. **Continuous Testing**: Write tests as you code
7. **Documentation**: Update docs as features complete

## Migration Path to Cloudflare Workers

**Future Enhancement** (Post-MVP):

1. **Replace Fastify with Hono**: Hono is Workers-compatible
2. **Replace LocalStorage with Cloudflare KV/D1**: Persistent storage
3. **Update OAuth flow**: Use Cloudflare OAuth
4. **Deploy to Workers**: Use Wrangler CLI
5. **Update environment variables**: Workers-specific config
6. **Test thoroughly**: Ensure all features work on Workers

**Code Preparation** (During MVP):
- Use Web APIs (fetch, Request, Response)
- Avoid Node.js-specific APIs in business logic
- Keep functions small and modular
- Use environment variables for all config

## Constitutional Compliance Summary

This implementation plan fully aligns with all six constitutional principles:

1. ✅ **Privacy & Data Protection First**: OAuth 2.0 with PKCE, encrypted tokens, no plain-text storage, session management, CSRF protection
2. ✅ **Accurate & Transparent Sentiment Analysis**: AI SDK v6 with Zod validation, confidence scores, manual correction, learning from feedback
3. ✅ **Actionable Insights Over Raw Data**: Dashboard with visualizations, priority detection, sentiment trends, clear metrics
4. ✅ **Intelligent Response Assistance**: AI suggestions with manual approval, customizable responses, no auto-posting, template support
5. ✅ **Performance & Scalability**: Pagination, background jobs, caching (15min/5min), rate limit management, efficient batch processing
6. ✅ **Extensibility & Maintainability**: Monorepo structure, TypeScript strict mode, modular architecture, comprehensive testing, clear documentation

---

**Plan Status**: Ready for Implementation
**Last Updated**: 2026-02-16
**Version**: 1.0.0
