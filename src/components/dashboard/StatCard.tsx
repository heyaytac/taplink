'use client';

import { cn } from '@/lib/utils';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color: 'green' | 'red' | 'blue' | 'purple' | 'orange';
}

const colorStyles = {
  green: {
    bg: 'bg-emerald-50',
    icon: 'bg-emerald-100 text-emerald-600',
    trend: 'text-emerald-600',
  },
  red: {
    bg: 'bg-red-50',
    icon: 'bg-red-100 text-red-600',
    trend: 'text-red-600',
  },
  blue: {
    bg: 'bg-blue-50',
    icon: 'bg-blue-100 text-blue-600',
    trend: 'text-blue-600',
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'bg-purple-100 text-purple-600',
    trend: 'text-purple-600',
  },
  orange: {
    bg: 'bg-orange-50',
    icon: 'bg-orange-100 text-orange-600',
    trend: 'text-orange-600',
  },
};

export function StatCard({ title, value, icon: Icon, trend, color }: StatCardProps) {
  const styles = colorStyles[color];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs md:text-sm font-medium text-gray-500">{title}</p>
          <p className="text-xl md:text-2xl font-bold text-gray-900 mt-1 md:mt-2 truncate">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-1 md:mt-2">
              {trend.isPositive ? (
                <TrendingUp className="w-3 h-3 md:w-4 md:h-4 text-emerald-500" />
              ) : (
                <TrendingDown className="w-3 h-3 md:w-4 md:h-4 text-red-500" />
              )}
              <span
                className={cn(
                  'text-xs md:text-sm font-medium',
                  trend.isPositive ? 'text-emerald-600' : 'text-red-600'
                )}
              >
                {trend.value}%
              </span>
              <span className="text-xs md:text-sm text-gray-500 hidden sm:inline">vs last month</span>
            </div>
          )}
        </div>
        <div className={cn('p-2 md:p-3 rounded-lg md:rounded-xl flex-shrink-0', styles.icon)}>
          <Icon className="w-5 h-5 md:w-6 md:h-6" />
        </div>
      </div>
    </div>
  );
}
