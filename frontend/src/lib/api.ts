import Cookies from 'js-cookie';
import { 
  User, 
  LoginCredentials, 
  RegisterData, 
  AuthResponse, 
  Habit, 
  HabitFormData,
  HabitCompletionData,
  DashboardData,
  ProgressChartData,
  HabitAnalytics,
  SubscriptionData,
  ApiResponse,
  PaginatedResponse,
  HabitEntry,
  Streak,
  HabitTemplate
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Get access token from cookies
    const accessToken = Cookies.get('access_token');
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      // Handle token refresh if needed
      if (response.status === 401 && accessToken) {
        const refreshed = await this.refreshToken();
        if (refreshed) {
          // Retry the original request with new token
          const newToken = Cookies.get('access_token');
          config.headers = {
            ...config.headers,
            Authorization: `Bearer ${newToken}`,
          };
          const retryResponse = await fetch(url, config);
          return this.handleResponse(retryResponse);
        }
      }

      return this.handleResponse(response);
    } catch (error) {
      throw new Error(`Network error: ${error}`);
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');
    
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      throw new Error(data.error || data.message || `HTTP ${response.status}`);
    }

    return data;
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = Cookies.get('refresh_token');
      if (!refreshToken) return false;

      const response = await fetch(`${this.baseURL}/api/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (response.ok) {
        const data = await response.json();
        // Backend returns tokens in 'tokens' field
        if (data.tokens) {
          Cookies.set('access_token', data.tokens.access_token, { expires: 1 });
          if (data.tokens.refresh_token) {
            Cookies.set('refresh_token', data.tokens.refresh_token, { expires: 7 });
          }
        }
        return true;
      }
      
      // Refresh failed, clear tokens
      this.clearTokens();
      return false;
    } catch {
      this.clearTokens();
      return false;
    }
  }

  private clearTokens(): void {
    Cookies.remove('access_token');
    Cookies.remove('refresh_token');
  }

  // Authentication endpoints
  async login(credentials: LoginCredentials): Promise<User> {
    const response = await this.request<any>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    // Store tokens in cookies - backend returns tokens in 'tokens' field
    if (response.tokens) {
      Cookies.set('access_token', response.tokens.access_token, { expires: 1 });
      Cookies.set('refresh_token', response.tokens.refresh_token, { expires: 7 });
    }
    
    return response.data;
  }

  async register(userData: RegisterData): Promise<User> {
    const response = await this.request<any>('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Note: Register endpoint doesn't return tokens, user needs to login separately
    // This is a security best practice
    
    return response.data!;
  }

  async logout(): Promise<void> {
    const refreshToken = Cookies.get('refresh_token');
    
    try {
      await this.request('/api/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh: refreshToken }),
      });
    } finally {
      this.clearTokens();
    }
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.request<ApiResponse<User>>('/api/auth/profile/');
    return response.data!;
  }

  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await this.request<ApiResponse<User>>('/api/auth/profile/update/', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
    return response.data!;
  }

  async changePassword(passwordData: { current_password: string; new_password: string; confirm_password: string }): Promise<void> {
    await this.request('/api/auth/change-password/', {
      method: 'POST',
      body: JSON.stringify(passwordData),
    });
  }

  async deleteAccount(): Promise<void> {
    await this.request('/api/auth/profile/delete/', {
      method: 'DELETE',
    });
  }

  // Habit endpoints
  async getHabits(params?: { active?: boolean; category?: string }): Promise<Habit[]> {
    const searchParams = new URLSearchParams();
    if (params?.active !== undefined) searchParams.set('active', params.active.toString());
    if (params?.category) searchParams.set('category', params.category);
    
    const query = searchParams.toString();
    const response = await this.request<ApiResponse<Habit[]>>(`/api/habits/${query ? `?${query}` : ''}`);
    return response.data!;
  }

  async createHabit(habitData: HabitFormData): Promise<Habit> {
    const response = await this.request<ApiResponse<Habit>>('/api/habits/', {
      method: 'POST',
      body: JSON.stringify(habitData),
    });
    return response.data!;
  }

  async updateHabit(habitId: string, habitData: Partial<HabitFormData>): Promise<Habit> {
    const response = await this.request<ApiResponse<Habit>>(`/api/habits/${habitId}/`, {
      method: 'PUT',
      body: JSON.stringify(habitData),
    });
    return response.data!;
  }

  async deleteHabit(habitId: string): Promise<void> {
    await this.request(`/api/habits/${habitId}/`, {
      method: 'DELETE',
    });
  }

  async completeHabit(habitId: string, completionData: HabitCompletionData): Promise<HabitEntry> {
    const response = await this.request<ApiResponse<HabitEntry>>(`/api/habits/${habitId}/complete/`, {
      method: 'POST',
      body: JSON.stringify(completionData),
    });
    return response.data!;
  }

  async getHabitHistory(
    habitId: string, 
    params?: { days?: number; page?: number; page_size?: number }
  ): Promise<PaginatedResponse<HabitEntry>> {
    const searchParams = new URLSearchParams();
    if (params?.days) searchParams.set('days', params.days.toString());
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.page_size) searchParams.set('page_size', params.page_size.toString());
    
    const query = searchParams.toString();
    return this.request<PaginatedResponse<HabitEntry>>(`/api/habits/${habitId}/history/${query ? `?${query}` : ''}`);
  }

  // Dashboard endpoints
  async getDashboardData(): Promise<DashboardData> {
    const response = await this.request<ApiResponse<DashboardData>>('/api/habits/dashboard/overview/');
    return response.data!;
  }

  async getStreaks(): Promise<Streak[]> {
    const response = await this.request<ApiResponse<Streak[]>>('/api/habits/streaks/all/');
    return response.data!;
  }

  // Analytics endpoints
  async getProgressChart(params?: { days?: number; habit_id?: string }): Promise<ProgressChartData[]> {
    const searchParams = new URLSearchParams();
    if (params?.days) searchParams.set('days', params.days.toString());
    if (params?.habit_id) searchParams.set('habit_id', params.habit_id);
    
    const query = searchParams.toString();
    const response = await this.request<ApiResponse<ProgressChartData[]>>(`/api/analytics/progress/${query ? `?${query}` : ''}`);
    return response.data!;
  }

  async getHabitAnalytics(): Promise<HabitAnalytics[]> {
    const response = await this.request<ApiResponse<HabitAnalytics[]>>('/api/analytics/habits/');
    return response.data!;
  }

  async getProgressData(period: '7d' | '30d' | '90d'): Promise<ProgressChartData[]> {
    const response = await this.request<ApiResponse<ProgressChartData[]>>(`/api/analytics/progress/?period=${period}`);
    return response.data!;
  }

  // Template endpoints
  async getHabitTemplates(category?: string): Promise<HabitTemplate[]> {
    const searchParams = new URLSearchParams();
    if (category) searchParams.set('category', category);
    
    const query = searchParams.toString();
    const response = await this.request<ApiResponse<HabitTemplate[]>>(`/api/habits/templates/list/${query ? `?${query}` : ''}`);
    return response.data!;
  }

  async createHabitFromTemplate(templateId: string, overrides?: Partial<HabitFormData>): Promise<Habit> {
    const response = await this.request<ApiResponse<Habit>>(`/api/habits/templates/${templateId}/create/`, {
      method: 'POST',
      body: JSON.stringify(overrides || {}),
    });
    return response.data!;
  }

  // Subscription endpoints
  async getSubscriptionStatus(): Promise<SubscriptionData> {
    const response = await this.request<ApiResponse<SubscriptionData>>('/api/subscriptions/status/');
    return response.data!;
  }

  async upgradeToPremium(): Promise<void> {
    await this.request('/api/subscriptions/upgrade/', {
      method: 'POST',
    });
  }
}

// Create and export API client instance
export const api = new ApiClient(API_BASE_URL);

// Export individual methods for convenience
export const {
  login,
  register,
  logout,
  getCurrentUser,
  updateProfile,
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  completeHabit,
  getHabitHistory,
  getDashboardData,
  getStreaks,
  getProgressChart,
  getHabitAnalytics,
  getHabitTemplates,
  createHabitFromTemplate,
  getSubscriptionStatus,
  upgradeToPremium,
} = api;