'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { Order } from '@/types/warehouse';
import { analyzeInventoryAllocation } from '@/lib/decision-engine';
import {
  X,
  Boxes,
  Cpu,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Layers
} from 'lucide-react';
import { PriorityBadge, StageBadge } from '@/components/common/StatusBadge';

interface OrderAllocationModalProps {
  order: Order;
  onClose: () => void;
}

export function OrderAllocationModal({ order, onClose }: OrderAllocationModalProps) {
  const { products, allocateOrder, advanceOrderStage } = useWarehouse();
  const [useAlternates, setUseAlternates] = useState(true);

  const allocationAnalysis = analyzeInventoryAllocation(order, products);
  const primaryItem = allocationAnalysis[0];

  const handleAccept = () => {
    allocateOrder(order.id, useAlternates);
    onClose();
  };

  const handleAcceptAndPick = () => {
    allocateOrder(order.id, useAlternates);
    advanceOrderStage(order.id, 'picking');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0F1219] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-white">Smart Inventory Allocation</span>
              <span className="text-xs font-mono text-blue-400">Order #{order.orderNumber}</span>
              <PriorityBadge priority={order.priority} />
            </div>
            <p className="mt-1 text-xs text-gray-400">
              Customer: <span className="font-medium text-gray-200">{order.customer.name}</span> ({order.customer.tier})
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Inventory Check Table */}
        <div className="mt-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Real-Time SKU Inventory Audit
          </h4>
          <div className="mt-2 space-y-3">
            {allocationAnalysis.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-blue-400">{item.sku}</span>
                    <h5 className="text-sm font-semibold text-white">{item.productName}</h5>
                  </div>
                  <span className="text-xs font-medium text-gray-400">
                    Location: <span className="text-gray-200">{order.items[idx]?.location || 'A-12-01'}</span>
                  </span>
                </div>

                {/* Stock Stats Grid */}
                <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-lg border border-white/5 bg-[#0F1219] p-2">
                    <span className="text-[10px] uppercase font-semibold text-gray-500">Required</span>
                    <p className="text-base font-bold text-white">{item.requiredQuantity}</p>
                  </div>
                  <div className="rounded-lg border border-white/5 bg-[#0F1219] p-2">
                    <span className="text-[10px] uppercase font-semibold text-gray-500">Primary Bin</span>
                    <p className="text-base font-bold text-blue-400">{item.availablePrimaryStock}</p>
                  </div>
                  <div className="rounded-lg border border-white/5 bg-[#0F1219] p-2">
                    <span className="text-[10px] uppercase font-semibold text-gray-500">Alternate Bins</span>
                    <p className="text-base font-bold text-purple-400">{item.alternateUnitsAvailable}</p>
                  </div>
                  <div className="rounded-lg border border-white/5 bg-[#0F1219] p-2">
                    <span className="text-[10px] uppercase font-semibold text-gray-500">Net Shortage</span>
                    <p className={`text-base font-bold ${item.isShortage ? 'text-red-400' : 'text-green-400'}`}>
                      {item.shortageQuantity}
                    </p>
                  </div>
                </div>

                {/* Alternate Storage Locations Search Results */}
                {item.alternateLocationsFound.length > 0 && (
                  <div className="mt-3 rounded-lg border border-blue-500/20 bg-blue-600/5 p-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Alternate Storage Locations Discovered:</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {item.alternateLocationsFound.map((loc) => (
                        <div
                          key={loc.id}
                          className="flex items-center gap-1.5 rounded bg-[#0F1219] border border-blue-500/30 px-2 py-1 text-xs text-blue-300"
                        >
                          <span className="font-mono font-bold">{loc.binCode}</span>
                          <span className="text-[11px] text-gray-400">({loc.quantity} units)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Smart Allocation Recommendation Card */}
        <div className="mt-5 rounded-xl border border-blue-500/20 bg-blue-600/5 p-5 shadow-lg">
          <div className="flex items-center gap-2 text-blue-400">
            <Sparkles className="h-4 w-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider">
              Smart Allocation Recommendation
            </h4>
          </div>

          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-white">
                Recommended Allocation: {useAlternates ? primaryItem?.requiredQuantity : primaryItem?.availablePrimaryStock} / {primaryItem?.requiredQuantity} Units
              </span>
              <span className="text-xs text-green-400 font-semibold">
                {useAlternates ? '(100% Full Batch)' : '(Partial Allocation)'}
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-gray-300">
              <span className="font-semibold text-white">Decision Logic: </span>
              {primaryItem?.decisionReason}
            </p>

            <div className="mt-3 rounded-lg bg-[#0F1219] p-3 text-xs text-gray-300 border border-white/5">
              <span className="font-semibold text-blue-400">Action Plan: </span>
              {primaryItem?.actionPlan}
            </div>
          </div>

          {/* Alternate Pull Toggle */}
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
            <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={useAlternates}
                onChange={(e) => setUseAlternates(e.target.checked)}
                className="h-4 w-4 rounded border-white/10 bg-white/5 text-blue-500 focus:ring-blue-500 cursor-pointer"
              />
              <span>Allow automated multi-bin picking (Bin A-12 + Bin B-14)</span>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/10 pt-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="btn-accept-allocation"
            onClick={handleAccept}
            className="flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-600/10 px-4 py-2 text-xs font-semibold text-blue-400 hover:bg-blue-600/20 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Accept Allocation</span>
          </button>
          <button
            id="btn-accept-and-pick"
            onClick={handleAcceptAndPick}
            className="flex items-center gap-1.5 rounded-lg bg-white text-black px-4 py-2 text-xs font-semibold shadow-md hover:bg-gray-200 active:scale-95 cursor-pointer"
          >
            <span>Accept & Start Picking</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
