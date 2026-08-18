'use client';

import React from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { Product } from '@/types/warehouse';
import {
  X,
  Boxes,
  MapPin,
  Sparkles,
  ArrowUpRight,
  TrendingDown,
  Clock,
  CheckCircle2,
  AlertOctagon,
  ShieldCheck,
  RotateCw
} from 'lucide-react';
import { HealthBadge } from '@/components/common/StatusBadge';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { executeReorder } = useWarehouse();

  const isLowStock = product.availableStock <= product.reorderLevel;
  const suggestedQty = product.reorderQuantity || 40;

  const handleReorder = () => {
    executeReorder(product.id, suggestedQty);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0F1219] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-blue-400">{product.sku}</span>
              <HealthBadge health={product.health} />
            </div>
            <h3 className="mt-1 text-lg font-bold text-white">{product.name}</h3>
            <p className="text-xs text-gray-400">
              Category: <span className="text-gray-200">{product.category}</span> • Primary Bin: <span className="text-blue-400 font-mono font-semibold">{product.primaryLocation}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stock Breakdown Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
            <span className="text-[10px] font-bold uppercase text-gray-500">Available Stock</span>
            <p className="mt-1 text-2xl font-extrabold text-white">{product.availableStock}</p>
            <span className="text-[10px] text-gray-400">Ready for pick</span>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
            <span className="text-[10px] font-bold uppercase text-gray-500">Reserved Stock</span>
            <p className="mt-1 text-2xl font-extrabold text-purple-400">{product.reservedStock}</p>
            <span className="text-[10px] text-gray-400">In active orders</span>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
            <span className="text-[10px] font-bold uppercase text-gray-500">Damaged / QC</span>
            <p className={`mt-1 text-2xl font-extrabold ${product.damagedStock > 0 ? 'text-red-400' : 'text-gray-400'}`}>
              {product.damagedStock}
            </p>
            <span className="text-[10px] text-gray-400">Quarantined</span>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
            <span className="text-[10px] font-bold uppercase text-gray-500">Reorder Level</span>
            <p className="mt-1 text-2xl font-extrabold text-amber-400">{product.reorderLevel}</p>
            <span className="text-[10px] text-gray-400">Min safe threshold</span>
          </div>
        </div>

        {/* Multi-Location Inventory Breakdown */}
        <div className="mt-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Physical Warehouse Bin Storage
          </h4>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {product.locations.map((loc) => (
              <div
                key={loc.id}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-3"
              >
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-400" />
                  <div>
                    <span className="font-mono text-xs font-bold text-white">{loc.binCode}</span>
                    <span className="block text-[10px] text-gray-500">
                      Zone {loc.zone} • Aisle {loc.aisle}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-white">{loc.quantity}</span>
                  <span className="block text-[10px] text-gray-400">units</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Smart Reorder Recommendation */}
        <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-950/10 p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-400">
              <Sparkles className="h-4 w-4" />
              <h4 className="text-xs font-bold uppercase tracking-wider">
                Smart Replenishment Recommendation
              </h4>
            </div>
            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
              {isLowStock ? 'Action Advised' : 'Optimal Buffer'}
            </span>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-white">
                Suggested Reorder Quantity: <span className="text-amber-400 font-extrabold text-lg">{suggestedQty} units</span>
              </span>
              <span className="text-xs text-gray-400">(${(suggestedQty * product.unitCost).toLocaleString()})</span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-gray-300">
              <span className="font-semibold text-white">Algorithmic Reasoning: </span>
              {isLowStock
                ? `Current available stock (${product.availableStock}) is below the reorder threshold (${product.reorderLevel}). Factoring in ${product.reservedStock} reserved units and average velocity of ${product.dailyDemand} units/day, stockout risk is elevated during the ${product.leadTimeDays}-day supplier replenishment cycle.`
                : `Inventory levels are currently within safe buffer thresholds. Recommended safety batch size of ${suggestedQty} units can be scheduled on next regular cycle.`}
            </p>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              id="btn-create-reorder"
              onClick={handleReorder}
              className="flex items-center gap-1.5 rounded-lg bg-white text-black px-4 py-2 text-xs font-semibold shadow-md transition hover:bg-gray-200 active:scale-95 cursor-pointer"
            >
              <RotateCw className="h-4 w-4" />
              <span>Execute Reorder Recommendation (+{suggestedQty} Units)</span>
            </button>
          </div>
        </div>

        {/* Recent Inventory Movements */}
        <div className="mt-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Recent Inventory Movement History
          </h4>
          <div className="mt-2 space-y-2">
            {product.recentMovements.length === 0 ? (
              <p className="text-xs text-gray-500">No recent movement transactions recorded today.</p>
            ) : (
              product.recentMovements.map((mov) => (
                <div
                  key={mov.id}
                  className="flex items-center justify-between rounded-lg border border-white/5 bg-[#0F1219] p-2.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-gray-500" />
                    <span className="text-gray-400">{mov.timestamp}</span>
                    <span className="font-semibold text-gray-200">{mov.reason}</span>
                    {mov.referenceOrder && (
                      <span className="font-mono text-blue-400">({mov.referenceOrder})</span>
                    )}
                  </div>
                  <span
                    className={`font-mono font-bold ${
                      mov.type === 'inbound'
                        ? 'text-green-400'
                        : mov.type === 'outbound'
                        ? 'text-amber-400'
                        : 'text-purple-400'
                    }`}
                  >
                    {mov.type === 'inbound' ? '+' : '-'}{mov.quantity} units
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
