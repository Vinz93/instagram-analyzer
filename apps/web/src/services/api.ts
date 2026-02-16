import type {
  InstagramAccount,
  Post,
  Comment,
  ResponseTemplate,
  AnalysisResult,
  ResponseSuggestion,
  Pagination,
} from '@instagram-analyze/shared';
import { STORAGE_KEYS } from '@instagram-analyze/shared';

const API_BASE = '/api';

class ApiService {
  private getAccessToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getAccessToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.message || error.error || 'Request failed');
    }

    return response.json();
  }

  // Auth
  async getAuthUrl(): Promise<{ url: string }> {
    return this.request('/auth/instagram/url');
  }

  async exchangeCode(code: string): Promise<{ accessToken: string; expiresIn: number }> {
    return this.request('/auth/instagram/callback', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }

  async logout(): Promise<void> {
    await this.request('/auth/logout', { method: 'POST' });
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.TOKEN_EXPIRES_AT);
  }

  // Accounts
  async getAccounts(): Promise<{ accounts: InstagramAccount[] }> {
    return this.request('/accounts');
  }

  async getAccount(accountId: string): Promise<InstagramAccount> {
    return this.request(`/accounts/${accountId}`);
  }

  // Posts
  async getPosts(
    accountId: string,
    options: { limit?: number; after?: string } = {}
  ): Promise<{ posts: Post[]; paging?: Pagination }> {
    const params = new URLSearchParams({
      accountId,
      ...(options.limit && { limit: String(options.limit) }),
      ...(options.after && { after: options.after }),
    });
    return this.request(`/posts?${params}`);
  }

  async getPost(postId: string): Promise<Post> {
    return this.request(`/posts/${postId}`);
  }

  // Comments
  async getComments(
    postId: string,
    options: { limit?: number; after?: string } = {}
  ): Promise<{ comments: Comment[]; paging?: Pagination }> {
    const params = new URLSearchParams({
      postId,
      ...(options.limit && { limit: String(options.limit) }),
      ...(options.after && { after: options.after }),
    });
    return this.request(`/comments?${params}`);
  }

  async replyToComment(commentId: string, message: string): Promise<{ id: string; success: boolean }> {
    return this.request(`/comments/${commentId}/replies`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  async hideComment(commentId: string): Promise<{ success: boolean }> {
    return this.request(`/comments/${commentId}/hide`, { method: 'POST' });
  }

  async deleteComment(commentId: string): Promise<{ success: boolean }> {
    return this.request(`/comments/${commentId}`, { method: 'DELETE' });
  }

  // Analysis
  async analyzePost(
    postId: string,
    comments: Array<{ id: string; text: string; username: string }>,
    postCaption?: string
  ): Promise<AnalysisResult> {
    return this.request(`/analysis/posts/${postId}`, {
      method: 'POST',
      body: JSON.stringify({ comments, postCaption }),
    });
  }

  async suggestResponse(
    commentId: string,
    options: {
      commentText: string;
      commentUsername: string;
      postCaption?: string;
      tone?: 'friendly' | 'professional' | 'apologetic' | 'grateful';
      accountVoice?: string;
    }
  ): Promise<{ suggestions: ResponseSuggestion[] }> {
    return this.request(`/analysis/comments/${commentId}/suggest-response`, {
      method: 'POST',
      body: JSON.stringify(options),
    });
  }

  async updateSentiment(
    commentId: string,
    sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'
  ): Promise<{ success: boolean }> {
    return this.request(`/analysis/comments/${commentId}/sentiment`, {
      method: 'PATCH',
      body: JSON.stringify({ sentiment }),
    });
  }

  // Templates
  async getTemplates(category?: string): Promise<{ templates: ResponseTemplate[] }> {
    const params = category ? `?category=${category}` : '';
    return this.request(`/templates${params}`);
  }

  async createTemplate(template: {
    name: string;
    content: string;
    category?: string;
  }): Promise<ResponseTemplate> {
    return this.request('/templates', {
      method: 'POST',
      body: JSON.stringify(template),
    });
  }

  async updateTemplate(
    templateId: string,
    updates: Partial<{ name: string; content: string; category: string }>
  ): Promise<ResponseTemplate> {
    return this.request(`/templates/${templateId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async deleteTemplate(templateId: string): Promise<{ success: boolean }> {
    return this.request(`/templates/${templateId}`, { method: 'DELETE' });
  }

  async applyTemplate(
    templateId: string,
    variables: Record<string, string>
  ): Promise<{ result: string }> {
    return this.request(`/templates/${templateId}/apply`, {
      method: 'POST',
      body: JSON.stringify({ variables }),
    });
  }
}

export const api = new ApiService();
