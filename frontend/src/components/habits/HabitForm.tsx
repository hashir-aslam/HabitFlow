'use client';

import { useState, useEffect } from 'react';
import { Habit, HabitFormData, HABIT_COLORS, HABIT_ICONS, WEEKDAYS } from '@/types';
import Modal from '@/components/ui/Modal';

interface HabitFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: HabitFormData) => Promise<void>;
  habit?: Habit | null;
  isLoading?: boolean;
}

const HABIT_CATEGORIES = [
  'Health & Fitness',
  'Learning & Education',
  'Productivity',
  'Mindfulness',
  'Social',
  'Creative',
  'Finance',
  'Personal Care',
  'Other'
];

export default function HabitForm({ 
  isOpen, 
  onClose, 
  onSubmit, 
  habit = null,
  isLoading = false 
}: HabitFormProps) {
  const [formData, setFormData] = useState<HabitFormData>({
    title: '',
    description: '',
    frequency: 'daily',
    target_days: [],
    color: HABIT_COLORS[0],
    icon: HABIT_ICONS[0],
    category: HABIT_CATEGORIES[0],
  });
  const [error, setError] = useState('');

  // Reset form when modal opens/closes or habit changes
  useEffect(() => {
    if (isOpen) {
      if (habit) {
        setFormData({
          title: habit.title,
          description: habit.description || '',
          frequency: habit.frequency,
          target_days: habit.target_days || [],
          color: habit.color,
          icon: habit.icon,
          category: habit.category,
        });
      } else {
        setFormData({
          title: '',
          description: '',
          frequency: 'daily',
          target_days: [],
          color: HABIT_COLORS[0],
          icon: HABIT_ICONS[0],
          category: HABIT_CATEGORIES[0],
        });
      }
      setError('');
    }
  }, [isOpen, habit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.title.trim()) {
      setError('Habit title is required');
      return;
    }

    if (formData.frequency === 'weekly' && (!formData.target_days || formData.target_days.length === 0)) {
      setError('Please select at least one day for weekly habits');
      return;
    }

    try {
      await onSubmit(formData);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save habit');
    }
  };

  const handleTargetDayToggle = (dayValue: number) => {
    setFormData(prev => {
      const currentTargetDays = prev.target_days || [];
      return {
        ...prev,
        target_days: currentTargetDays.includes(dayValue)
          ? currentTargetDays.filter(d => d !== dayValue)
          : [...currentTargetDays, dayValue].sort()
      };
    });
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={habit ? 'Edit Habit' : 'Create New Habit'}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Habit Title *
          </label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            placeholder="e.g., Morning Exercise, Read for 30 minutes"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Description (Optional)
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            placeholder="Add more details about your habit..."
          />
        </div>

        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Category
          </label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            {HABIT_CATEGORIES.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Frequency
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, frequency: 'daily', target_days: [] }))}
              className={`p-4 rounded-lg border-2 transition-colors ${
                formData.frequency === 'daily'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
              }`}
            >
              <div className="text-center">
                <div className="text-2xl mb-2">📅</div>
                <div className="font-medium">Daily</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Every day</div>
              </div>
            </button>
            
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, frequency: 'weekly' }))}
              className={`p-4 rounded-lg border-2 transition-colors ${
                formData.frequency === 'weekly'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
              }`}
            >
              <div className="text-center">
                <div className="text-2xl mb-2">📆</div>
                <div className="font-medium">Weekly</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Specific days</div>
              </div>
            </button>
          </div>
        </div>

        {/* Target Days (for weekly habits) */}
        {formData.frequency === 'weekly' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Target Days *
            </label>
            <div className="grid grid-cols-7 gap-2">
              {WEEKDAYS.map(day => (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => handleTargetDayToggle(day.value)}
                  className={`p-3 rounded-lg border-2 transition-colors text-center ${
                    (formData.target_days || []).includes(day.value)
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="text-xs font-medium">{day.short}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Icon Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Icon
          </label>
          <div className="grid grid-cols-10 gap-2">
            {HABIT_ICONS.map(icon => (
              <button
                key={icon}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, icon }))}
                className={`p-3 rounded-lg border-2 transition-colors flex items-center justify-center text-xl ${
                  formData.icon === icon
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>

        {/* Color Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Color
          </label>
          <div className="grid grid-cols-10 gap-2">
            {HABIT_COLORS.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, color }))}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  formData.color === color
                    ? 'border-gray-800 dark:border-white scale-110'
                    : 'border-gray-300 dark:border-gray-600 hover:scale-105'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview</div>
          <div className="flex items-center space-x-3">
            <div 
              className="w-12 h-12 rounded-lg flex items-center justify-center text-xl"
              style={{ backgroundColor: formData.color + '20', color: formData.color }}
            >
              {formData.icon}
            </div>
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                {formData.title || 'Habit Title'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {formData.category} • {formData.frequency === 'daily' ? 'Daily' : `${(formData.target_days || []).length} days/week`}
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-600">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {habit ? 'Updating...' : 'Creating...'}
              </div>
            ) : (
              habit ? 'Update Habit' : 'Create Habit'
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}