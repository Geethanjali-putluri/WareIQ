'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { Order } from '@/types/warehouse';
import { optimizePickingRoute } from '@/lib/decision-engine';
import {
  X,
  Footprints,
  Sparkles,
  MapPin,
  CheckCircle2,
  ArrowRight,
  TrendingDown,
  Layers,
  Circle
} from 'lucide-react';
import { PriorityBadge } from '@/components/common/StatusBadge';

interface PickingOptimizerModalProps {
  order: Order;
  onClose: () => void;
}

export function PickingOptimizerModal({ order, onClose }: PickingOptimizerModalProps) {
  const { products, advanceOrderStage } = useWarehouse();
  const optimization = optimizePickingRoute(order, products);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const toggleStep = (stepNumber: number) => {
    if (completedSteps.includes(stepNumber)) {
      setCompletedSteps(completedSteps.filter((s) => s !== stepNumber));
    } else {
      setCompletedSteps([...completedSteps, stepNumber]);
    }
  };

  const handleCompletePicking = () => {
    advanceOrderStage(order.id, 'packing');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0F1219] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-white">Algorithmic Picking Optimizer</span>
              <span className="text-xs font-mono text-blue-400">Order #{order.orderNumber}</span>
              <PriorityBadge priority={order.priority} />
            </div>
            <p className="mt-1 text-xs text-gray-400">
              Assigned Picker: <span className="font-semibold text-gray-200">{order.assignedPicker || 'Sarah Jenkins'}</span> • Handheld Terminal #H-08
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Optimization Stats Banner */}
        <div className="mt-5 rounded-xl border border-blue-500/20 bg-blue-600/5 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-300">
                  Picking Path Optimization
                </h4>
                <p className="text-xs text-gray-300">
                  Estimated walking distance reduced by <span className="font-bold text-green-400">{optimization.reductionPercentage}%</span>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-right">
              <div className="rounded-lg border border-white/10 bg-[#0F1219] px-3 py-1.5">
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Naive Path</span>
                <span className="text-xs text-gray-400 line-through">{optimization.originalDistanceEstimate}m</span>
              </div>
              <div className="rounded-lg border border-green-500/30 bg-green-950/20 px-3 py-1.5">
                <span className="text-[10px] text-green-400 uppercase font-bold block">Optimized</span>
                <span className="text-sm font-bold text-green-300">{optimization.optimizedDistanceEstimate}m</span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-gray-400 border-t border-white/5 pt-2">
            <span className="font-semibold text-gray-300">Routing Algorithm: </span>
            {optimization.reason}
          </p>
        </div>

        {/* Picking Route Steps */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Optimized Sequential Pick List
            </h4>
            <span className="text-xs text-gray-400">
              {completedSteps.length} of {optimization.optimizedRoute.length} items scanned
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            {optimization.optimizedRoute.map((step) => {
              const isChecked = completedSteps.includes(step.stepNumber);
              return (
                <div
                  key={step.stepNumber}
                  onClick={() => toggleStep(step.stepNumber)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition-all ${
                    isChecked
                      ? 'border-green-500/30 bg-green-950/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button className="text-gray-400 hover:text-white">
                      {isChecked ? (
                        <CheckCircle2 className="h-5 w-5 text-green-400" />
                      ) : (
                        <Circle className="h-5 w-5 text-gray-600" />
                      )}
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs font-bold text-white">
                          Stop #{step.stepNumber}
                        </span>
                        <span className="font-mono text-xs text-blue-400 font-bold">{step.sku}</span>
                      </div>
                      <p className="text-xs font-semibold text-gray-200 mt-0.5">{step.productName}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div className="flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-950/20 px-2.5 py-1 text-xs text-purple-300 font-mono font-bold">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{step.location}</span>
                    </div>
                    <div className="text-xs font-bold text-white">
                      Qty: <span className="text-blue-400">{step.quantity}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/10 pt-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            Close
          </button>
          <button
            id="btn-complete-picking"
            onClick={handleCompletePicking}
            className="flex items-center gap-1.5 rounded-lg bg-white text-black px-4 py-2 text-xs font-semibold shadow-md hover:bg-gray-200 active:scale-95 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Mark Picked & Route to Packing</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
