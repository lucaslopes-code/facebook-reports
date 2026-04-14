'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  explanation: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: React.ReactNode;
}

export function MetricCard({ title, value, explanation, trend = 'neutral', trendValue, icon }: MetricCardProps) {
  const trendColors = {
    up: 'text-[#11a22f] bg-[#bbf7d0]',
    down: 'text-[#df202e] bg-[#fecaca]',
    neutral: 'text-[#737373] bg-[#e5e7eb]',
  };

  const TrendIcon = {
    up: TrendingUp,
    down: TrendingDown,
    neutral: Minus,
  }[trend];

  return (
    <div className="bg-white rounded-[0.75rem] p-6 border border-[#e5e7eb] hover:shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-[0.5rem] bg-[#0081f2] flex items-center justify-center text-white">
              {icon}
            </div>
          )}
          <span className="text-sm font-medium text-[#737373]">{title}</span>
        </div>
        {trendValue && (
          <div className={`flex items-center gap-1 px-2 py-1 rounded-[0.5rem] text-xs font-medium ${trendColors[trend]}`}>
            <TrendIcon className="w-3 h-3" />
            {trendValue}
          </div>
        )}
      </div>

      <div className="mb-3">
        <span className="text-[1.875rem] font-bold text-[#0a0a0a]">{value}</span>
      </div>

      <p className="text-sm text-[#737373] leading-relaxed">{explanation}</p>
    </div>
  );
}
