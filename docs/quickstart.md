# Quick Start Guide - Instagram Analyze Tool

## Prerequisites

Before you begin, ensure you have:

1. **Node.js** (v16 or higher) installed
2. **Instagram Business or Creator Account**
3. **Facebook Developer Account** with Instagram Graph API access
4. **Database** (PostgreSQL recommended)
5. **Sentiment Analysis API Key** (OpenAI, Google Cloud NLP, or AWS Comprehend)

## Step 1: Instagram API Setup

### Create a Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click "My Apps" → "Create App"
3. Select "Business" as the app type
4. Fill in app details and create the app

### Configure Instagram Basic Display

1. In your app dashboard, add "Instagram Basic Display" product
2. Create a new Instagram App
3. Add OAuth Redirect URI: `http://localhost:3000/auth/callback`
4. Note your **App ID** and **App Secret**

### Get Instagram Graph API Access

1. Add "Instagram Graph API" product to your app
2. Configure permissions: `instagram_basic`, `instagram_manage_comments`, `instagram_manage_insights`
3. Submit for app review if needed (for production use)

## Step 2: Project Setup

### Clone and Install

```bash
# Clone the repository
git clone https://github.com/yourusername/instagram-analyze-tool.git
cd instagram-analyze-tool

# Install dependencies
npm install
```

### Configure Environment

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your credentials
nano .env
```

Update the following values in `.env`:

```
INSTAGRAM_APP_ID=your_app_id_here
INSTAGRAM_APP_SECRET=your_app_secret_here
INSTAGRAM_REDIRECT_URI=http://localhost:3000/auth/callback
DATABASE_URL=postgresql://user:password@localhost:5432/instagram_analyze
SENTIMENT_API_KEY=your_sentiment_api_key_here
SESSION_SECRET=generate_a_random_string_here
ENCRYPTION_KEY=generate_another_random_string_here
```

### Database Setup

```bash
# Create the database
createdb instagram_analyze

# Run migrations (once implemented)
npm run migrate
```

## Step 3: Run the Application

### Development Mode

```bash
npm run dev
```

The application will start at `http://localhost:3000`

### Production Mode

```bash
# Build the application
npm run build

# Start the production server
npm start
```

## Step 4: First Login

1. Navigate to `http://localhost:3000`
2. Click "Connect Instagram Account"
3. Authorize the application with your Instagram account
4. You'll be redirected back to the dashboard

## Step 5: Analyze Your First Post

1. On the dashboard, you'll see your recent Instagram posts
2. Click on a post to view detailed analytics
3. The system will fetch comments and perform sentiment analysis
4. View the sentiment breakdown (positive/neutral/negative)
5. Explore engagement metrics and trends

## Step 6: Respond to Comments

1. In the post detail view, filter comments by sentiment
2. Click on a comment that needs a response
3. Review the AI-suggested response
4. Customize the response to match your voice
5. Preview and approve before posting

## Troubleshooting

### Authentication Issues

**Problem**: "Invalid OAuth credentials"
- **Solution**: Verify your `INSTAGRAM_APP_ID` and `INSTAGRAM_APP_SECRET` in `.env`
- **Solution**: Ensure the redirect URI matches exactly in both Facebook Developer Console and `.env`

### API Rate Limit Errors

**Problem**: "Instagram API rate limit exceeded"
- **Solution**: The app respects Instagram's 200 calls/hour limit. Wait for the rate limit to reset.
- **Solution**: Enable caching to reduce API calls (check `ENABLE_CACHE=true` in `.env`)

### Sentiment Analysis Errors

**Problem**: "Sentiment API error"
- **Solution**: Verify your `SENTIMENT_API_KEY` is valid
- **Solution**: Check your API provider's quota and billing status
- **Solution**: Ensure `SENTIMENT_API_PROVIDER` matches your chosen service (openai/google/aws)

### Database Connection Issues

**Problem**: "Cannot connect to database"
- **Solution**: Verify PostgreSQL is running: `pg_isready`
- **Solution**: Check `DATABASE_URL` format: `postgresql://user:password@host:port/database`
- **Solution**: Ensure the database exists: `createdb instagram_analyze`

## Next Steps

- Read the [Project Constitution](.specify/memory/constitution.md) to understand development principles
- Explore the [API Documentation](./api-documentation.md) (coming soon)
- Check out the [Architecture Overview](./architecture.md) (coming soon)
- Review [Contributing Guidelines](../README.md#contributing)

## Getting Help

- **Issues**: Open an issue on GitHub
- **Questions**: Check existing issues or start a discussion
- **Security**: Report security vulnerabilities privately to the maintainers

## Constitutional Compliance

This quick start guide aligns with the following constitutional principles:

- **Privacy & Data Protection First**: OAuth authentication, encrypted credentials
- **Accurate & Transparent Sentiment Analysis**: Clear setup of sentiment API
- **Performance & Scalability**: Caching configuration, rate limit awareness
- **Extensibility & Maintainability**: Clear documentation, modular setup

For more details, see the [Project Constitution](.specify/memory/constitution.md).
