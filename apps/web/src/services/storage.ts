import { STORAGE_KEYS } from '@instagram-analyze/shared';
import type { AnalysisResult, ResponseTemplate, InstagramAccount } from '@instagram-analyze/shared';

// ============================================
// Storage Service for LocalStorage operations
// ============================================

class StorageService {
  // Access Token
  setAccessToken(token: string, expiresIn: number): void {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    const expiresAt = Date.now() + expiresIn * 1000;
    localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRES_AT, String(expiresAt));
  }

  getAccessToken(): string | null {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const expiresAt = localStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRES_AT);
    
    if (!token || !expiresAt) return null;
    
    // Check if token is expired
    if (Date.now() > Number(expiresAt)) {
      this.clearAuth();
      return null;
    }
    
    return token;
  }

  isAuthenticated(): boolean {
    return this.getAccessToken() !== null;
  }

  clearAuth(): void {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.TOKEN_EXPIRES_AT);
    localStorage.removeItem(STORAGE_KEYS.USER_ID);
    localStorage.removeItem(STORAGE_KEYS.ACCOUNTS);
  }

  // Accounts
  setAccounts(accounts: InstagramAccount[]): void {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  }

  getAccounts(): InstagramAccount[] {
    const data = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    return data ? JSON.parse(data) : [];
  }

  // Analysis Cache
  setAnalysisCache(postId: string, result: AnalysisResult): void {
    const cache = this.getAnalysisCacheAll();
    cache[postId] = {
      result,
      timestamp: Date.now(),
    };
    localStorage.setItem(STORAGE_KEYS.ANALYSIS_CACHE, JSON.stringify(cache));
  }

  getAnalysisCache(postId: string): AnalysisResult | null {
    const cache = this.getAnalysisCacheAll();
    const entry = cache[postId];
    
    if (!entry) return null;
    
    // Cache expires after 1 hour
    const ONE_HOUR = 60 * 60 * 1000;
    if (Date.now() - entry.timestamp > ONE_HOUR) {
      delete cache[postId];
      localStorage.setItem(STORAGE_KEYS.ANALYSIS_CACHE, JSON.stringify(cache));
      return null;
    }
    
    return entry.result;
  }

  private getAnalysisCacheAll(): Record<string, { result: AnalysisResult; timestamp: number }> {
    const data = localStorage.getItem(STORAGE_KEYS.ANALYSIS_CACHE);
    return data ? JSON.parse(data) : {};
  }

  clearAnalysisCache(): void {
    localStorage.removeItem(STORAGE_KEYS.ANALYSIS_CACHE);
  }

  // Templates (local backup)
  setTemplates(templates: ResponseTemplate[]): void {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  }

  getTemplates(): ResponseTemplate[] {
    const data = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
    return data ? JSON.parse(data) : [];
  }

  // User Settings
  setSettings(settings: Record<string, unknown>): void {
    const current = this.getSettings();
    localStorage.setItem(
      STORAGE_KEYS.SETTINGS,
      JSON.stringify({ ...current, ...settings })
    );
  }

  getSettings(): Record<string, unknown> {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : {};
  }

  // Sentiment Corrections
  setSentimentCorrection(
    commentId: string,
    sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'
  ): void {
    const corrections = this.getSentimentCorrections();
    corrections[commentId] = {
      sentiment,
      correctedAt: new Date().toISOString(),
    };
    localStorage.setItem('sentiment_corrections', JSON.stringify(corrections));
  }

  getSentimentCorrections(): Record<string, { sentiment: string; correctedAt: string }> {
    const data = localStorage.getItem('sentiment_corrections');
    return data ? JSON.parse(data) : {};
  }

  getSentimentCorrection(commentId: string): string | null {
    const corrections = this.getSentimentCorrections();
    return corrections[commentId]?.sentiment || null;
  }

  // Clear all data
  clearAll(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
    localStorage.removeItem('sentiment_corrections');
  }
}

export const storage = new StorageService();
