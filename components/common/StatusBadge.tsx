import React from 'react';
import { OrderPriority, FulfillmentStage, StockHealth, ExceptionSeverity } from '@/types/warehouse';

export function PriorityBadge({ priority }: { priority: OrderPriority }) {
  const config = {
    urgent: { bg: 'bg-rose-500/15 border-rose-500/30 text-rose-300', dot: 'bg-rose-400 animate-pulse', label: 'Urgent' },
    high: { bg: 'bg-amber-500/15 border-amber-500/30 text-amber-300', dot: 'bg-amber-400', label: 'High' },
    normal: { bg: 'bg-blue-500/15 border-blue-500/30 text-blue-300', dot: 'bg-blue-400', label: 'Normal' },
    low: { bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300', dot: 'bg-emerald-400', label: 'Low' }
  }[priority];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg} whitespace-nowrap`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

export function StageBadge({ stage }: { stage: FulfillmentStage }) {
  const config: Record<FulfillmentStage, { bg: string; label: string }> = {
    created: { bg: 'bg-slate-700/60 text-slate-300 border-slate-600/40', label: 'Created' },
    allocated: { bg: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30', label: 'Allocated' },
    picking: { bg: 'bg-amber-500/15 text-amber-300 border-amber-500/30', label: 'Picking' },
    packing: { bg: 'bg-purple-500/15 text-purple-300 border-purple-500/30', label: 'Packing' },
    quality_check: { bg: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30', label: 'Quality Check' },
    dispatched: { bg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', label: 'Dispatched' }
  };

  const item = config[stage] || config.created;

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${item.bg} whitespace-nowrap`}>
      {item.label}
    </span>
  );
}

export function HealthBadge({ health }: { health: StockHealth }) {
  const config: Record<StockHealth, { bg: string; text: string; dot: string; label: string }> = {
    healthy: { bg: 'bg-emerald-500/10 border-emerald-500/25', text: 'text-emerald-400', dot: 'bg-emerald-400', label: 'Healthy' },
    low_stock: { bg: 'bg-amber-500/10 border-amber-500/25', text: 'text-amber-400', dot: 'bg-amber-400 animate-pulse', label: 'Low Stock' },
    critical: { bg: 'bg-rose-500/15 border-rose-500/35', text: 'text-rose-400', dot: 'bg-rose-400 animate-ping', label: 'Critical' },
    out_of_stock: { bg: 'bg-slate-700/60 border-slate-600', text: 'text-slate-400', dot: 'bg-slate-500', label: 'Stockout' }
  };

  const c = config[health];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${c.bg} ${c.text} whitespace-nowrap`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: ExceptionSeverity | 'low_stock' }) {
  const config: Record<string, { bg: string; label: string }> = {
    critical: { bg: 'bg-rose-500/20 border-rose-500/40 text-rose-300', label: 'CRITICAL' },
    warning: { bg: 'bg-amber-500/20 border-amber-500/40 text-amber-300', label: 'WARNING' },
    low_stock: { bg: 'bg-orange-500/20 border-orange-500/40 text-orange-300', label: 'LOW STOCK' },
    info: { bg: 'bg-blue-500/20 border-blue-500/40 text-blue-300', label: 'INFO' }
  };

  const c = config[severity] || config.info;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider border ${c.bg} whitespace-nowrap`}>
      {c.label}
    </span>
  );
}
