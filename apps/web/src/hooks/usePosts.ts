import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores';

export function usePosts(accountId: string, limit = 25) {
  const { isAuthenticated } = useAuthStore();

  return useInfiniteQuery({
    queryKey: ['posts', accountId],
    queryFn: ({ pageParam }) => api.getPosts(accountId, { limit, after: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.paging?.cursors?.after,
    enabled: isAuthenticated && !!accountId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function usePost(postId: string) {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ['post', postId],
    queryFn: () => api.getPost(postId),
    enabled: isAuthenticated && !!postId,
  });
}
