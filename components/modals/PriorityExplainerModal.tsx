'use client';

import React from 'react';
import { Order } from '@/types/warehouse';
import { X, ShieldAlert, Clock, Award, Flame, CheckCircle, Info } from 'lucide-react';
import { PriorityBadge } from '@/components/common/StatusBadge';

interface PriorityExplainerModalProps {
  order: Order;
  onClose: () => void;
}

export function PriorityExplainerModal({ order, onClose }: PriorityExplainerModalProps) {
  const pb = order.priorityBreakdown;

  const factors = [
    {
      title: 'Order Urgency',
      weight: '40% Weight',
      score: pb.urgencyWeight,
      maxScore: 40,
      icon: Flame,
      color: 'text-rose-400',
      barColor: 'bg-rose-500',
      description: 'Derived from explicit urgency flags, high order valuation, and items-in-batch load.'
    },
    {
      title: 'Customer Priority Tier',
      weight: '25% Weight',
      score: pb.customerWeight,
      maxScore: 25,
      icon: Award,
      color: 'text-indigo-400',
      barColor: 'bg-indigo-500',
      description: `Account Tier: ${order.customer.tier}. Enterprise & Premium clients receive priority queue slots.`
    },
    {
      title: 'Order Age & Queue Wait',
      weight: '20% Weight',
      score: pb.orderAgeWeight,
      maxScore: 20,
      icon: Clock,
      color: 'text-amber-400',
      barColor: 'bg-amber-500',
      description: 'Increases linearly the longer an order remains unfulfilled to prevent stale backlogs.'
    },
    {
      title: 'SLA Risk & Cutoff Window',
      weight: '15% Weight',
      score: pb.slaRiskWeight,
      maxScore: 15,
      icon: ShieldAlert,
      color: 'text-cyan-400',
      barColor: 'bg-cyan-500',
      description: 'Escalates when the delivery carrier departure window is approaching cutoff threshold.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0F1219] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-white">Priority Decision Engine</span>
              <span className="text-xs font-mono text-blue-400">Order #{order.orderNumber}</span>
              <PriorityBadge priority={order.priority} />
            </div>
            <p className="mt-1 text-xs text-gray-400">
              Explainable deterministic business logic score breakdown
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Overall Score Badge Banner */}
        <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Composite Priority Score
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{pb.score}</span>
              <span className="text-sm font-semibold text-gray-400">/ 100</span>
              <span className="ml-2 rounded bg-white/10 px-2 py-0.5 text-xs font-bold uppercase text-blue-400">
                {order.priority} Priority Tier
              </span>
            </div>
          </div>

          <div className="text-right text-xs text-gray-400">
            <p>Score Classification:</p>
            <p className="font-medium text-gray-300">80–100: Urgent • 60–79: High</p>
            <p className="font-medium text-gray-300">40–59: Normal • 0–39: Low</p>
          </div>
        </div>

        {/* 4 Factor Component Breakdown */}
        <div className="mt-5 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Algorithmic Component Weights
          </h4>
          {factors.map((factor, idx) => {
            const Icon = factor.icon;
            const percentage = Math.round((factor.score / factor.maxScore) * 100);
            return (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-white/5 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 ${factor.color}`} />
                    <span className="text-xs font-semibold text-white">{factor.title}</span>
                    <span className="text-[10px] text-gray-400">({factor.weight})</span>
                  </div>
                  <span className="text-xs font-bold text-white">
                    {factor.score} <span className="text-gray-500 font-normal">/ {factor.maxScore} pts</span>
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${factor.barColor}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <p className="mt-1.5 text-[11px] text-gray-400">{factor.description}</p>
              </div>
            );
          })}
        </div>

        {/* Explainable Reasons List */}
        <div className="mt-5 rounded-xl border border-blue-500/20 bg-blue-600/5 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400">
            <Info className="h-4 w-4" />
            <span>Why this order received this priority rating:</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-gray-300">
            {pb.reasons.map((reason, rIdx) => (
              <li key={rIdx} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-blue-400 shrink-0" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
          <button
            onClick={onClose}
            className="rounded-lg bg-white text-black px-4 py-2 text-xs font-bold shadow-md hover:bg-gray-200 cursor-pointer"
          >
            Close Explainer
          </button>
        </div>
      </div>
    </div>
  );
}
