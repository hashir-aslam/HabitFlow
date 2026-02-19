// User types
export interface User {
  id: string;
  email: string;
  username: string;
  first_name?: string;
  last_name?: string;
  subscription_tier: 'free' | 'premium';
  theme_preference: 'light' | 'dark';
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_login?: string;
}

// Authentication types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  password_confirm: string;
  first_name?: string;
  last_name?: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
}

// Habit types
export interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency: 'daily' | 'weekly';
  target_days?: number[];
  color: string;
  icon: string;
  category: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  completion_rate_30d?: number;
  is_due_today?: boolean;
  completed_today?: boolean;
}

export interface HabitEntry {
  id: string;
  habit_id: string;
  date: string;
  completed: boolean;
  notes?: string;
  completion_time?: string;
  created_at: string;
}

export interface Streak {
  id: string;
  habit_id: string;
  current_streak: number;
  longest_streak: number;
  last_completed_date?: string;
  streak_start_date?: string;
  updated_at: string;
}

export interface HabitTemplate {
  id: string;
  title: string;
  description?: string;
  category: string;
  frequency: 'daily' | 'weekly';
  suggested_target_days?: number[];
  icon: string;
  color: string;
  is_premium: boolean;
  usage_count: number;
}

// Analytics types
export interface HabitStats {
  total_habits: number;
  active_habits: number;
  completed_today: number;
  current_streaks: number;
  longest_streak: number;
  completion_rate_7d: number;
  completion_rate_30d: number;
}

export interface DashboardData {
  stats: HabitStats;
  habits: Habit[];
  recent_completions: HabitEntry[];
  top_streaks: Streak[];
}

export interface ProgressChartData {
  date: string;
  completed: number;
  total: number;
  percentage: number;
}

export interface HabitAnalytics {
  habit: Habit;
  total_days: number;
  completed_days: number;
  completion_rate: number;
  current_streak: number;
  best_streak: number;
  weekly_pattern: WeeklyPatternData[];
  created_days_ago: number;
}

export interface WeeklyPatternData {
  day: string;
  completed: number;
  total: number;
  percentage: number;
}

// Subscription types
export interface SubscriptionLimits {
  max_habits: number;
  analytics_days: number;
  features: string[];
}

export interface SubscriptionUsage {
  active_habits: number;
  habits_remaining: number;
}

export interface SubscriptionData {
  tier: 'free' | 'premium';
  limits: SubscriptionLimits;
  usage: SubscriptionUsage;
  features: string[];
}

// UI types
export interface Theme {
  mode: 'light' | 'dark';
}

export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
  details?: any;
}

export interface PaginationInfo {
  page: number;
  pages: number;
  count: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: PaginationInfo;
}

// Form types
export interface HabitFormData {
  title: string;
  description?: string;
  frequency: 'daily' | 'weekly';
  target_days?: number[];
  color: string;
  icon: string;
  category: string;
}

export interface HabitCompletionData {
  completed: boolean;
  notes?: string;
  date?: string;
}

// Error types
export interface ApiError {
  message: string;
  status?: number;
  details?: any;
}

// Loading states
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

// Navigation types
export interface NavItem {
  name: string;
  href: string;
  icon: any; // Component type
  current?: boolean;
}

// Modal types
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: any; // ReactNode type
}

// Chart types
export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

// Color palette for habits
export const HABIT_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#F97316', // Orange
  '#06B6D4', // Cyan
  '#84CC16', // Lime
  '#EC4899', // Pink
  '#6B7280', // Gray
] as const;

// Habit icons
export const HABIT_ICONS = [
  '🎯', '💪', '📚', '🏃', '🧘', '💧', '🥗', '😴', '📝', '🎨',
  '🎵', '🌱', '🔥', '⭐', '🏆', '💎', '🚀', '⚡', '🌟', '✨'
] as const;

// Days of the week
export const WEEKDAYS = [
  { value: 1, label: 'Monday', short: 'Mon' },
  { value: 2, label: 'Tuesday', short: 'Tue' },
  { value: 3, label: 'Wednesday', short: 'Wed' },
  { value: 4, label: 'Thursday', short: 'Thu' },
  { value: 5, label: 'Friday', short: 'Fri' },
  { value: 6, label: 'Saturday', short: 'Sat' },
  { value: 7, label: 'Sunday', short: 'Sun' },
] as const;