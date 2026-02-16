import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AnalysisResult, Comment } from '@instagram-analyze/shared';

interface CommentWithAnalysis extends Comment {
  analysisId?: string;
}

interface AnalysisCache {
  [postId: string]: {
    result: AnalysisResult;
    timestamp: number;
    comments: CommentWithAnalysis[];
  };
}

interface SentimentCorrection {
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  correctedAt: string;
}

interface AnalysisState {
  cache: AnalysisCache;
  corrections: Record<string, SentimentCorrection>;
  isAnalyzing: boolean;
  currentPostId: string | null;
  error: string | null;

  // Actions
  setAnalysisResult: (postId: string, result: AnalysisResult, comments: CommentWithAnalysis[]) => void;
  getAnalysisResult: (postId: string) => { result: AnalysisResult; comments: CommentWithAnalysis[] } | null;
  setCorrectedSentiment: (commentId: string, sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE') => void;
  getCorrectedSentiment: (commentId: string) => 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | null;
  setAnalyzing: (isAnalyzing: boolean, postId?: string | null) => void;
  setError: (error: string | null) => void;
  clearCache: () => void;
  clearPostCache: (postId: string) => void;
}

const CACHE_EXPIRY = 60 * 60 * 1000; // 1 hour

export const useAnalysisStore = create<AnalysisState>()(
  persist(
    (set, get) => ({
      cache: {},
      corrections: {},
      isAnalyzing: false,
      currentPostId: null,
      error: null,

      setAnalysisResult: (postId, result, comments) => {
        set((state) => ({
          cache: {
            ...state.cache,
            [postId]: {
              result,
              comments,
              timestamp: Date.now(),
            },
          },
          isAnalyzing: false,
          currentPostId: null,
          error: null,
        }));
      },

      getAnalysisResult: (postId) => {
        const { cache } = get();
        const entry = cache[postId];

        if (!entry) return null;

        // Check if cache is expired
        if (Date.now() - entry.timestamp > CACHE_EXPIRY) {
          // Remove expired entry
          set((state) => {
            const newCache = { ...state.cache };
            delete newCache[postId];
            return { cache: newCache };
          });
          return null;
        }

        return { result: entry.result, comments: entry.comments };
      },

      setCorrectedSentiment: (commentId, sentiment) => {
        set((state) => ({
          corrections: {
            ...state.corrections,
            [commentId]: {
              sentiment,
              correctedAt: new Date().toISOString(),
            },
          },
        }));
      },

      getCorrectedSentiment: (commentId) => {
        const { corrections } = get();
        return corrections[commentId]?.sentiment || null;
      },

      setAnalyzing: (isAnalyzing, postId = null) => {
        set({ isAnalyzing, currentPostId: postId });
      },

      setError: (error) => {
        set({ error, isAnalyzing: false, currentPostId: null });
      },

      clearCache: () => {
        set({ cache: {}, corrections: {} });
      },

      clearPostCache: (postId) => {
        set((state) => {
          const newCache = { ...state.cache };
          delete newCache[postId];
          return { cache: newCache };
        });
      },
    }),
    {
      name: 'analysis-storage',
      partialize: (state) => ({
        cache: state.cache,
        corrections: state.corrections,
      }),
    }
  )
);
