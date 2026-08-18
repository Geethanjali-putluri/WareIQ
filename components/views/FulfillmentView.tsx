'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { Order, FulfillmentStage } from '@/types/warehouse';
import { PriorityBadge } from '@/components/common/StatusBadge';
import { PickingOptimizerModal } from '@/components/modals/PickingOptimizerModal';
import { OrderAllocationModal } from '@/components/modals/OrderAllocationModal';
import {
  Boxes,
  ShoppingCart,
  HardHat,
  PackageCheck,
  ShieldCheck,
  Truck,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Flame,
  Footprints,
  Clock,
  User,
  Plus
} from 'lucide-react';

export function FulfillmentView() {
  const {
    orders,
    advanceOrderStage,
    reportDamageInQC,
    allocateOrder,
    setActiveTab,
    setSelectedOrderId
  } = useWarehouse();

  const [selectedOrderForPick, setSelectedOrderForPick] = useState<Order | null>(null);
  const [selectedOrderForAlloc, setSelectedOrderForAlloc] = useState<Order | null>(null);

  const columns: { stage: FulfillmentStage; label: string; icon: any; color: string }[] = [
    { stage: 'created', label: 'Created', icon: ShoppingCart, color: 'border-white/10 bg-white/5' },
    { stage: 'allocated', label: 'Allocated', icon: Boxes, color: 'border-white/10 bg-white/5' },
    { stage: 'picking', label: 'Picking', icon: HardHat, color: 'border-white/10 bg-white/5' },
    { stage: 'packing', label: 'Packing', icon: PackageCheck, color: 'border-white/10 bg-white/5' },
    { stage: 'quality_check', label: 'Quality Check', icon: ShieldCheck, color: 'border-white/10 bg-white/5' },
    { stage: 'dispatched', label: 'Dispatched', icon: Truck, color: 'border-white/10 bg-white/5' }
  ];

  const handleSimulateDamage = (order: Order) => {
    const item = order.items[0];
    reportDamageInQC(
      order.id,
      item ? item.sku : 'LAP-101'
    );
    setActiveTab('exceptions');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">Live Operations Kanban</h3>
          <p className="text-xs text-gray-400">
            Real-time pipeline monitoring with automated next-station handoffs
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">
            Active Orders: <strong className="text-white">{orders.length}</strong>
          </span>
          <span className="rounded bg-green-500/10 border border-green-500/20 px-2.5 py-1 text-xs font-bold text-green-400">
            Hub Throughput: 42 units/hr
          </span>
        </div>
      </div>

      {/* Kanban Board Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {columns.map((col) => {
          const Icon = col.icon;
          const stageOrders = orders.filter((o) => o.stage === col.stage);

          return (
            <div
              key={col.stage}
              className={`flex flex-col rounded-xl border ${col.color} p-3.5 shadow-md`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-blue-400" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-200">
                    {col.label}
                  </h4>
                </div>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold text-white">
                  {stageOrders.length}
                </span>
              </div>

              {/* Order Cards List in Column */}
              <div className="mt-3 flex-1 space-y-3 min-h-[350px]">
                {stageOrders.length === 0 ? (
                  <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-white/10 text-center text-xs text-gray-600">
                    No orders
                  </div>
                ) : (
                  stageOrders.map((order) => (
                    <div
                      key={order.id}
                      className="group rounded-xl border border-white/10 bg-[#0F1219] p-3.5 shadow-sm transition hover:border-white/20 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-white">#{order.orderNumber}</span>
                        <PriorityBadge priority={order.priority} />
                      </div>

                      <h5 className="mt-1 text-xs font-semibold text-gray-200 truncate">
                        {order.customer.name}
                      </h5>

                      <p className="mt-1 text-[11px] text-gray-400">
                        {order.items.reduce((s, i) => s + i.quantity, 0)} units • ${order.totalAmount.toLocaleString()}
                      </p>

                      {/* Station specific action buttons */}
                      <div className="mt-3 space-y-1.5 pt-2 border-t border-white/5">
                        {col.stage === 'created' && (
                          <button
                            onClick={() => setSelectedOrderForAlloc(order)}
                            className="flex w-full items-center justify-center gap-1 rounded-md bg-white text-black py-1.5 text-xs font-bold hover:bg-gray-200 transition cursor-pointer"
                          >
                            <Sparkles className="h-3 w-3" />
                            <span>Smart Allocate</span>
                          </button>
                        )}

                        {col.stage === 'allocated' && (
                          <button
                            onClick={() => {
                              setSelectedOrderForPick(order);
                            }}
                            className="flex w-full items-center justify-center gap-1 rounded-md bg-blue-600 text-white py-1.5 text-xs font-bold hover:bg-blue-500 transition cursor-pointer"
                          >
                            <Footprints className="h-3 w-3" />
                            <span>Optimize Pick Route</span>
                          </button>
                        )}

                        {col.stage === 'picking' && (
                          <button
                            onClick={() => advanceOrderStage(order.id, 'packing')}
                            className="flex w-full items-center justify-center gap-1 rounded-md bg-blue-600 text-white py-1.5 text-xs font-bold hover:bg-blue-500 transition cursor-pointer"
                          >
                            <span>Move to Packing</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}

                        {col.stage === 'packing' && (
                          <div className="space-y-1.5">
                            <button
                              onClick={() => advanceOrderStage(order.id, 'quality_check')}
                              className="flex w-full items-center justify-center gap-1 rounded-md bg-blue-600 text-white py-1.5 text-xs font-bold hover:bg-blue-500 transition cursor-pointer"
                            >
                              <span>To Quality Check</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => handleSimulateDamage(order)}
                              className="flex w-full items-center justify-center gap-1 rounded-md bg-red-500/10 border border-red-500/20 py-1 text-[11px] font-medium text-red-400 hover:bg-red-500/20 transition cursor-pointer"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              <span>Simulate Damage</span>
                            </button>
                          </div>
                        )}

                        {col.stage === 'quality_check' && (
                          <div className="space-y-1.5">
                            <button
                              onClick={() => advanceOrderStage(order.id, 'dispatched')}
                              className="flex w-full items-center justify-center gap-1 rounded-md bg-green-600 text-white py-1.5 text-xs font-bold hover:bg-green-500 transition cursor-pointer"
                            >
                              <span>Pass & Dispatch</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => handleSimulateDamage(order)}
                              className="flex w-full items-center justify-center gap-1 rounded-md bg-red-500/10 border border-red-500/20 py-1 text-[11px] font-medium text-red-400 hover:bg-red-500/20 transition cursor-pointer"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              <span>Flag Defect</span>
                            </button>
                          </div>
                        )}

                        {col.stage === 'dispatched' && (
                          <div className="rounded-md bg-green-500/10 border border-green-500/20 py-1.5 text-center text-xs font-semibold text-green-400">
                            Dispatched via Carrier
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Picking Optimizer Modal */}
      {selectedOrderForPick && (
        <PickingOptimizerModal
          order={selectedOrderForPick}
          onClose={() => setSelectedOrderForPick(null)}
        />
      )}

      {/* Order Allocation Modal */}
      {selectedOrderForAlloc && (
        <OrderAllocationModal
          order={selectedOrderForAlloc}
          onClose={() => setSelectedOrderForAlloc(null)}
        />
      )}
    </div>
  );
}
