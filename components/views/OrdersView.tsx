'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { Order, OrderPriority } from '@/types/warehouse';
import { PriorityBadge, StageBadge } from '@/components/common/StatusBadge';
import { OrderAllocationModal } from '@/components/modals/OrderAllocationModal';
import { PriorityExplainerModal } from '@/components/modals/PriorityExplainerModal';
import {
  Search,
  ShoppingCart,
  Flame,
  Sparkles,
  ArrowRight,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronRight
} from 'lucide-react';

export function OrdersView() {
  const {
    orders,
    products,
    selectedOrderId,
    setSelectedOrderId,
    advanceOrderStage,
    allocateOrder
  } = useWarehouse();

  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalOrder, setActiveModalOrder] = useState<Order | null>(null);
  const [activePriorityOrder, setActivePriorityOrder] = useState<Order | null>(null);

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some((i) => i.sku.toLowerCase().includes(searchQuery.toLowerCase()) || i.productName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPriority = priorityFilter === 'All' || order.priority === priorityFilter || (priorityFilter === 'at_risk' && order.slaStatus === 'at_risk');

    return matchesSearch && matchesPriority;
  });

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || filteredOrders[0] || orders[0];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Filter Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md md:flex-row md:items-center md:justify-between">
        {/* Search */}
        <div className="relative min-w-[280px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            id="orders-search-input"
            type="text"
            placeholder="Search Order #, Customer, or Product..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-4 text-xs text-white placeholder-gray-500 focus:border-blue-500/50 focus:outline-none"
          />
        </div>

        {/* Priority Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'urgent', 'high', 'normal', 'low', 'at_risk'].map((tab) => (
            <button
              key={tab}
              onClick={() => setPriorityFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
                priorityFilter === tab
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm'
                  : 'bg-[#0F1219] text-gray-400 border border-white/5 hover:text-white'
              }`}
            >
              {tab === 'at_risk' ? '🚨 At Risk' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Layout: Orders List & Detailed Allocation Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Orders List (7 cols) */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Active Queue ({filteredOrders.length} Orders)
            </h3>
            <span className="text-xs text-gray-500">Sorted by Priority Score Engine</span>
          </div>

          <div className="space-y-3">
            {filteredOrders.map((order) => {
              const isSelected = selectedOrder?.id === order.id;

              return (
                <div
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all duration-150 ${
                    isSelected
                      ? 'border-blue-500/50 bg-blue-600/10 shadow-md ring-1 ring-blue-500/30'
                      : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-white">#{order.orderNumber}</span>
                        <PriorityBadge priority={order.priority} />
                        <StageBadge stage={order.stage} />
                      </div>
                      <h4 className="mt-1 text-sm font-semibold text-gray-200">
                        {order.customer.name}
                      </h4>
                      <span className="text-xs text-gray-400">{order.customer.tier}</span>
                    </div>

                    {/* Priority Score Button with Explainer trigger */}
                    <div className="flex flex-col items-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePriorityOrder(order);
                        }}
                        className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-bold text-blue-400 transition hover:border-blue-500/40 hover:bg-white/10 cursor-pointer"
                        title="Click to view explainable score breakdown"
                      >
                        <Flame className="h-3.5 w-3.5 text-red-400" />
                        <span>Score: {order.priorityBreakdown.score}</span>
                        <Info className="h-3 w-3 text-gray-400" />
                      </button>
                      <span className="mt-1 text-[11px] text-gray-400">
                        ${order.totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Order Line Item Previews */}
                  <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2.5 text-xs text-gray-400">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-3.5 w-3.5 text-gray-500" />
                      <span>
                        {order.items.reduce((sum, i) => sum + i.quantity, 0)} units ({order.items.length} SKUs)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-gray-400">
                      <Clock className="h-3.5 w-3.5 text-amber-400" />
                      <span>SLA: {new Date(order.targetDispatchTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Order Smart Allocation Inspector (5 cols) */}
        <div className="lg:col-span-5">
          {selectedOrder ? (
            <div className="sticky top-6 rounded-xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur-md">
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold text-white">
                      #{selectedOrder.orderNumber}
                    </span>
                    <PriorityBadge priority={selectedOrder.priority} />
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-white">
                    {selectedOrder.customer.name}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {selectedOrder.customer.tier} • Created {new Date(selectedOrder.createdAt).toLocaleTimeString()}
                  </p>
                </div>

                <StageBadge stage={selectedOrder.stage} />
              </div>

              {/* Order Items Inventory Status */}
              <div className="mt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Item Inventory Audit
                </h4>
                <div className="mt-2 space-y-2.5">
                  {selectedOrder.items.map((item, idx) => {
                    const prod = products.find((p) => p.sku === item.sku || p.id === item.productId);
                    const isShortage = prod ? prod.availableStock < item.quantity : false;

                    return (
                      <div
                        key={idx}
                        className="rounded-lg border border-white/5 bg-white/5 p-3"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="font-mono text-xs font-bold text-blue-400">
                              {item.sku}
                            </span>
                            <h5 className="text-xs font-semibold text-white">{item.productName}</h5>
                          </div>
                          <span className="font-mono text-xs text-gray-300">
                            Location: <strong>{item.location}</strong>
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-xs border-t border-white/5 pt-2">
                          <span className="text-gray-400">
                            Qty Required: <strong className="text-white">{item.quantity}</strong>
                          </span>
                          <span className="text-gray-400">
                            Primary Stock: <strong className="text-blue-300">{prod?.availableStock || 0}</strong>
                          </span>
                          {isShortage && (
                            <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-300">
                              Shortage
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 🧠 Smart Allocation Recommendation */}
              <div className="mt-5 rounded-xl border border-blue-500/20 bg-blue-600/5 p-4">
                <div className="flex items-center gap-2 text-blue-400">
                  <Sparkles className="h-4 w-4" />
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    Smart Allocation Engine
                  </h4>
                </div>

                <p className="mt-2 text-xs text-gray-200">
                  {selectedOrder.orderNumber === 'ORD-104'
                    ? 'Primary Bin A-12-01 contains 7 units. Found 3 units in Alternate Bin B-14-02. System recommends 100% full allocation via multi-bin routing.'
                    : 'All requested inventory is in stock in primary bins. Ready for immediate picking batch allocation.'}
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    id="btn-open-allocation-modal"
                    onClick={() => setActiveModalOrder(selectedOrder)}
                    className="flex-1 rounded-lg bg-white text-black px-3.5 py-2 text-center text-xs font-bold shadow-md hover:bg-gray-200 active:scale-95 cursor-pointer"
                  >
                    Open Smart Allocation Inspector
                  </button>
                </div>
              </div>

              {/* Stage Progression Quick Trigger */}
              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Current Stage:</span>
                  <span className="font-semibold text-white capitalize">{selectedOrder.stage.replace('_', ' ')}</span>
                </div>

                <div className="mt-3 flex gap-2">
                  {selectedOrder.stage === 'created' && (
                    <button
                      onClick={() => allocateOrder(selectedOrder.id, true)}
                      className="w-full rounded-lg bg-white text-black px-3 py-2 text-xs font-bold hover:bg-gray-200 transition cursor-pointer"
                    >
                      Allocate Inventory
                    </button>
                  )}
                  {selectedOrder.stage === 'allocated' && (
                    <button
                      onClick={() => advanceOrderStage(selectedOrder.id, 'picking')}
                      className="w-full rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-500 transition cursor-pointer"
                    >
                      Start Picking Route
                    </button>
                  )}
                  {selectedOrder.stage === 'picking' && (
                    <button
                      onClick={() => advanceOrderStage(selectedOrder.id, 'packing')}
                      className="w-full rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-500 transition cursor-pointer"
                    >
                      Route to Packing
                    </button>
                  )}
                  {selectedOrder.stage === 'packing' && (
                    <button
                      onClick={() => advanceOrderStage(selectedOrder.id, 'quality_check')}
                      className="w-full rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-500 transition cursor-pointer"
                    >
                      Move to Quality Check
                    </button>
                  )}
                  {selectedOrder.stage === 'quality_check' && (
                    <button
                      onClick={() => advanceOrderStage(selectedOrder.id, 'dispatched')}
                      className="w-full rounded-lg bg-green-600 px-3 py-2 text-xs font-bold text-white hover:bg-green-500 transition cursor-pointer"
                    >
                      Dispatch Order
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-white/5 p-12 text-center text-gray-500">
              Select an order to view allocation details
            </div>
          )}
        </div>
      </div>

      {/* Allocation Modal */}
      {activeModalOrder && (
        <OrderAllocationModal
          order={activeModalOrder}
          onClose={() => setActiveModalOrder(null)}
        />
      )}

      {/* Priority Explainer Modal */}
      {activePriorityOrder && (
        <PriorityExplainerModal
          order={activePriorityOrder}
          onClose={() => setActivePriorityOrder(null)}
        />
      )}
    </div>
  );
}
