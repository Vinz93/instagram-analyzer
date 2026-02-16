import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores';

export function useAccounts() {
  const { isAuthenticated, setAccounts } = useAuthStore();

  return useQuery({
    queryKey: ['accounts'],
    queryFn: async () => {
      const { accounts } = await api.getAccounts();
      setAccounts(accounts);
      return accounts;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAccount(accountId: string) {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ['account', accountId],
    queryFn: () => api.getAccount(accountId),
    enabled: isAuthenticated && !!accountId,
  });
}

export function useConnectInstagram() {
  const queryClient = useQueryClient();
  const { setAuth, setAccounts } = useAuthStore();

  const getAuthUrl = useMutation({
    mutationFn: api.getAuthUrl,
    onSuccess: (data) => {
      // Redirect to Instagram OAuth
      window.location.href = data.url;
    },
  });

  const exchangeCode = useMutation({
    mutationFn: (code: string) => api.exchangeCode(code),
    onSuccess: async (data) => {
      setAuth(data.accessToken, data.expiresIn);
      // Fetch accounts after authentication
      const { accounts } = await api.getAccounts();
      setAccounts(accounts);
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });

  return { getAuthUrl, exchangeCode };
}
