'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import { Habit, HabitStats, DashboardData, HabitFormData } from '@/types';
import HabitForm from '@/components/habits/HabitForm';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isHabitFormOpen, setIsHabitFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const data = await api.getDashboardData();
      setDashboardData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteHabit = async (habitId: string) => {
    try {
      await api.completeHabit(habitId, { completed: true });
      // Reload dashboard data to reflect changes
      await loadDashboardData();
    } catch (err: any) {
      setError(err.message || 'Failed to complete habit');
    }
  };

  const handleCreateHabit = async (formData: HabitFormData) => {
    setIsSubmitting(true);
    try {
      await api.createHabit(formData);
      await loadDashboardData();
      setIsHabitFormOpen(false);
    } catch (err: any) {
      throw new Error(err.message || 'Failed to create habit');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditHabit = async (formData: HabitFormData) => {
    if (!editingHabit) return;
    
    setIsSubmitting(true);
    try {
      await api.updateHabit(editingHabit.id, formData);
      await loadDashboardData();
      setEditingHabit(null);
      setIsHabitFormOpen(false);
    } catch (err: any) {
      throw new Error(err.message || 'Failed to update habit');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenCreateForm = () => {
    setEditingHabit(null);
    setIsHabitFormOpen(true);
  };

  const handleOpenEditForm = (habit: Habit) => {
    setEditingHabit(habit);
    setIsHabitFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsHabitFormOpen(false);
    setEditingHabit(null);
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
          <p className="text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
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
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                HabitFlow
              </h1>
              <nav className="flex space-x-6">
                <span className="text-blue-600 dark:text-blue-400 font-medium">Dashboard</span>
                <Link href="/analytics" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                  Analytics
                </Link>
                <Link href="/profile" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                  Profile
                </Link>
              </nav>
            </div>
            
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Welcome back, {user?.first_name || user?.username || 'User'}!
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

        {/* Stats Overview */}
        {dashboardData?.stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 dark:text-blue-400 text-lg">🎯</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Habits</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{dashboardData.stats.active_habits}</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 dark:text-green-400 text-lg">✅</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed Today</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{dashboardData.stats.completed_today}</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                    <span className="text-orange-600 dark:text-orange-400 text-lg">🔥</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Current Streaks</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{dashboardData.stats.current_streaks}</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 dark:text-purple-400 text-lg">📈</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">7-Day Rate</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {Math.round(dashboardData.stats.completion_rate_7d)}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Today's Habits */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Today's Habits</h2>
              <button
                onClick={handleOpenCreateForm}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Add Habit
              </button>
            </div>
          </div>

          <div className="p-6">
            {dashboardData?.habits && dashboardData.habits.length > 0 ? (
              <div className="space-y-4">
                {dashboardData.habits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    onComplete={() => handleCompleteHabit(habit.id)}
                    onEdit={() => handleOpenEditForm(habit)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🎯</div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No habits yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Create your first habit to start building better routines
                </p>
                <button
                  onClick={handleOpenCreateForm}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  Create Your First Habit
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Habit Form Modal */}
      <HabitForm
        isOpen={isHabitFormOpen}
        onClose={handleCloseForm}
        onSubmit={editingHabit ? handleEditHabit : handleCreateHabit}
        habit={editingHabit}
        isLoading={isSubmitting}
      />
    </div>
  );
}

// Habit Card Component
interface HabitCardProps {
  habit: Habit;
  onComplete: () => void;
  onEdit?: () => void;
}

function HabitCard({ habit, onComplete, onEdit }: HabitCardProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
      <div className="flex items-center space-x-4">
        <div 
          className="w-12 h-12 rounded-lg flex items-center justify-center text-xl"
          style={{ backgroundColor: habit.color + '20', color: habit.color }}
        >
          {habit.icon}
        </div>
        <div>
          <h3 className="font-medium text-gray-900 dark:text-white">{habit.title}</h3>
          {habit.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400">{habit.description}</p>
          )}
          <div className="flex items-center space-x-4 mt-1">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {habit.frequency === 'daily' ? 'Daily' : 'Weekly'}
            </span>
            {habit.completion_rate_30d !== undefined && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {Math.round(habit.completion_rate_30d)}% completion rate
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            title="Edit habit"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        )}
        
        {habit.completed_today ? (
          <div className="flex items-center text-green-600 dark:text-green-400">
            <span className="text-sm font-medium">Completed</span>
            <span className="ml-2">✅</span>
          </div>
        ) : (
          <button
            onClick={onComplete}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Complete
          </button>
        )}
      </div>
    </div>
  );
}