# Instagram Analyze Tool

AI-powered Instagram comment analysis and engagement management for business accounts.

## Features

- 📊 **Engagement Analytics**: Deep dive into post performance with comprehensive metrics
- 💬 **Comment Analysis**: AI-powered sentiment analysis (positive, neutral, negative)
- ✨ **Smart Responses**: Get AI-generated response suggestions that maintain your authentic voice
- 🔐 **Secure Authentication**: OAuth 2.0 with Instagram's official API
- 📱 **Modern UI**: Beautiful, responsive interface built with React and Tailwind CSS

## Tech Stack

### Frontend
- **Framework**: React 19 + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand + TanStack Query
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js
- **Framework**: Fastify
- **AI Integration**: Vercel AI SDK v3 (OpenAI)
- **Validation**: Zod

### Shared
- **Package Manager**: pnpm (monorepo)
- **Type Safety**: TypeScript with shared schemas

## Prerequisites

- Node.js >= 20.0.0
- pnpm >= 9.0.0
- Instagram Business Account
- Facebook Developer App (with Instagram API access)
- OpenAI API key (for AI features)

## Getting Started

### 1. Clone and Install

```bash
git clone <repository-url>
cd instagram-analyze-tool
pnpm install
```

### 2. Environment Setup

Create environment files based on the examples:

```bash
# Backend environment
cp apps/api/.env.example apps/api/.env
```

Required environment variables:

```env
# Server
PORT=3001
NODE_ENV=development

# Instagram OAuth
INSTAGRAM_CLIENT_ID=your_client_id
INSTAGRAM_CLIENT_SECRET=your_client_secret
INSTAGRAM_REDIRECT_URI=http://localhost:3000/auth/callback

# AI
OPENAI_API_KEY=your_openai_api_key
AI_MODEL=gpt-4o-mini

# Security
COOKIE_SECRET=your-32-character-secret-key-here
```

### 3. Instagram App Setup

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app or use an existing one
3. Add Instagram Basic Display and Instagram Graph API products
4. Configure OAuth redirect URIs
5. Copy your Client ID and Client Secret to `.env`

### 4. Run Development Servers

```bash
# Run both frontend and backend
pnpm dev

# Or run individually
pnpm dev:web   # Frontend on http://localhost:3000
pnpm dev:api   # Backend on http://localhost:3001
```

## Project Structure

```
instagram-analyze-tool/
├── apps/
│   ├── web/                 # React frontend
│   │   ├── src/
│   │   │   ├── components/  # UI components
│   │   │   ├── hooks/       # React Query hooks
│   │   │   ├── pages/       # Page components
│   │   │   ├── services/    # API client
│   │   │   ├── stores/      # Zustand stores
│   │   │   └── lib/         # Utilities
│   │   └── ...
│   └── api/                 # Fastify backend
│       └── src/
│           ├── routes/      # API routes
│           ├── services/    # Business logic
│           ├── config/      # Configuration
│           └── ...
├── packages/
│   └── shared/              # Shared types & schemas
│       └── src/
│           ├── schemas/     # Zod schemas
│           ├── types/       # TypeScript types
│           └── errors/      # Error classes
├── specs/                   # Feature specifications
└── .specify/                # Project governance
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all development servers |
| `pnpm build` | Build all packages |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format with Prettier |
| `pnpm test` | Run tests |
| `pnpm typecheck` | TypeScript type checking |

## API Documentation

When running the development server, API documentation is available at:
- Swagger UI: http://localhost:3001/documentation

## Documentation

- [Instagram API Setup Guide](docs/instagram-api-setup.md) - Step-by-step instructions to configure the Meta App.

## Key Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/instagram/url` | GET | Get OAuth URL |
| `/api/auth/instagram/callback` | POST | Exchange code for token |
| `/api/accounts` | GET | List connected accounts |
| `/api/posts` | GET | Get posts for an account |
| `/api/comments` | GET | Get comments for a post |
| `/api/analysis/posts/:id` | POST | Analyze post comments |
| `/api/analysis/comments/:id/suggest-response` | POST | Get AI response suggestions |

## Constitutional Principles

This project follows a constitutional governance model. Key principles:

1. **Privacy & Data Protection First**
2. **Accurate & Transparent Sentiment Analysis**
3. **Actionable Insights Over Raw Data**
4. **Intelligent Response Assistance** (never auto-posts)
5. **Performance & Scalability**
6. **Extensibility & Maintainability**

See [.specify/memory/constitution.md](.specify/memory/constitution.md) for details.

## Contributing

1. Create a feature branch
2. Follow the specification process in `specs/`
3. Write tests for new functionality
4. Ensure all checks pass
5. Submit a pull request

## License

ISC
