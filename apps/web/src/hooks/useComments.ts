import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores';

export function useComments(postId: string, limit = 50) {
  const { isAuthenticated } = useAuthStore();

  return useInfiniteQuery({
    queryKey: ['comments', postId],
    queryFn: ({ pageParam }) => api.getComments(postId, { limit, after: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.paging?.cursors?.after,
    enabled: isAuthenticated && !!postId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useReplyToComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, message }: { commentId: string; message: string }) =>
      api.replyToComment(commentId, message),
    onSuccess: () => {
      // Invalidate comments query to refetch
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
}

export function useHideComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => api.hideComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => api.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });
}
