import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3001'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  
  // Security
  COOKIE_SECRET: z.string().min(32).default('development-secret-change-in-production-32-chars'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  
  // Instagram OAuth
  INSTAGRAM_CLIENT_ID: z.string().optional(),
  INSTAGRAM_CLIENT_SECRET: z.string().optional(),
  INSTAGRAM_REDIRECT_URI: z.string().default('http://localhost:5173/auth/callback'),
  
  // AI Configuration
  OPENAI_API_KEY: z.string().optional(),
  AI_MODEL: z.string().default('gpt-4o-mini'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const config = {
  nodeEnv: parsed.data.NODE_ENV,
  port: parsed.data.PORT,
  logLevel: parsed.data.LOG_LEVEL,
  cookieSecret: parsed.data.COOKIE_SECRET,
  corsOrigin: parsed.data.CORS_ORIGIN,
  instagram: {
    clientId: parsed.data.INSTAGRAM_CLIENT_ID,
    clientSecret: parsed.data.INSTAGRAM_CLIENT_SECRET,
    redirectUri: parsed.data.INSTAGRAM_REDIRECT_URI,
  },
  ai: {
    apiKey: parsed.data.OPENAI_API_KEY,
    model: parsed.data.AI_MODEL,
  },
} as const;

export type Config = typeof config;
