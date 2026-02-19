'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import { SubscriptionData } from '@/types';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Link from 'next/link';

export default function SubscriptionPage() {
  const { user, logout, refreshUser } = useAuthStore();
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const loadSubscriptionData = async () => {
    try {
      setIsLoading(true);
      const data = await api.getSubscriptionStatus();
      setSubscriptionData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load subscription data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    setError('');
    setSuccess('');

    try {
      await api.upgradeToPremium();
      setSuccess('Successfully upgraded to Premium! Your account has been updated.');
      // Refresh both subscription data and user data
      await Promise.all([
        loadSubscriptionData(),
        refreshUser()
      ]);
    } catch (err: any) {
      setError(err.message || 'Failed to upgrade subscription');
    } finally {
      setIsUpgrading(false);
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
          <p className="text-gray-600 dark:text-gray-400">Loading subscription data...</p>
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
                <Link href="/analytics" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                  Analytics
                </Link>
                <Link href="/profile" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                  Profile
                </Link>
                <span className="text-blue-600 dark:text-blue-400 font-medium">Subscription</span>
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
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Subscription</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your subscription and unlock premium features
          </p>
        </div>

        {(error || success) && (
          <div className={`mb-6 px-4 py-3 rounded-lg ${
            error 
              ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
              : 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
          }`}>
            {error || success}
          </div>
        )}

        {/* Current Plan */}
        {subscriptionData && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Current Plan
                </h2>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    subscriptionData.tier === 'premium'
                      ? 'bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 dark:from-blue-900/20 dark:to-purple-900/20 dark:text-blue-300'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}>
                    {subscriptionData.tier === 'premium' ? 'Premium' : 'Free'}
                  </span>
                  {subscriptionData.tier === 'premium' && (
                    <span className="text-2xl">✨</span>
                  )}
                </div>
              </div>
              
              {subscriptionData.tier === 'free' && (
                <button
                  onClick={handleUpgrade}
                  disabled={isUpgrading}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isUpgrading ? 'Upgrading...' : 'Upgrade to Premium'}
                </button>
              )}
            </div>

            {/* Usage Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {subscriptionData.usage.active_habits}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Active Habits
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  {subscriptionData.limits.max_habits === -1 
                    ? 'Unlimited' 
                    : `${subscriptionData.usage.habits_remaining} remaining`
                  }
                </div>
              </div>

              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {subscriptionData.limits.analytics_days}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Analytics History
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  Days of data
                </div>
              </div>

              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {subscriptionData.features.length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Features Available
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  Premium features
                </div>
              </div>
            </div>

            {/* Features List */}
            <div>
              <h3 className="text-md font-medium text-gray-900 dark:text-white mb-3">
                Your Features
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {subscriptionData.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <span className="text-green-500">✓</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Pricing Plans */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Free Plan */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Free</h3>
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">$0</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Forever</div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Up to 5 active habits</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Basic streak tracking</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">7-day progress history</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Light/dark themes</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Mobile responsive design</span>
              </div>
            </div>

            <button
              disabled={user?.subscription_tier === 'free'}
              className="w-full py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {user?.subscription_tier === 'free' ? 'Current Plan' : 'Downgrade'}
            </button>
          </div>

          {/* Premium Plan */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg shadow-sm border-2 border-blue-200 dark:border-blue-800 p-6 relative">
            <div className="absolute top-0 right-6 transform -translate-y-1/2">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-medium">
                Most Popular
              </span>
            </div>

            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Premium</h3>
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">$9.99</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">per month</div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Everything in Free</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Unlimited habits</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Advanced analytics & charts</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">1+ year progress history</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Data export (CSV/JSON)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Custom themes & colors</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Habit templates library</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✓</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Priority email support</span>
              </div>
            </div>

            <button
              onClick={handleUpgrade}
              disabled={user?.subscription_tier === 'premium' || isUpgrading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-4 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {user?.subscription_tier === 'premium' 
                ? 'Current Plan' 
                : isUpgrading 
                  ? 'Upgrading...' 
                  : 'Upgrade to Premium'
              }
            </button>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Can I cancel my subscription anytime?
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Yes, you can cancel your premium subscription at any time. You'll continue to have access to premium features until the end of your billing period.
              </p>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                What happens to my data if I downgrade?
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Your data is never deleted. If you downgrade to free, you'll be limited to 5 active habits and 7 days of analytics history, but all your historical data remains safe.
              </p>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Is there a free trial for Premium?
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                We offer a 7-day free trial for new Premium subscribers. You can cancel anytime during the trial period without being charged.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}