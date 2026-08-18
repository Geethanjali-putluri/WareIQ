'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { SeverityBadge } from '@/components/common/StatusBadge';
import {
  AlertOctagon,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Clock,
  MapPin,
  HelpCircle,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  PackageX
} from 'lucide-react';
import { OperationalException } from '@/types/warehouse';

export function ExceptionsView() {
  const {
    exceptions,
    resolveException,
    selectedExceptionId,
    setSelectedExceptionId
  } = useWarehouse();

  const [activeStatusFilter, setActiveStatusFilter] = useState<'all' | 'active' | 'resolved'>('active');
  const [selectedExForModal, setSelectedExForModal] = useState<OperationalException | null>(null);

  const filteredExceptions = exceptions.filter((e) => {
    if (activeStatusFilter === 'active') return e.status === 'active';
    if (activeStatusFilter === 'resolved') return e.status === 'resolved';
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Filter Header */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg backdrop-blur-md md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">Active Operational Incident Tickets</h3>
          <p className="text-xs text-slate-400">
            Autonomous diagnosis, inventory reconciliation, and rule-based resolution
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveStatusFilter('active')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              activeStatusFilter === 'active'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            Active ({exceptions.filter((e) => e.status === 'active').length})
          </button>
          <button
            onClick={() => setActiveStatusFilter('resolved')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              activeStatusFilter === 'resolved'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            Resolved ({exceptions.filter((e) => e.status === 'resolved').length})
          </button>
          <button
            onClick={() => setActiveStatusFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              activeStatusFilter === 'all'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            All Tickets
          </button>
        </div>
      </div>

      {/* Exception Cards Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {filteredExceptions.map((ex) => {
          const isResolved = ex.status === 'resolved';

          return (
            <div
              key={ex.id}
              className={`flex flex-col justify-between rounded-xl border p-5 shadow-lg backdrop-blur-md transition-all ${
                isResolved
                  ? 'border-emerald-500/20 bg-slate-900/60 opacity-80'
                  : ex.severity === 'critical'
                  ? 'border-rose-500/30 bg-slate-900/90 shadow-[0_0_20px_rgba(239,68,68,0.06)]'
                  : 'border-amber-500/30 bg-slate-900/90'
              }`}
            >
              <div>
                {/* Header: Ticket ID & Badges */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white">{ex.id}</span>
                    <SeverityBadge severity={ex.severity} />
                    {isResolved && (
                      <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 uppercase">
                        Resolved
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-500" />
                    {ex.detectedAt}
                  </span>
                </div>

                <h4 className="mt-2.5 text-sm font-bold text-white">{ex.title}</h4>
                <p className="mt-1 text-xs text-gray-300">{ex.description}</p>

                {/* Details context tags */}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  {ex.orderNumber && (
                    <span className="rounded bg-white/5 border border-white/10 px-2.5 py-1 font-mono text-blue-400">
                      Order: #{ex.orderNumber}
                    </span>
                  )}
                  {ex.sku && (
                    <span className="rounded bg-white/5 border border-white/10 px-2.5 py-1 font-mono text-indigo-300">
                      SKU: {ex.sku}
                    </span>
                  )}
                  <span className="rounded bg-white/5 border border-white/10 px-2.5 py-1 text-gray-400 capitalize">
                    Stage: {ex.stageOccurred}
                  </span>
                </div>

                {/* Smart Recommendation Box */}
                <div className="mt-4 rounded-xl border border-blue-500/20 bg-blue-600/5 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-400">
                      <Sparkles className="h-4 w-4" />
                      <span>🧠 Decision Engine Recommendation</span>
                    </div>
                  </div>

                  <p className="mt-2 text-xs font-medium text-gray-200 leading-relaxed">
                    {ex.recommendedResolution?.description || ex.systemDecision}
                  </p>

                  <div className="mt-2.5 rounded-lg bg-white/5 p-2.5 text-[11px] text-gray-400 border border-white/10">
                    <strong className="text-gray-300">Root Cause: </strong>
                    {ex.rootCause}
                  </div>
                </div>
              </div>

              {/* Action Resolution Button */}
              <div className="mt-5 border-t border-white/10 pt-3 flex items-center justify-between">
                {isResolved ? (
                  <div className="flex items-center gap-2 text-xs font-semibold text-green-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Resolution Executed & Synchronized</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 w-full justify-end">
                    <button
                      id={`btn-resolve-${ex.id}`}
                      onClick={() => resolveException(ex.id)}
                      className="flex items-center gap-1.5 rounded-lg bg-white text-gray-950 hover:bg-gray-200 px-4 py-2 text-xs font-bold shadow-md transition active:scale-95 cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Apply Recommended Resolution</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
