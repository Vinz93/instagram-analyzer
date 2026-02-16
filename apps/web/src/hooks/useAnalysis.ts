import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAnalysisStore } from '@/stores';
import type { Comment } from '@instagram-analyze/shared';

export function useAnalyzePost() {
  const { setAnalysisResult, setAnalyzing, setError } = useAnalysisStore();

  return useMutation({
    mutationFn: async ({
      postId,
      comments,
      postCaption,
    }: {
      postId: string;
      comments: Comment[];
      postCaption?: string;
    }) => {
      setAnalyzing(true, postId);
      const simplifiedComments = comments.map((c) => ({
        id: c.id,
        text: c.text,
        username: c.username,
      }));
      return api.analyzePost(postId, simplifiedComments, postCaption);
    },
    onSuccess: (result, { postId, comments }) => {
      // Merge analysis results with comments
      const analyzedComments = comments.map((comment) => {
        const analysis = result.comments.find((a) => a.id === comment.id);
        return {
          ...comment,
          sentiment: analysis?.sentiment,
          confidence: analysis?.confidence,
          topics: analysis?.topics || [],
          flags: analysis?.flags || [],
          requiresResponse: analysis?.requiresResponse || false,
          suggestedResponseTone: analysis?.suggestedResponseTone,
        };
      });
      setAnalysisResult(postId, result, analyzedComments);
    },
    onError: (error) => {
      setError(error instanceof Error ? error.message : 'Analysis failed');
    },
  });
}

export function useSuggestResponse() {
  return useMutation({
    mutationFn: ({
      commentId,
      commentText,
      commentUsername,
      postCaption,
      tone,
      accountVoice,
    }: {
      commentId: string;
      commentText: string;
      commentUsername: string;
      postCaption?: string;
      tone?: 'friendly' | 'professional' | 'apologetic' | 'grateful';
      accountVoice?: string;
    }) =>
      api.suggestResponse(commentId, {
        commentText,
        commentUsername,
        postCaption,
        tone,
        accountVoice,
      }),
  });
}

export function useUpdateSentiment() {
  const { setCorrectedSentiment } = useAnalysisStore();

  return useMutation({
    mutationFn: ({
      commentId,
      sentiment,
    }: {
      commentId: string;
      sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
    }) => api.updateSentiment(commentId, sentiment),
    onSuccess: (_, { commentId, sentiment }) => {
      setCorrectedSentiment(commentId, sentiment);
    },
  });
}

export function useAnalysisCache(postId: string) {
  const { getAnalysisResult } = useAnalysisStore();
  
  return useQuery({
    queryKey: ['analysis-cache', postId],
    queryFn: () => {
      const cached = getAnalysisResult(postId);
      if (cached) return cached;
      throw new Error('No cached analysis');
    },
    retry: false,
    staleTime: Infinity,
  });
}
