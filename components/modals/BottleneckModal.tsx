'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import {
  X,
  Users,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { BottleneckAnalysis } from '@/types/warehouse';

interface BottleneckModalProps {
  bottleneck: BottleneckAnalysis;
  onClose: () => void;
}

export function BottleneckModal({ bottleneck, onClose }: BottleneckModalProps) {
  const { workerAllocations, rebalanceWorkers } = useWarehouse();
  const [transferCount, setTransferCount] = useState(2);
  const [sourceStage, setSourceStage] = useState('allocated');

  const handleRebalance = () => {
    rebalanceWorkers(sourceStage, bottleneck.stage, transferCount);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0F1219] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-white">Bottleneck & Labor Intelligence</span>
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                {bottleneck.stageName}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-400">
              Queue capacity telemetry and automated workforce rebalancing
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Telemetry Breakdown */}
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <span className="text-[10px] font-bold uppercase text-gray-500">Active Queue</span>
            <p className="mt-1 text-2xl font-extrabold text-amber-400">{bottleneck.queueCount}</p>
            <span className="text-[10px] text-gray-400">orders queued</span>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <span className="text-[10px] font-bold uppercase text-gray-500">Cycle Time</span>
            <p className="mt-1 text-2xl font-extrabold text-red-400">{bottleneck.averageProcessingTimeMinutes}m</p>
            <span className="text-[10px] text-gray-400">vs {bottleneck.historicalAverageMinutes}m norm</span>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <span className="text-[10px] font-bold uppercase text-gray-500">Labor Assigned</span>
            <p className="mt-1 text-2xl font-extrabold text-white">{bottleneck.workersAssigned}</p>
            <span className="text-[10px] text-gray-400">associates active</span>
          </div>
        </div>

        {/* Recommendation Card */}
        <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-950/20 p-4">
          <div className="flex items-center gap-2 text-amber-400">
            <Sparkles className="h-4 w-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider">
              System Rebalancing Recommendation
            </h4>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-gray-200">
            {bottleneck.recommendation}
          </p>
          <div className="mt-2 text-[11px] text-gray-400">
            Projected Impact: Reduces average packing queue time from <strong className="text-red-300">18m</strong> down to <strong className="text-green-300">10m</strong> in 28 minutes.
          </div>
        </div>

        {/* Labor Transfer Simulator */}
        <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Execute Workforce Transfer
          </h4>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-gray-400">Source Station (Donor)</label>
              <select
                value={sourceStage}
                onChange={(e) => setSourceStage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-[#0F1219] p-2 text-xs text-white focus:border-blue-500"
              >
                <option value="allocated">Allocation Line (Current: {workerAllocations['allocated'] || 2})</option>
                <option value="created">Order Intake (Current: {workerAllocations['created'] || 1})</option>
                <option value="quality_check">QC Inspection (Current: {workerAllocations['quality_check'] || 3})</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-gray-400">Transfer Count</label>
              <select
                value={transferCount}
                onChange={(e) => setTransferCount(parseInt(e.target.value))}
                className="mt-1 w-full rounded-lg border border-white/10 bg-[#0F1219] p-2 text-xs text-white focus:border-blue-500"
              >
                <option value={1}>1 Worker</option>
                <option value={2}>2 Workers (Recommended)</option>
                <option value={3}>3 Workers (Max Rebalance)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/10 pt-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="btn-rebalance-labor"
            onClick={handleRebalance}
            className="flex items-center gap-1.5 rounded-lg bg-white text-black px-4 py-2 text-xs font-bold shadow-md hover:bg-gray-200 active:scale-95 cursor-pointer"
          >
            <Users className="h-4 w-4" />
            <span>Confirm Labor Reallocation (+{transferCount} Workers)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
