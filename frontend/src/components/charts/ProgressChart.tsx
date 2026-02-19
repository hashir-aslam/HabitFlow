'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { ProgressChartData } from '@/types';

interface ProgressChartProps {
  data: ProgressChartData[];
  type?: 'line' | 'bar';
  height?: number;
  showGrid?: boolean;
  color?: string;
}

export default function ProgressChart({ 
  data, 
  type = 'line', 
  height = 300, 
  showGrid = true,
  color = '#3B82F6'
}: ProgressChartProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTooltip = (value: any, name: string) => {
    if (name === 'percentage') {
      return [`${Math.round(value)}%`, 'Completion Rate'];
    }
    return [value, name];
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
            {formatDate(label)}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Completed: {data.completed}/{data.total}
          </p>
          <p className="text-sm font-medium" style={{ color }}>
            Rate: {Math.round(data.percentage)}%
          </p>
        </div>
      );
    }
    return null;
  };

  if (type === 'bar') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          {showGrid && <CartesianGrid strokeDasharray="3 3" className="opacity-30" />}
          <XAxis 
            dataKey="date" 
            tickFormatter={formatDate}
            className="text-xs text-gray-600 dark:text-gray-400"
          />
          <YAxis 
            domain={[0, 100]}
            tickFormatter={(value) => `${value}%`}
            className="text-xs text-gray-600 dark:text-gray-400"
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="percentage" 
            fill={color}
            radius={[2, 2, 0, 0]}
            className="opacity-80 hover:opacity-100 transition-opacity"
          />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" className="opacity-30" />}
        <XAxis 
          dataKey="date" 
          tickFormatter={formatDate}
          className="text-xs text-gray-600 dark:text-gray-400"
        />
        <YAxis 
          domain={[0, 100]}
          tickFormatter={(value) => `${value}%`}
          className="text-xs text-gray-600 dark:text-gray-400"
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="percentage"
          stroke={color}
          strokeWidth={3}
          dot={{ fill: color, strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, stroke: color, strokeWidth: 2 }}
          className="drop-shadow-sm"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// Habit Streak Chart Component
interface StreakChartProps {
  data: Array<{
    date: string;
    completed: boolean;
  }>;
  height?: number;
}

export function StreakChart({ data, height = 200 }: StreakChartProps) {
  const chartData = data.map(item => ({
    ...item,
    value: item.completed ? 1 : 0,
  }));

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
            {formatDate(label)}
          </p>
          <p className={`text-sm font-medium ${data.completed ? 'text-green-600' : 'text-red-600'}`}>
            {data.completed ? 'Completed ✅' : 'Missed ❌'}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <XAxis 
          dataKey="date" 
          tickFormatter={formatDate}
          className="text-xs text-gray-600 dark:text-gray-400"
        />
        <YAxis hide />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="value"
          fill="#10B981"
          radius={[2, 2, 2, 2]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Weekly Heatmap Component
interface WeeklyHeatmapProps {
  data: Array<{
    day: string;
    completed: number;
    total: number;
  }>;
}

export function WeeklyHeatmap({ data }: WeeklyHeatmapProps) {
  const getIntensity = (completed: number, total: number) => {
    if (total === 0) return 0;
    const percentage = (completed / total) * 100;
    if (percentage === 0) return 0;
    if (percentage <= 25) return 1;
    if (percentage <= 50) return 2;
    if (percentage <= 75) return 3;
    return 4;
  };

  const getColor = (intensity: number) => {
    const colors = [
      'bg-gray-100 dark:bg-gray-800', // 0%
      'bg-green-100 dark:bg-green-900', // 1-25%
      'bg-green-200 dark:bg-green-800', // 26-50%
      'bg-green-400 dark:bg-green-600', // 51-75%
      'bg-green-600 dark:bg-green-500', // 76-100%
    ];
    return colors[intensity];
  };

  return (
    <div className="grid grid-cols-7 gap-2">
      {data.map((day, index) => {
        const intensity = getIntensity(day.completed, day.total);
        const percentage = day.total > 0 ? Math.round((day.completed / day.total) * 100) : 0;
        
        return (
          <div
            key={index}
            className={`aspect-square rounded-lg flex flex-col items-center justify-center p-2 ${getColor(intensity)} transition-colors`}
            title={`${day.day}: ${day.completed}/${day.total} (${percentage}%)`}
          >
            <div className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {day.day.slice(0, 3)}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              {percentage}%
            </div>
          </div>
        );
      })}
    </div>
  );
}