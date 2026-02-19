'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import { HabitAnalytics, ProgressChartData } from '@/types';
import ProgressChart, { WeeklyHeatmap } from '@/components/charts/ProgressChart';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Link from 'next/link';

export default function AnalyticsPage() {
  const { user, logout } = useAuthStore();
  const [analytics, setAnalytics] = useState<HabitAnalytics[]>([]);
  const [progressData, setProgressData] = useState<ProgressChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      const [analyticsData, progressData] = await Promise.all([
        api.getHabitAnalytics(),
        api.getProgressData(selectedPeriod)
      ]);
      setAnalytics(analyticsData);
      setProgressData(progressData);
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      // Handle logout error if needed
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-8">
              <Link href="/dashboard">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent cursor-pointer">
                  HabitFlow
                </h1>
              </Link>
              <nav className="flex space-x-6">
                <Link href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                  Dashboard
                </Link>
                <span className="text-blue-600 dark:text-blue-400 font-medium">Analytics</span>
                <Link href="/profile" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                  Profile
                </Link>
              </nav>
            </div>
            
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {user?.first_name || user?.username || 'User'}
              </div>
              <button
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your progress and discover insights about your habits
          </p>
        </div>

        {/* Period Selector */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1 w-fit">
            {[
              { key: '7d', label: '7 Days' },
              { key: '30d', label: '30 Days' },
              { key: '90d', label: '90 Days' },
            ].map((period) => (
              <button
                key={period.key}
                onClick={() => setSelectedPeriod(period.key as any)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedPeriod === period.key
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
        </div>

        {/* Overall Progress Chart */}
        {progressData.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Overall Progress
            </h2>
            <ProgressChart data={progressData} height={300} />
          </div>
        )}

        {/* Individual Habit Analytics */}
        {analytics.length > 0 ? (
          <div className="space-y-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Individual Habit Performance
            </h2>
            
            {analytics.map((habitAnalytics, index) => (
              <div
                key={habitAnalytics.habit?.id || `habit-${index}`}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
              >
                {/* Habit Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-xl"
                      style={{
                        backgroundColor: (habitAnalytics.habit?.color || '#3B82F6') + '20',
                        color: habitAnalytics.habit?.color || '#3B82F6'
                      }}
                    >
                      {habitAnalytics.habit?.icon || '📊'}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {habitAnalytics.habit?.title || 'Untitled Habit'}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {habitAnalytics.habit?.category || 'General'} • {habitAnalytics.habit?.frequency || 'Daily'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {Math.round(habitAnalytics.completion_rate)}%
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Completion Rate
                    </div>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {habitAnalytics.completed_days}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Completed Days
                    </div>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {habitAnalytics.current_streak}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Current Streak
                    </div>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {habitAnalytics.best_streak}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Best Streak
                    </div>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {habitAnalytics.created_days_ago}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Days Active
                    </div>
                  </div>
                </div>

                {/* Weekly Pattern */}
                {habitAnalytics.weekly_pattern && (
                  <div>
                    <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">
                      Weekly Pattern
                    </h4>
                    <WeeklyHeatmap data={habitAnalytics.weekly_pattern} />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No analytics data yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Start tracking habits to see your progress analytics
            </p>
            <Link
              href="/dashboard"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Go to Dashboard
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}