// Re-export all schema types
export type {
  UserAccount,
  InstagramAccount,
  Post,
  Comment,
  Sentiment,
  CommentFlag,
  ResponseTemplate,
  AnalysisJob,
  AnalysisStatus,
  Pagination,
  ApiError,
} from '../schemas/index.js';

// ============================================
// Additional Types
// ============================================

// Dashboard Statistics
export interface DashboardStats {
  totalPosts: number;
  totalComments: number;
  analyzedComments: number;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  engagementRate: number;
  commentsNeedingResponse: number;
  topTopics: Array<{ topic: string; count: number }>;
  recentActivity: Array<{
    type: 'comment' | 'response' | 'analysis';
    timestamp: string;
    details: string;
  }>;
}

// Sentiment Trend Data
export interface SentimentTrend {
  date: string;
  positive: number;
  neutral: number;
  negative: number;
  total: number;
}

// Comment Filter Options
export interface CommentFilters {
  sentiment?: ('POSITIVE' | 'NEUTRAL' | 'NEGATIVE')[];
  flags?: string[];
  requiresResponse?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
  search?: string;
  sortBy?: 'timestamp' | 'likeCount' | 'sentiment';
  sortOrder?: 'asc' | 'desc';
}

// Response Suggestion
export interface ResponseSuggestion {
  text: string;
  tone: 'friendly' | 'professional' | 'apologetic' | 'grateful';
}

// Analysis Request
export interface AnalysisRequest {
  postId: string;
  comments: Array<{
    id: string;
    text: string;
    username: string;
  }>;
  postCaption?: string;
}

// Analysis Result (from AI)
export interface AnalysisResult {
  comments: Array<{
    id: string;
    sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
    confidence: number;
    topics: string[];
    requiresResponse: boolean;
    suggestedResponseTone?: 'friendly' | 'professional' | 'apologetic' | 'grateful';
    flags: Array<'spam' | 'offensive' | 'question' | 'complaint' | 'praise' | 'suggestion'>;
  }>;
  summary: {
    totalComments: number;
    positiveCount: number;
    neutralCount: number;
    negativeCount: number;
    averageConfidence: number;
    topTopics: string[];
    commentsNeedingResponse: number;
  };
}

// OAuth State
export interface OAuthState {
  state: string;
  codeVerifier?: string;
  redirectUri: string;
  createdAt: number;
}

// Local Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'instagram_access_token',
  TOKEN_EXPIRES_AT: 'instagram_token_expires_at',
  USER_ID: 'user_id',
  ACCOUNTS: 'instagram_accounts',
  ANALYSIS_CACHE: 'analysis_cache',
  TEMPLATES: 'response_templates',
  SETTINGS: 'user_settings',
  OAUTH_STATE: 'oauth_state',
} as const;

export type StorageKey = typeof STORAGE_KEYS[keyof typeof STORAGE_KEYS];
