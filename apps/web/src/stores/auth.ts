import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { InstagramAccount } from '@instagram-analyze/shared';

interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  tokenExpiresAt: number | null;
  accounts: InstagramAccount[];
  selectedAccountId: string | null;
  
  // Actions
  setAuth: (token: string, expiresIn: number) => void;
  setAccounts: (accounts: InstagramAccount[]) => void;
  selectAccount: (accountId: string) => void;
  logout: () => void;
  isTokenValid: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      accessToken: null,
      tokenExpiresAt: null,
      accounts: [],
      selectedAccountId: null,

      setAuth: (token, expiresIn) => {
        const expiresAt = Date.now() + expiresIn * 1000;
        set({
          isAuthenticated: true,
          accessToken: token,
          tokenExpiresAt: expiresAt,
        });
      },

      setAccounts: (accounts) => {
        set({ accounts });
        // Auto-select first account if none selected
        const current = get();
        if (!current.selectedAccountId && accounts.length > 0) {
          set({ selectedAccountId: accounts[0].id });
        }
      },

      selectAccount: (accountId) => {
        set({ selectedAccountId: accountId });
      },

      logout: () => {
        set({
          isAuthenticated: false,
          accessToken: null,
          tokenExpiresAt: null,
          accounts: [],
          selectedAccountId: null,
        });
      },

      isTokenValid: () => {
        const { tokenExpiresAt } = get();
        if (!tokenExpiresAt) return false;
        return Date.now() < tokenExpiresAt;
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        accessToken: state.accessToken,
        tokenExpiresAt: state.tokenExpiresAt,
        accounts: state.accounts,
        selectedAccountId: state.selectedAccountId,
      }),
    }
  )
);
