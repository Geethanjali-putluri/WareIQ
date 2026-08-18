import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  id?: string;
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  status?: 'normal' | 'warning' | 'critical' | 'success';
  icon: LucideIcon;
  onClick?: () => void;
}

export function MetricCard({
  id,
  title,
  value,
  subtitle,
  change,
  trend,
  status = 'normal',
  icon: Icon,
  onClick
}: MetricCardProps) {
  const statusStyles = {
    normal: {
      border: 'border-white/10 hover:border-white/20',
      iconBg: 'bg-white/5 text-blue-400',
      valueColor: 'text-white'
    },
    warning: {
      border: 'border-amber-500/20 hover:border-amber-500/40 bg-amber-500/[0.03]',
      iconBg: 'bg-amber-500/15 text-amber-400',
      valueColor: 'text-amber-400'
    },
    critical: {
      border: 'border-red-500/30 hover:border-red-500/50 bg-red-500/[0.04]',
      iconBg: 'bg-red-500/15 text-red-400',
      valueColor: 'text-white'
    },
    success: {
      border: 'border-green-500/20 hover:border-green-500/40 bg-green-500/[0.03]',
      iconBg: 'bg-green-500/15 text-green-400',
      valueColor: 'text-green-400'
    }
  }[status];

  return (
    <div
      id={id}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-xl border bg-white/5 p-4 transition-all duration-200 ${statusStyles.border} ${
        onClick ? 'cursor-pointer hover:bg-white/[0.07]' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">{title}</p>
          <p className={`text-xl font-bold ${statusStyles.valueColor}`}>{value}</p>
          {subtitle && <p className="mt-1 text-[10px] text-gray-500">{subtitle}</p>}
        </div>
        <div className={`rounded-lg p-2 ${statusStyles.iconBg}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>

      {change && (
        <div className="mt-2 flex items-center gap-1 text-[10px]">
          <span
            className={`font-semibold ${
              trend === 'up'
                ? 'text-green-400'
                : trend === 'down'
                ? 'text-red-400'
                : 'text-gray-400'
            }`}
          >
            {change}
          </span>
          <span className="text-gray-500">vs target</span>
        </div>
      )}
    </div>
  );
}
