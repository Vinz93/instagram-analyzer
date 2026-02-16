# Quick Start Guide - Development Setup

**Feature**: Business Account Management & Comment Analysis
**Branch**: 001-business-account-management
**Date**: 2026-02-16

## Prerequisites

Before you begin, ensure you have installed:

- **Node.js** 20 LTS or higher ([Download](https://nodejs.org/))
- **pnpm** 9.x or higher (`npm install -g pnpm`)
- **Git** for version control
- **VS Code** (recommended) with extensions:
  - ESLint
  - Prettier
  - TypeScript and JavaScript Language Features
  - Tailwind CSS IntelliSense (if using Tailwind)

## Step 1: Clone and Install

```bash
# You're already on the feature branch
git status
# Should show: On branch 001-business-account-management

# Install dependencies
pnpm install

# This will install dependencies for:
# - Root workspace
# - apps/web (React frontend)
# - apps/api (Node.js backend)
# - packages/shared (Shared types and schemas)
```

## Step 2: Instagram App Setup

### Create Facebook/Instagram App

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click **"My Apps"** → **"Create App"**
3. Select **"Business"** as app type
4. Fill in app details:
   - **App Name**: Instagram Analyze Tool (Dev)
   - **App Contact Email**: Your email
   - **Business Account**: Select or create one

### Add Instagram Basic Display

1. In your app dashboard, click **"Add Product"**
2. Find **"Instagram Basic Display"** and click **"Set Up"**
3. Click **"Create New App"**
4. Fill in:
   - **Display Name**: Instagram Analyze Tool
   - **OAuth Redirect URIs**: `http://localhost:3000/api/v1/auth/instagram/callback`
   - **Deauthorize Callback URL**: `http://localhost:3000/api/v1/auth/instagram/deauthorize`
   - **Data Deletion Request URL**: `http://localhost:3000/api/v1/auth/instagram/delete`

5. Save changes and note:
   - **Instagram App ID**
   - **Instagram App Secret**
   - **Client OAuth Token** (if needed for testing)

### Configure Permissions

For MVP, you need:
- `instagram_business_basic` - Read basic account info
- `instagram_business_manage_comments` - Read and reply to comments

## Step 3: Environment Configuration

Create environment files for both frontend and backend:

### Backend Environment (`apps/api/.env`)

```bash
# Copy the example file
cp apps/api/.env.example apps/api/.env

# Edit apps/api/.env
```

```env
# Server Configuration
NODE_ENV=development
PORT=3001
API_BASE_URL=http://localhost:3001

# Instagram OAuth
INSTAGRAM_APP_ID=your_instagram_app_id_here
INSTAGRAM_APP_SECRET=your_instagram_app_secret_here
INSTAGRAM_REDIRECT_URI=http://localhost:3000/api/v1/auth/instagram/callback

# Session
SESSION_SECRET=generate_random_string_here_min_32_chars

# AI Configuration (choose one provider)
# OpenAI
OPENAI_API_KEY=your_openai_api_key_here

# OR Anthropic
# ANTHROPIC_API_KEY=your_anthropic_api_key_here

# OR Google
# GOOGLE_GENERATIVE_AI_API_KEY=your_google_api_key_here

# AI Model Selection
AI_PROVIDER=openai
AI_MODEL=gpt-4-turbo

# Rate Limiting
RATE_LIMIT_WINDOW_MS=3600000
RATE_LIMIT_MAX_REQUESTS=200

# CORS
CORS_ORIGIN=http://localhost:3000

# Logging
LOG_LEVEL=debug
```

### Frontend Environment (`apps/web/.env`)

```bash
# Copy the example file
cp apps/web/.env.example apps/web/.env

# Edit apps/web/.env
```

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3001/api/v1

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_WEBHOOKS=false

# Development
VITE_DEV_MODE=true
```

### Generate Session Secret

```bash
# Generate a secure random string for SESSION_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Step 4: Project Structure

The project uses a monorepo structure:

```
instagram-analyze-tool/
├── apps/
│   ├── web/                    # React 19 + TypeScript + Vite
│   │   ├── src/
│   │   │   ├── components/     # React components
│   │   │   ├── hooks/          # Custom React hooks
│   │   │   ├── services/       # API client services
│   │   │   ├── stores/         # State management (Zustand)
│   │   │   ├── types/          # Frontend-specific types
│   │   │   ├── utils/          # Utility functions
│   │   │   ├── App.tsx         # Root component
│   │   │   └── main.tsx        # Entry point
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   └── tsconfig.json
│   │
│   └── api/                    # Node.js 20 + Fastify + TypeScript
│       ├── src/
│       │   ├── routes/         # Fastify route handlers
│       │   ├── services/       # Business logic
│       │   │   ├── instagram.service.ts
│       │   │   ├── sentiment.service.ts
│       │   │   └── storage.service.ts
│       │   ├── plugins/        # Fastify plugins
│       │   ├── types/          # Backend-specific types
│       │   ├── utils/          # Utility functions
│       │   └── index.ts        # Entry point
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   └── shared/                 # Shared code
│       ├── src/
│       │   ├── schemas/        # Zod schemas
│       │   │   ├── comment.schema.ts
│       │   │   ├── post.schema.ts
│       │   │   ├── sentiment.schema.ts
│       │   │   └── index.ts
│       │   └── types/          # Shared TypeScript types
│       ├── package.json
│       └── tsconfig.json
│
├── specs/                      # Feature specifications
├── .specify/                   # Project governance
├── package.json                # Root package.json (workspace config)
├── pnpm-workspace.yaml         # pnpm workspace configuration
└── turbo.json                  # Turborepo config (optional)
```

## Step 5: Set Up shadcn/ui

The project uses shadcn/ui for UI components:

```bash
# Navigate to frontend
cd apps/web

# Initialize shadcn/ui (follow prompts)
npx shadcn@latest init

# Prompts will ask:
# - Style: Default
# - Base color: Slate
# - CSS variables: Yes
# - Tailwind config: Yes
# - Import alias: @/components

# Add core components
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add badge
npx shadcn@latest add dialog
npx shadcn@latest add form
npx shadcn@latest add input
npx shadcn@latest add table
npx shadcn@latest add chart
npx shadcn@latest add toast
npx shadcn@latest add progress
npx shadcn@latest add tabs
npx shadcn@latest add dropdown-menu
npx shadcn@latest add avatar
npx shadcn@latest add skeleton
npx shadcn@latest add tooltip

cd ../..
```

## Step 6: Install AI SDK

The project uses Vercel AI SDK v6 for sentiment analysis:

```bash
# Install AI SDK in the backend
cd apps/api
pnpm add ai @ai-sdk/openai zod

# If using other providers:
# pnpm add @ai-sdk/anthropic
# pnpm add @ai-sdk/google

cd ../..
```

## Step 7: Run Development Servers

### Option 1: Run All Services (Recommended)

```bash
# From project root, run both frontend and backend
pnpm dev

# This runs:
# - Frontend on http://localhost:3000
# - Backend on http://localhost:3001
```

### Option 2: Run Services Separately

**Terminal 1 - Backend**:
```bash
cd apps/api
pnpm dev

# Backend runs on http://localhost:3001
# API available at http://localhost:3001/api/v1
```

**Terminal 2 - Frontend**:
```bash
cd apps/web
pnpm dev

# Frontend runs on http://localhost:3000
# Opens automatically in browser
```

## Step 8: Verify Installation

### Check Backend Health

```bash
curl http://localhost:3001/api/v1/health

# Expected response:
# {"status":"ok","timestamp":"2026-02-16T..."}
```

### Check Frontend

Open browser to `http://localhost:3000`

You should see the landing page with "Connect Instagram Account" button.

## Step 9: Test Instagram OAuth Flow

1. Click **"Connect Instagram Account"**
2. You'll be redirected to Instagram authorization page
3. Log in with your Instagram Business/Creator account
4. Authorize the app
5. You'll be redirected back to the dashboard
6. Dashboard should show "Syncing posts..." with progress indicator

## Development Workflow

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage

# Run E2E tests (Playwright)
pnpm test:e2e
```

### Type Checking

```bash
# Check types across all packages
pnpm typecheck

# Check types for specific package
cd apps/web && pnpm typecheck
cd apps/api && pnpm typecheck
```

### Linting and Formatting

```bash
# Lint all code
pnpm lint

# Fix linting issues
pnpm lint:fix

# Format code with Prettier
pnpm format

# Check formatting
pnpm format:check
```

### Building for Production

```bash
# Build all packages
pnpm build

# Build specific package
cd apps/web && pnpm build
cd apps/api && pnpm build
```

## Key Development Files

### Frontend Entry Point

`apps/web/src/main.tsx` - React application entry point

### Backend Entry Point

`apps/api/src/index.ts` - Fastify server entry point

### Shared Schemas

`packages/shared/src/schemas/` - Zod schemas used by both frontend and backend

### API Routes

`apps/api/src/routes/` - Fastify route definitions matching OpenAPI spec

## Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9

# Kill process on port 3001 (backend)
lsof -ti:3001 | xargs kill -9
```

### Instagram OAuth Errors

**Error**: "Redirect URI mismatch"
- **Fix**: Ensure redirect URI in Facebook Developer Console exactly matches: `http://localhost:3000/api/v1/auth/instagram/callback`

**Error**: "Invalid client_id"
- **Fix**: Double-check `INSTAGRAM_APP_ID` in `apps/api/.env`

**Error**: "Permissions not granted"
- **Fix**: Ensure your Instagram account is a Business or Creator account. Personal accounts won't work.

### AI SDK Errors

**Error**: "Invalid API key"
- **Fix**: Check your `OPENAI_API_KEY` (or other provider key) in `apps/api/.env`

**Error**: "Model not found"
- **Fix**: Ensure `AI_MODEL` in `.env` matches available models for your provider

### LocalStorage Quota Exceeded

**Error**: "QuotaExceededError"
- **Fix**: Clear browser LocalStorage:
  ```javascript
  // In browser console
  localStorage.clear()
  ```

### TypeScript Errors

**Error**: "Cannot find module '@instagram-analyze/shared'"
- **Fix**: Build shared package first:
  ```bash
  cd packages/shared && pnpm build
  ```

## Next Steps

1. **Connect Instagram Account**: Test OAuth flow
2. **Fetch Posts**: Verify Instagram API integration
3. **Analyze Comments**: Test sentiment analysis with AI SDK
4. **Review Dashboard**: Check data visualization
5. **Test Response Flow**: Try suggesting and posting responses

## Useful Commands

```bash
# Clean all node_modules and reinstall
pnpm clean && pnpm install

# Update all dependencies
pnpm update

# Check for outdated dependencies
pnpm outdated

# Add dependency to specific package
cd apps/web && pnpm add <package>
cd apps/api && pnpm add <package>

# Add dev dependency
pnpm add -D <package>

# Remove dependency
pnpm remove <package>
```

## Development Tools

### Recommended VS Code Extensions

- **ESLint** (`dbaeumer.vscode-eslint`)
- **Prettier** (`esbenp.prettier-vscode`)
- **TypeScript** (built-in)
- **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`) - **Required for shadcn/ui**
- **REST Client** (`humao.rest-client`) - Test API endpoints
- **Error Lens** (`usernamehw.errorlens`) - Inline error display
- **PostCSS Language Support** (`csstools.postcss`) - For Tailwind

### VS Code Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true
}
```

### Browser DevTools

- **React DevTools**: Install browser extension for React component inspection
- **Redux DevTools**: If using Redux (optional)
- **Network Tab**: Monitor API calls and Instagram API requests

## API Testing

### Using REST Client (VS Code Extension)

Create `apps/api/test.http`:

```http
### Health Check
GET http://localhost:3001/api/v1/health

### List Instagram Accounts
GET http://localhost:3001/api/v1/instagram/accounts
Cookie: session_id=your_session_id_here

### Get Posts
GET http://localhost:3001/api/v1/instagram/accounts/{{accountId}}/posts
Cookie: session_id=your_session_id_here

### Analyze Post
POST http://localhost:3001/api/v1/posts/{{postId}}/analyze
Content-Type: application/json
Cookie: session_id=your_session_id_here

{
  "reanalyze": false
}
```

### Using cURL

```bash
# Health check
curl http://localhost:3001/api/v1/health

# List accounts (with session cookie)
curl -b "session_id=your_session" http://localhost:3001/api/v1/instagram/accounts

# Analyze post
curl -X POST \
  -H "Content-Type: application/json" \
  -b "session_id=your_session" \
  -d '{"reanalyze":false}' \
  http://localhost:3001/api/v1/posts/{postId}/analyze
```

## Resources

- [Instagram Platform Documentation](https://developers.facebook.com/docs/instagram-platform)
- [Vercel AI SDK Documentation](https://sdk.vercel.ai/docs)
- [React 19 Documentation](https://react.dev/)
- [Zod Documentation](https://zod.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Fastify Documentation](https://fastify.dev/)
- [shadcn/ui Documentation](https://ui.shadcn.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Support

For issues or questions:
1. Check this quickstart guide
2. Review the [research.md](./research.md) for technical decisions
3. Check the [data-model.md](./data-model.md) for data structures
4. Review the [API spec](./contracts/api-spec.yaml) for endpoint details
5. Open an issue on GitHub (when repository is set up)

## Constitutional Compliance

This development setup aligns with all six constitutional principles:

- ✅ **Privacy & Data Protection**: OAuth implementation, no plain-text credentials
- ✅ **Accurate & Transparent Analysis**: AI SDK with Zod validation
- ✅ **Actionable Insights**: Dashboard with visual analytics
- ✅ **Intelligent Response Assistance**: Manual approval workflow
- ✅ **Performance & Scalability**: Efficient architecture, caching strategy
- ✅ **Extensibility & Maintainability**: Modular structure, TypeScript, tests

Happy coding! 🚀
