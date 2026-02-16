# Tasks: Business Account Management & Comment Analysis

**Feature**: Business Account Management & Comment Analysis
**Branch**: 001-business-account-management
**Created**: 2026-02-16

## Overview

This document breaks down the implementation into actionable tasks organized by user story. Each phase represents a complete, independently testable user story that delivers value.

**Total Tasks**: 156
**Estimated Timeline**: 6 weeks (42 days)
**MVP Scope**: User Stories 1-3 (Authentication, Post Viewing, Comment Analysis)

## Task Format

```
- [ ] [TaskID] [P?] [Story?] Description with file path
```

- **TaskID**: Sequential number (T001, T002, etc.)
- **[P]**: Parallelizable task (can be done simultaneously with others)
- **[Story]**: User story label ([US1], [US2], etc.) - only for story-specific tasks
- **Description**: Clear action with exact file path

## Implementation Strategy

**MVP-First Approach**: Focus on User Stories 1-3 first for a working prototype, then iterate with additional features.

**Independent Stories**: Most user stories can be implemented independently after foundational work is complete, enabling parallel development.

**Incremental Delivery**: Each phase delivers a complete, testable increment of functionality.

---

## Phase 1: Project Setup & Infrastructure

**Goal**: Initialize monorepo, configure tooling, establish project structure

**Duration**: Days 1-2

**Deliverables**:
- Working monorepo with frontend, backend, and shared packages
- Development servers running
- Linting, formatting, and Git hooks configured
- Environment configuration templates

### Setup Tasks

- [ ] T001 Initialize pnpm workspace with workspace configuration in pnpm-workspace.yaml
- [ ] T002 [P] Create apps/web directory structure for React frontend
- [ ] T003 [P] Create apps/api directory structure for Fastify backend
- [ ] T004 [P] Create packages/shared directory for Zod schemas and types
- [ ] T005 Initialize Vite project in apps/web with React and TypeScript
- [ ] T006 Install and configure Tailwind CSS in apps/web/tailwind.config.js
- [ ] T007 Initialize shadcn/ui with `npx shadcn@latest init` in apps/web
- [ ] T008 [P] Add core shadcn/ui components: button, card, badge, dialog, form, input in apps/web/src/components/ui/
- [ ] T009 [P] Add shadcn/ui components: table, chart, toast, progress, tabs in apps/web/src/components/ui/
- [ ] T010 [P] Add shadcn/ui components: dropdown-menu, avatar, skeleton, tooltip in apps/web/src/components/ui/
- [ ] T011 Initialize Fastify project in apps/api with TypeScript
- [ ] T012 Install Fastify plugins: @fastify/session, @fastify/cookie, @fastify/cors, @fastify/helmet in apps/api
- [ ] T013 Configure TypeScript strict mode in all packages (tsconfig.json)
- [ ] T014 Set up path aliases (@/components, @/lib, etc.) in tsconfig.json files
- [ ] T015 [P] Install and configure ESLint in root with TypeScript rules
- [ ] T016 [P] Install and configure Prettier in root
- [ ] T017 Configure Vite for HMR, environment variables, and API proxy in apps/web/vite.config.ts
- [ ] T018 Set up Husky for Git hooks in .husky/
- [ ] T019 Configure lint-staged for pre-commit checks in .lintstagedrc
- [ ] T020 Create .env.example for backend in apps/api/.env.example
- [ ] T021 Create .env.example for frontend in apps/web/.env.example
- [ ] T022 Update root README.md with project overview and setup instructions
- [ ] T023 Create development quickstart guide in docs/DEVELOPMENT.md
- [ ] T024 [P] Install Vitest for unit testing in all packages
- [ ] T025 [P] Install Playwright for E2E testing in apps/web
- [ ] T026 Create shared Zod schemas package structure in packages/shared/src/schemas/
- [ ] T027 Set up pnpm scripts for dev, build, test, lint in root package.json
- [ ] T028 Verify all development servers start successfully

**Test Criteria**:
- ✅ `pnpm install` completes without errors
- ✅ `pnpm dev` starts both frontend (port 3000) and backend (port 3001)
- ✅ `pnpm lint` passes with no errors
- ✅ `pnpm typecheck` passes in all packages
- ✅ Hot module replacement works in frontend
- ✅ Git hooks trigger on commit

---

## Phase 2: Foundational Services

**Goal**: Implement core services that all user stories depend on

**Duration**: Days 3-5

**Deliverables**:
- Instagram API client wrapper
- LocalStorage service
- Cache service
- Rate limit tracking
- Error handling infrastructure

### Foundational Tasks

- [ ] T029 Create Instagram API client class in apps/api/src/services/instagram.service.ts
- [ ] T030 Implement Instagram API request wrapper with error handling in apps/api/src/services/instagram.service.ts
- [ ] T031 Implement Instagram API rate limit tracking in apps/api/src/services/rate-limit.service.ts
- [ ] T032 Create cache service with TTL support in apps/api/src/services/cache.service.ts
- [ ] T033 Implement LocalStorage wrapper service in apps/web/src/services/storage.service.ts
- [ ] T034 Create typed LocalStorage schema in apps/web/src/services/storage.service.ts
- [ ] T035 [P] Create error classes for different error types in packages/shared/src/errors/
- [ ] T036 [P] Implement global error handler middleware in apps/api/src/middleware/error.middleware.ts
- [ ] T037 [P] Create React ErrorBoundary component in apps/web/src/components/ErrorBoundary.tsx
- [ ] T038 [P] Set up Pino logger configuration in apps/api/src/utils/logger.ts
- [ ] T039 [P] Create API client service for frontend in apps/web/src/services/api.service.ts
- [ ] T040 Implement request/response interceptors in apps/web/src/services/api.service.ts
- [ ] T041 Create Zustand store structure in apps/web/src/stores/
- [ ] T042 Set up React Query for data fetching in apps/web/src/lib/react-query.ts

**Test Criteria**:
- ✅ Instagram API client can make authenticated requests
- ✅ Rate limit tracking correctly counts and resets
- ✅ Cache service stores and retrieves data with TTL
- ✅ LocalStorage service persists and loads data
- ✅ Error handling catches and formats errors correctly
- ✅ API client handles network errors gracefully

---

## Phase 3: User Story 1 - Instagram Account Connection

**Goal**: Users can securely connect their Instagram Business/Creator account using OAuth

**Duration**: Days 6-8

**User Story**: As an Instagram business account manager, I want to connect my Instagram account securely, so that the tool can access my posts and comments.

**Deliverables**:
- OAuth 2.0 flow with PKCE
- Session management
- Account connection UI
- Account disconnection

### US1: Shared Schemas

- [ ] T043 [P] [US1] Define User schema in packages/shared/src/schemas/user.schema.ts
- [ ] T044 [P] [US1] Define UserPreferences schema in packages/shared/src/schemas/user.schema.ts
- [ ] T045 [P] [US1] Define InstagramAccount schema in packages/shared/src/schemas/instagram-account.schema.ts
- [ ] T046 [P] [US1] Define SyncStatus enum in packages/shared/src/schemas/instagram-account.schema.ts
- [ ] T047 [P] [US1] Export all auth-related types in packages/shared/src/index.ts

### US1: Backend - OAuth Implementation

- [ ] T048 [US1] Install oauth4webapi for OAuth 2.0 client in apps/api
- [ ] T049 [US1] Create OAuth service with PKCE support in apps/api/src/services/oauth.service.ts
- [ ] T050 [US1] Implement PKCE code challenge generation in apps/api/src/services/oauth.service.ts
- [ ] T051 [US1] Create /auth/instagram/authorize endpoint in apps/api/src/routes/auth.routes.ts
- [ ] T052 [US1] Implement state parameter generation and validation in apps/api/src/services/oauth.service.ts
- [ ] T053 [US1] Create /auth/instagram/callback endpoint in apps/api/src/routes/auth.routes.ts
- [ ] T054 [US1] Implement authorization code exchange for access token in apps/api/src/services/oauth.service.ts
- [ ] T055 [US1] Set up @fastify/session with secure configuration in apps/api/src/plugins/session.plugin.ts
- [ ] T056 [US1] Implement session storage for OAuth tokens in apps/api/src/services/session.service.ts
- [ ] T057 [US1] Create token encryption/decryption utilities in apps/api/src/utils/crypto.utils.ts
- [ ] T058 [US1] Implement token refresh logic in apps/api/src/services/oauth.service.ts
- [ ] T059 [US1] Create authentication middleware in apps/api/src/middleware/auth.middleware.ts
- [ ] T060 [US1] Create /auth/logout endpoint in apps/api/src/routes/auth.routes.ts

### US1: Backend - Account Management

- [ ] T061 [US1] Create /instagram/accounts GET endpoint in apps/api/src/routes/instagram.routes.ts
- [ ] T062 [US1] Create /instagram/accounts/:id GET endpoint in apps/api/src/routes/instagram.routes.ts
- [ ] T063 [US1] Create /instagram/accounts/:id DELETE endpoint in apps/api/src/routes/instagram.routes.ts
- [ ] T064 [US1] Implement account data storage in LocalStorage in apps/api/src/services/storage.service.ts
- [ ] T065 [US1] Implement data deletion on account disconnect in apps/api/src/services/storage.service.ts

### US1: Frontend - Auth UI

- [ ] T066 [P] [US1] Create auth store with Zustand in apps/web/src/stores/auth.store.ts
- [ ] T067 [P] [US1] Create ConnectInstagramButton component in apps/web/src/components/auth/ConnectInstagramButton.tsx
- [ ] T068 [P] [US1] Create OAuth callback handler page in apps/web/src/pages/AuthCallback.tsx
- [ ] T069 [P] [US1] Implement session persistence check on app load in apps/web/src/App.tsx
- [ ] T070 [P] [US1] Create AccountSwitcher component in apps/web/src/components/auth/AccountSwitcher.tsx
- [ ] T071 [P] [US1] Create account settings page in apps/web/src/pages/Settings.tsx
- [ ] T072 [P] [US1] Implement disconnect account confirmation dialog in apps/web/src/components/auth/DisconnectDialog.tsx
- [ ] T073 [US1] Create protected route wrapper in apps/web/src/components/auth/ProtectedRoute.tsx
- [ ] T074 [US1] Implement auth redirect logic in apps/web/src/hooks/useAuth.ts

**Test Criteria**:
- ✅ User can click "Connect Instagram" and be redirected to Instagram OAuth
- ✅ After authorization, user is redirected back to app with session
- ✅ Session persists across page refreshes
- ✅ User can view connected account details
- ✅ User can disconnect account and all data is deleted
- ✅ Protected routes redirect to login when not authenticated
- ✅ OAuth state parameter prevents CSRF attacks
- ✅ Tokens are encrypted in session storage

---

## Phase 4: User Story 2 - View Instagram Posts

**Goal**: Users can view their Instagram posts with engagement metrics

**Duration**: Days 9-11

**User Story**: As an Instagram business account manager, I want to see all my posts with engagement metrics, so that I can choose which posts to analyze.

**Deliverables**:
- Post sync from Instagram API
- Dashboard with post grid
- Post detail view
- Background job tracking

### US2: Shared Schemas

- [ ] T075 [P] [US2] Define Post schema in packages/shared/src/schemas/post.schema.ts
- [ ] T076 [P] [US2] Define MediaType enum in packages/shared/src/schemas/post.schema.ts
- [ ] T077 [P] [US2] Define SentimentSummary schema in packages/shared/src/schemas/post.schema.ts
- [ ] T078 [P] [US2] Define AnalysisJob schema in packages/shared/src/schemas/job.schema.ts
- [ ] T079 [P] [US2] Define JobType and JobStatus enums in packages/shared/src/schemas/job.schema.ts
- [ ] T080 [P] [US2] Define Pagination schema in packages/shared/src/schemas/pagination.schema.ts

### US2: Backend - Post Retrieval

- [ ] T081 [US2] Implement Instagram posts fetch with pagination in apps/api/src/services/instagram.service.ts
- [ ] T082 [US2] Create job service for background processing in apps/api/src/services/job.service.ts
- [ ] T083 [US2] Implement job queue with progress tracking in apps/api/src/services/job.service.ts
- [ ] T084 [US2] Create /instagram/accounts/:id/sync POST endpoint in apps/api/src/routes/instagram.routes.ts
- [ ] T085 [US2] Implement sync job processor in apps/api/src/services/sync.service.ts
- [ ] T086 [US2] Create /posts GET endpoint with pagination in apps/api/src/routes/posts.routes.ts
- [ ] T087 [US2] Create /posts/:id GET endpoint in apps/api/src/routes/posts.routes.ts
- [ ] T088 [US2] Implement post caching (15 min TTL) in apps/api/src/services/cache.service.ts
- [ ] T089 [US2] Create /jobs GET endpoint in apps/api/src/routes/jobs.routes.ts
- [ ] T090 [US2] Create /jobs/:id GET endpoint in apps/api/src/routes/jobs.routes.ts
- [ ] T091 [US2] Create /jobs/:id DELETE endpoint (cancel job) in apps/api/src/routes/jobs.routes.ts

### US2: Frontend - Dashboard & Posts

- [ ] T092 [P] [US2] Create posts store with Zustand in apps/web/src/stores/posts.store.ts
- [ ] T093 [P] [US2] Create jobs store with Zustand in apps/web/src/stores/jobs.store.ts
- [ ] T094 [P] [US2] Create Dashboard layout component in apps/web/src/components/layout/Dashboard.tsx
- [ ] T095 [P] [US2] Create PostList component with pagination in apps/web/src/components/posts/PostList.tsx
- [ ] T096 [P] [US2] Create PostCard component in apps/web/src/components/posts/PostCard.tsx
- [ ] T097 [P] [US2] Create PostDetail page in apps/web/src/pages/PostDetail.tsx
- [ ] T098 [P] [US2] Create JobProgressBar component in apps/web/src/components/jobs/JobProgressBar.tsx
- [ ] T099 [P] [US2] Create JobStatusBadge component in apps/web/src/components/jobs/JobStatusBadge.tsx
- [ ] T100 [US2] Implement sync trigger button in apps/web/src/components/posts/SyncButton.tsx
- [ ] T101 [US2] Implement job polling logic in apps/web/src/hooks/useJobStatus.ts
- [ ] T102 [US2] Create post sorting controls in apps/web/src/components/posts/PostSort.tsx
- [ ] T103 [US2] Implement infinite scroll for post list in apps/web/src/components/posts/PostList.tsx

**Test Criteria**:
- ✅ User can trigger post sync from dashboard
- ✅ Sync job shows progress indicator
- ✅ Posts appear in grid after sync completes
- ✅ Post cards show thumbnail, caption, and engagement metrics
- ✅ User can click post to view details
- ✅ Pagination works for accounts with 100+ posts
- ✅ Posts are cached and don't refetch unnecessarily
- ✅ User can cancel running sync job

---

## Phase 5: User Story 3 - View and Filter Comments

**Goal**: Users can view comments on posts with filtering and sorting

**Duration**: Days 12-14

**User Story**: As an Instagram business account manager, I want to see all comments on my posts with filtering options, so that I can find specific comments easily.

**Deliverables**:
- Comment fetching from Instagram API
- Comment list with filters
- Comment detail view
- Nested reply display

### US3: Shared Schemas

- [ ] T104 [P] [US3] Define Comment schema in packages/shared/src/schemas/comment.schema.ts
- [ ] T105 [P] [US3] Define Sentiment enum in packages/shared/src/schemas/comment.schema.ts

### US3: Backend - Comment Retrieval

- [ ] T106 [US3] Implement Instagram comments fetch with pagination in apps/api/src/services/instagram.service.ts
- [ ] T107 [US3] Implement nested reply handling in apps/api/src/services/instagram.service.ts
- [ ] T108 [US3] Create /posts/:id/comments GET endpoint in apps/api/src/routes/comments.routes.ts
- [ ] T109 [US3] Implement comment filtering (sentiment, priority) in apps/api/src/routes/comments.routes.ts
- [ ] T110 [US3] Implement comment sorting (date, likes, confidence) in apps/api/src/routes/comments.routes.ts
- [ ] T111 [US3] Create /comments/:id GET endpoint in apps/api/src/routes/comments.routes.ts
- [ ] T112 [US3] Implement comment caching (5 min TTL) in apps/api/src/services/cache.service.ts

### US3: Frontend - Comments Display

- [ ] T113 [P] [US3] Create comments store with Zustand in apps/web/src/stores/comments.store.ts
- [ ] T114 [P] [US3] Create CommentList component in apps/web/src/components/comments/CommentList.tsx
- [ ] T115 [P] [US3] Create CommentCard component in apps/web/src/components/comments/CommentCard.tsx
- [ ] T116 [P] [US3] Create CommentThread component for nested replies in apps/web/src/components/comments/CommentThread.tsx
- [ ] T117 [P] [US3] Create comment filter controls in apps/web/src/components/comments/CommentFilters.tsx
- [ ] T118 [P] [US3] Create comment sort controls in apps/web/src/components/comments/CommentSort.tsx
- [ ] T119 [US3] Implement comment pagination in apps/web/src/components/comments/CommentList.tsx
- [ ] T120 [US3] Create comment detail modal in apps/web/src/components/comments/CommentDetail.tsx

**Test Criteria**:
- ✅ Comments load when viewing post detail
- ✅ Comments display with avatar, username, text, and timestamp
- ✅ Nested replies show in threaded view
- ✅ Filter by sentiment works (positive/neutral/negative)
- ✅ Sort by date, likes, or confidence works
- ✅ Pagination loads more comments
- ✅ Comment detail shows full information

---

## Phase 6: User Story 4 - Sentiment Analysis

**Goal**: Users can analyze comment sentiment automatically

**Duration**: Days 15-19

**User Story**: As an Instagram business account manager, I want comments to be automatically analyzed for sentiment, so that I can quickly identify positive, neutral, and negative feedback.

**Deliverables**:
- AI SDK integration
- Sentiment analysis with Zod schemas
- Batch processing
- Sentiment visualization

### US4: Shared Schemas

- [ ] T121 [P] [US4] Define SentimentAnalysis schema in packages/shared/src/schemas/sentiment.schema.ts
- [ ] T122 [P] [US4] Define CommentIntent enum in packages/shared/src/schemas/sentiment.schema.ts
- [ ] T123 [P] [US4] Define ResponseTone enum in packages/shared/src/schemas/sentiment.schema.ts
- [ ] T124 [P] [US4] Define BatchSentiment schema in packages/shared/src/schemas/sentiment.schema.ts

### US4: Backend - Sentiment Analysis

- [ ] T125 [US4] Install Vercel AI SDK v6 and provider packages in apps/api
- [ ] T126 [US4] Configure AI SDK with environment variables in apps/api/src/config/ai.config.ts
- [ ] T127 [US4] Create sentiment service in apps/api/src/services/sentiment.service.ts
- [ ] T128 [US4] Implement single comment analysis with generateObject in apps/api/src/services/sentiment.service.ts
- [ ] T129 [US4] Implement batch comment analysis in apps/api/src/services/sentiment.service.ts
- [ ] T130 [US4] Create sentiment analysis prompt templates in apps/api/src/prompts/sentiment.prompts.ts
- [ ] T131 [US4] Implement confidence score calculation in apps/api/src/services/sentiment.service.ts
- [ ] T132 [US4] Create /posts/:id/analyze POST endpoint in apps/api/src/routes/posts.routes.ts
- [ ] T133 [US4] Create /sentiment/analyze POST endpoint (testing) in apps/api/src/routes/sentiment.routes.ts
- [ ] T134 [US4] Implement sentiment result caching (indefinite) in apps/api/src/services/cache.service.ts
- [ ] T135 [US4] Implement post sentiment summary calculation in apps/api/src/services/sentiment.service.ts

### US4: Frontend - Sentiment Display

- [ ] T136 [P] [US4] Create SentimentBadge component in apps/web/src/components/sentiment/SentimentBadge.tsx
- [ ] T137 [P] [US4] Create SentimentBreakdown component with chart in apps/web/src/components/sentiment/SentimentBreakdown.tsx
- [ ] T138 [P] [US4] Create TrendChart component in apps/web/src/components/sentiment/TrendChart.tsx
- [ ] T139 [P] [US4] Create analyze button in post detail in apps/web/src/components/posts/AnalyzeButton.tsx
- [ ] T140 [US4] Implement analysis progress display in apps/web/src/components/jobs/AnalysisProgress.tsx
- [ ] T141 [US4] Update PostCard to show sentiment summary in apps/web/src/components/posts/PostCard.tsx
- [ ] T142 [US4] Update CommentCard to show sentiment badge in apps/web/src/components/comments/CommentCard.tsx
- [ ] T143 [US4] Display confidence scores in comment detail in apps/web/src/components/comments/CommentDetail.tsx

**Test Criteria**:
- ✅ User can trigger sentiment analysis for a post
- ✅ Analysis processes 100 comments in under 10 seconds
- ✅ Sentiment badges show on comments (green/yellow/red)
- ✅ Confidence scores display with sentiment
- ✅ Post summary shows sentiment breakdown (pie chart)
- ✅ Trend chart shows sentiment over time
- ✅ Low confidence comments are flagged for review
- ✅ Analysis results are cached

---

## Phase 7: User Story 5 - Priority Detection & Manual Correction

**Goal**: Users can identify priority comments and correct sentiment errors

**Duration**: Days 20-22

**User Story**: As an Instagram business account manager, I want to see which comments need my attention and correct sentiment errors, so that I can focus on important interactions and improve accuracy.

**Deliverables**:
- Priority comment detection
- Priority feed
- Manual sentiment correction
- Correction learning

### US5: Backend - Priority & Correction

- [ ] T144 [US5] Implement priority detection logic in apps/api/src/services/priority.service.ts
- [ ] T145 [US5] Implement question detection in apps/api/src/services/priority.service.ts
- [ ] T146 [US5] Create /comments/:id/sentiment PATCH endpoint in apps/api/src/routes/comments.routes.ts
- [ ] T147 [US5] Implement sentiment correction storage in apps/api/src/services/sentiment.service.ts
- [ ] T148 [US5] Implement correction history logging in apps/api/src/services/sentiment.service.ts
- [ ] T149 [US5] Recalculate post summary on correction in apps/api/src/services/sentiment.service.ts

### US5: Frontend - Priority & Correction UI

- [ ] T150 [P] [US5] Create PriorityBadge component in apps/web/src/components/comments/PriorityBadge.tsx
- [ ] T151 [P] [US5] Create PriorityCommentsFeed component in apps/web/src/components/dashboard/PriorityFeed.tsx
- [ ] T152 [P] [US5] Create sentiment correction dropdown in apps/web/src/components/comments/SentimentCorrector.tsx
- [ ] T153 [US5] Implement correction confirmation dialog in apps/web/src/components/comments/CorrectDialog.tsx
- [ ] T154 [US5] Show "Corrected" indicator on comments in apps/web/src/components/comments/CommentCard.tsx
- [ ] T155 [US5] Update dashboard metrics on correction in apps/web/src/stores/posts.store.ts

**Test Criteria**:
- ✅ Priority comments show in dedicated feed
- ✅ Negative comments with high confidence are prioritized
- ✅ Questions are detected and prioritized
- ✅ User can click sentiment badge to correct it
- ✅ Correction updates comment immediately
- ✅ Dashboard metrics update after correction
- ✅ "Corrected" indicator shows on manually corrected comments
- ✅ Corrections are logged for learning

---

## Phase 8: User Story 6 - Response Suggestions & Posting

**Goal**: Users can get AI-generated response suggestions and post to Instagram

**Duration**: Days 23-27

**User Story**: As an Instagram business account manager, I want to get response suggestions for comments and post them after review, so that I can respond quickly while maintaining my authentic voice.

**Deliverables**:
- Response suggestion generation
- Response composer UI
- Instagram reply posting
- Response history tracking

### US6: Backend - Response Generation & Posting

- [ ] T156 [US6] Implement response suggestion with AI SDK in apps/api/src/services/response.service.ts
- [ ] T157 [US6] Create response generation prompt templates in apps/api/src/prompts/response.prompts.ts
- [ ] T158 [US6] Implement tone-based response generation in apps/api/src/services/response.service.ts
- [ ] T159 [US6] Create /comments/:id/suggest-response POST endpoint in apps/api/src/routes/comments.routes.ts
- [ ] T160 [US6] Implement Instagram reply posting in apps/api/src/services/instagram.service.ts
- [ ] T161 [US6] Create /comments/:id/respond POST endpoint in apps/api/src/routes/comments.routes.ts
- [ ] T162 [US6] Implement response history tracking in apps/api/src/services/response.service.ts
- [ ] T163 [US6] Update comment with response details in apps/api/src/services/comment.service.ts

### US6: Frontend - Response Composer

- [ ] T164 [P] [US6] Create ResponseComposer dialog component in apps/web/src/components/responses/ResponseComposer.tsx
- [ ] T165 [P] [US6] Create ResponseSuggestion component in apps/web/src/components/responses/ResponseSuggestion.tsx
- [ ] T166 [P] [US6] Create ToneSelector component in apps/web/src/components/responses/ToneSelector.tsx
- [ ] T167 [P] [US6] Create ResponsePreview component in apps/web/src/components/responses/ResponsePreview.tsx
- [ ] T168 [US6] Implement response editing in ResponseComposer in apps/web/src/components/responses/ResponseComposer.tsx
- [ ] T169 [US6] Create post confirmation dialog in apps/web/src/components/responses/ConfirmPostDialog.tsx
- [ ] T170 [US6] Show success/error toast on response post in apps/web/src/components/responses/ResponseComposer.tsx
- [ ] T171 [US6] Mark comment as "Responded" after posting in apps/web/src/stores/comments.store.ts
- [ ] T172 [US6] Add "Respond" button to CommentCard in apps/web/src/components/comments/CommentCard.tsx

**Test Criteria**:
- ✅ User can click "Respond" on a comment
- ✅ Response composer opens with AI-generated suggestion
- ✅ Multiple suggestions are provided
- ✅ User can select response tone (professional, friendly, etc.)
- ✅ User can edit suggested response
- ✅ Preview shows how response will appear
- ✅ Confirmation dialog appears before posting
- ✅ Response posts successfully to Instagram
- ✅ Comment shows "Responded" status
- ✅ Response text is saved in comment history

---

## Phase 9: User Story 7 - Response Templates

**Goal**: Users can create and use response templates

**Duration**: Days 28-30

**User Story**: As an Instagram business account manager, I want to save response templates, so that I can quickly respond to common questions and feedback.

**Deliverables**:
- Template CRUD operations
- Template library UI
- Template usage in responses
- Usage statistics

### US7: Shared Schemas

- [ ] T173 [P] [US7] Define ResponseTemplate schema in packages/shared/src/schemas/template.schema.ts

### US7: Backend - Templates

- [ ] T174 [US7] Create /templates GET endpoint in apps/api/src/routes/templates.routes.ts
- [ ] T175 [US7] Create /templates POST endpoint in apps/api/src/routes/templates.routes.ts
- [ ] T176 [US7] Create /templates/:id GET endpoint in apps/api/src/routes/templates.routes.ts
- [ ] T177 [US7] Create /templates/:id PUT endpoint in apps/api/src/routes/templates.routes.ts
- [ ] T178 [US7] Create /templates/:id DELETE endpoint in apps/api/src/routes/templates.routes.ts
- [ ] T179 [US7] Implement template placeholder parsing in apps/api/src/services/template.service.ts
- [ ] T180 [US7] Track template usage statistics in apps/api/src/services/template.service.ts

### US7: Frontend - Template Management

- [ ] T181 [P] [US7] Create templates store with Zustand in apps/web/src/stores/templates.store.ts
- [ ] T182 [P] [US7] Create TemplateList component in apps/web/src/components/templates/TemplateList.tsx
- [ ] T183 [P] [US7] Create TemplateCard component in apps/web/src/components/templates/TemplateCard.tsx
- [ ] T184 [P] [US7] Create TemplateEditor dialog in apps/web/src/components/templates/TemplateEditor.tsx
- [ ] T185 [US7] Integrate templates into ResponseComposer in apps/web/src/components/responses/ResponseComposer.tsx
- [ ] T186 [US7] Show template suggestions based on context in apps/web/src/components/responses/TemplateSuggestions.tsx
- [ ] T187 [US7] Create templates page in apps/web/src/pages/Templates.tsx
- [ ] T188 [US7] Display template usage statistics in apps/web/src/components/templates/TemplateStats.tsx

**Test Criteria**:
- ✅ User can create new response template
- ✅ Template editor supports placeholders like {name}
- ✅ Templates appear in template library
- ✅ User can edit existing template
- ✅ User can delete template
- ✅ Templates are suggested in response composer
- ✅ User can select template to use
- ✅ Placeholders are filled automatically
- ✅ Usage count increments when template is used

---

## Phase 10: Polish & Cross-Cutting Concerns

**Goal**: Polish UI, optimize performance, comprehensive testing

**Duration**: Days 31-42

**Deliverables**:
- Loading states and animations
- Error handling improvements
- Performance optimizations
- Dark mode
- Accessibility improvements
- Comprehensive testing
- Documentation

### Polish Tasks

- [ ] T189 [P] Implement Suspense boundaries for async components in apps/web/src/App.tsx
- [ ] T190 [P] Create Skeleton loading states for all data components in apps/web/src/components/ui/
- [ ] T191 [P] Add smooth transitions and animations with Tailwind in apps/web/src/styles/
- [ ] T192 [P] Implement dark mode with shadcn/ui theme system in apps/web/src/components/ThemeProvider.tsx
- [ ] T193 [P] Add ARIA labels to all interactive elements in apps/web/src/components/
- [ ] T194 [P] Implement keyboard navigation for all workflows in apps/web/src/components/
- [ ] T195 [P] Test with screen readers (NVDA/JAWS) and fix issues
- [ ] T196 [P] Ensure color contrast meets WCAG 2.1 Level AA in apps/web/src/styles/
- [ ] T197 [P] Optimize bundle size with code splitting in apps/web/vite.config.ts
- [ ] T198 [P] Implement lazy loading for routes in apps/web/src/App.tsx
- [ ] T199 [P] Add image optimization for post thumbnails in apps/web/src/components/posts/
- [ ] T200 [P] Implement virtual scrolling for large comment lists in apps/web/src/components/comments/CommentList.tsx
- [ ] T201 [P] Add request deduplication in API client in apps/web/src/services/api.service.ts
- [ ] T202 [P] Implement optimistic updates for user actions in apps/web/src/stores/
- [ ] T203 [P] Add comprehensive error messages with recovery actions in apps/web/src/components/
- [ ] T204 [P] Create error tracking service integration in apps/api/src/services/error-tracking.service.ts
- [ ] T205 [P] Implement retry logic with exponential backoff in apps/web/src/services/api.service.ts
- [ ] T206 [P] Add rate limit warning indicators in apps/web/src/components/RateLimitWarning.tsx
- [ ] T207 [P] Create API documentation with Swagger UI in apps/api/src/plugins/swagger.plugin.ts
- [ ] T208 [P] Write comprehensive README with screenshots in README.md
- [ ] T209 [P] Create user guide with common workflows in docs/USER_GUIDE.md
- [ ] T210 [P] Document deployment process in docs/DEPLOYMENT.md
- [ ] T211 [P] Create troubleshooting guide in docs/TROUBLESHOOTING.md

### Testing Tasks

- [ ] T212 [P] Write unit tests for Instagram service in apps/api/src/services/__tests__/instagram.service.test.ts
- [ ] T213 [P] Write unit tests for sentiment service in apps/api/src/services/__tests__/sentiment.service.test.ts
- [ ] T214 [P] Write unit tests for OAuth service in apps/api/src/services/__tests__/oauth.service.test.ts
- [ ] T215 [P] Write unit tests for response service in apps/api/src/services/__tests__/response.service.test.ts
- [ ] T216 [P] Write unit tests for React components in apps/web/src/components/__tests__/
- [ ] T217 [P] Write unit tests for Zustand stores in apps/web/src/stores/__tests__/
- [ ] T218 [P] Write unit tests for custom hooks in apps/web/src/hooks/__tests__/
- [ ] T219 [P] Write integration tests for API endpoints in apps/api/src/routes/__tests__/
- [ ] T220 [P] Write integration tests for Instagram API client in apps/api/src/services/__tests__/instagram.integration.test.ts
- [ ] T221 [P] Write integration tests for AI SDK in apps/api/src/services/__tests__/sentiment.integration.test.ts
- [ ] T222 Write E2E test: Connect account → View dashboard in apps/web/e2e/auth.spec.ts
- [ ] T223 Write E2E test: Sync posts → View post list in apps/web/e2e/posts.spec.ts
- [ ] T224 Write E2E test: Analyze post → View sentiment in apps/web/e2e/sentiment.spec.ts
- [ ] T225 Write E2E test: Correct sentiment → Verify update in apps/web/e2e/correction.spec.ts
- [ ] T226 Write E2E test: Generate response → Post to Instagram in apps/web/e2e/responses.spec.ts
- [ ] T227 Write E2E test: Create template → Use template in apps/web/e2e/templates.spec.ts
- [ ] T228 Run Lighthouse audit and fix performance issues
- [ ] T229 Run axe-core accessibility audit and fix issues
- [ ] T230 Run security audit with npm audit and fix vulnerabilities
- [ ] T231 Verify 80%+ test coverage across all packages

**Test Criteria**:
- ✅ All loading states show skeletons
- ✅ Animations are smooth and performant
- ✅ Dark mode works throughout app
- ✅ Keyboard navigation works for all features
- ✅ Screen readers can navigate the app
- ✅ Color contrast meets WCAG 2.1 Level AA
- ✅ Bundle size is under 500KB gzipped
- ✅ Dashboard loads in under 3 seconds
- ✅ Error messages are clear and actionable
- ✅ API documentation is complete
- ✅ User guide covers all features
- ✅ Test coverage is above 80%
- ✅ All E2E tests pass
- ✅ Lighthouse score is above 90
- ✅ No accessibility violations
- ✅ No security vulnerabilities

---

## Dependencies & Execution Order

### User Story Dependencies

```
Phase 1 (Setup) → Phase 2 (Foundational) → All User Stories can proceed

User Story Dependencies:
- US1 (Auth) → Blocks all other stories
- US2 (Posts) → Blocks US3, US4, US5, US6
- US3 (Comments) → Blocks US4, US5, US6
- US4 (Sentiment) → Blocks US5, US6
- US5 (Priority) → Independent (can run parallel with US6, US7)
- US6 (Responses) → Independent (can run parallel with US5, US7)
- US7 (Templates) → Independent (can run parallel with US5, US6)
```

### Critical Path

```
Setup → Foundational → US1 → US2 → US3 → US4 → US5/US6/US7 (parallel) → Polish
```

### Parallel Execution Opportunities

**After Phase 2 (Foundational)**:
- US1 tasks can all run in parallel (frontend + backend)

**After US1 (Auth)**:
- US2 frontend and backend can run in parallel

**After US4 (Sentiment)**:
- US5, US6, US7 can all run in parallel (independent features)

**During Polish Phase**:
- All polish tasks can run in parallel
- All testing tasks can run in parallel

---

## MVP Scope Recommendation

**Minimum Viable Product** (2-3 weeks):
- Phase 1: Setup
- Phase 2: Foundational
- Phase 3: US1 - Authentication
- Phase 4: US2 - View Posts
- Phase 5: US3 - View Comments
- Phase 6: US4 - Sentiment Analysis

**MVP Delivers**:
- ✅ Connect Instagram account
- ✅ View posts with engagement metrics
- ✅ View comments on posts
- ✅ Automatic sentiment analysis
- ✅ Sentiment visualization

**Post-MVP Enhancements**:
- US5: Priority detection and corrections
- US6: Response suggestions and posting
- US7: Response templates
- Phase 10: Polish and comprehensive testing

---

## Task Summary

**Total Tasks**: 231
**Parallelizable Tasks**: 127 (55%)

**By Phase**:
- Phase 1 (Setup): 28 tasks
- Phase 2 (Foundational): 14 tasks
- Phase 3 (US1 - Auth): 32 tasks
- Phase 4 (US2 - Posts): 29 tasks
- Phase 5 (US3 - Comments): 17 tasks
- Phase 6 (US4 - Sentiment): 28 tasks
- Phase 7 (US5 - Priority): 12 tasks
- Phase 8 (US6 - Responses): 17 tasks
- Phase 9 (US7 - Templates): 16 tasks
- Phase 10 (Polish): 43 tasks

**Estimated Timeline**:
- MVP (US1-US4): 3 weeks
- Full Feature Set (US1-US7): 5 weeks
- Polished Production Ready: 6 weeks

---

## Next Steps

1. **Review Tasks**: Confirm task breakdown aligns with requirements
2. **Prioritize MVP**: Decide if MVP scope (US1-US4) is correct
3. **Assign Tasks**: Distribute tasks to team members
4. **Begin Phase 1**: Start with project setup
5. **Track Progress**: Update checkboxes as tasks complete
6. **Iterate**: Adjust timeline based on actual velocity

**Ready to start implementation!** 🚀

Use `/speckit.implement` to begin building the project in phases.
