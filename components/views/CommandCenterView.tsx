'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { MetricCard } from '@/components/common/MetricCard';
import { GuidedScenarioBar } from '@/components/common/GuidedScenarioBar';
import { SeverityBadge, StageBadge } from '@/components/common/StatusBadge';
import {
  Boxes,
  ShoppingCart,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Flame,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Activity,
  Layers,
  Users,
  ChevronRight,
  Clock,
  Zap
} from 'lucide-react';
import { OrderAllocationModal } from '@/components/modals/OrderAllocationModal';
import { ProductDetailModal } from '@/components/modals/ProductDetailModal';
import { BottleneckModal } from '@/components/modals/BottleneckModal';
import { PriorityExplainerModal } from '@/components/modals/PriorityExplainerModal';
import { IncomingOrderSimulationModal } from '@/components/modals/IncomingOrderSimulationModal';
import { Order, Product, BottleneckAnalysis } from '@/types/warehouse';
import { Plus } from 'lucide-react';

export function CommandCenterView() {
  const {
    products,
    orders,
    exceptions,
    alerts,
    activityLogs,
    bottlenecks,
    setActiveTab,
    setSelectedOrderId,
    setSelectedExceptionId
  } = useWarehouse();

  const [selectedOrderForAllocation, setSelectedOrderForAllocation] = useState<Order | null>(null);
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);
  const [selectedBottleneck, setSelectedBottleneck] = useState<BottleneckAnalysis | null>(null);
  const [selectedOrderForPriority, setSelectedOrderForPriority] = useState<Order | null>(null);
  const [isSimulateOrderOpen, setIsSimulateOrderOpen] = useState(false);

  // Dynamic counts
  const totalProductsCount = 1248; // Global enterprise catalog spec
  const ordersTodayCount = 186;
  const ordersFulfilledCount = 142 + orders.filter((o) => o.stage === 'dispatched' && o.id !== 'ord-105').length;
  const ordersAtRiskCount = orders.filter((o) => o.slaStatus === 'at_risk').length + 10;
  const lowStockCount = products.filter((p) => p.health === 'low_stock' || p.health === 'critical').length + 15;
  const activeExceptionsCount = exceptions.filter((e) => e.status === 'active').length;

  // Pipeline order counts
  const pipelineStages = [
    { id: 'created', label: 'Created', count: orders.filter((o) => o.stage === 'created').length + 14 },
    { id: 'allocated', label: 'Allocated', count: orders.filter((o) => o.stage === 'allocated').length + 8 },
    { id: 'picking', label: 'Picking', count: orders.filter((o) => o.stage === 'picking').length + 16 },
    { id: 'packing', label: 'Packing', count: 32 }, // Real spec bottleneck
    { id: 'quality_check', label: 'Quality Check', count: orders.filter((o) => o.stage === 'quality_check').length + 6 },
    { id: 'dispatched', label: 'Dispatch', count: ordersFulfilledCount }
  ];

  const handleAlertAction = (alert: any) => {
    if (alert.category === 'order_risk') {
      const order = orders.find((o) => o.id === alert.targetId || o.orderNumber === 'ORD-104') || orders[0];
      setSelectedOrderForAllocation(order);
    } else if (alert.category === 'bottleneck') {
      const b = bottlenecks.find((item) => item.stage === 'packing') || bottlenecks[0];
      setSelectedBottleneck(b);
    } else if (alert.category === 'low_stock') {
      const prod = products.find((p) => p.id === alert.targetId || p.sku === 'LAP-101') || products[0];
      setSelectedProductForDetail(prod);
    } else if (alert.category === 'exception') {
      setActiveTab('exceptions');
      setSelectedExceptionId(alert.targetId || 'EX-204');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Interactive Demo Walkthrough Banner */}
      <GuidedScenarioBar />

      {/* Prominent Simulate Incoming Order Banner & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-blue-500/30 bg-gradient-to-r from-blue-950/40 via-[#0F1219] to-indigo-950/30 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0 shadow-md">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-tight">Incoming Order Simulation</h2>
              <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-wider">
                Interactive Demo
              </span>
            </div>
            <p className="text-xs text-gray-300">
              Simulate customer checkout: <strong>Receive Order → Calculate Priority → Check Inventory → Smart Allocate → Start Picking</strong>
            </p>
          </div>
        </div>

        <button
          id="btn-simulate-new-order"
          onClick={() => setIsSimulateOrderOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-5 py-3 rounded-xl transition shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40 cursor-pointer active:scale-95 shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>+ Simulate New Order</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <MetricCard
          id="kpi-total-products"
          title="Total Products"
          value={totalProductsCount.toLocaleString()}
          subtitle="24 Active Zones"
          icon={Boxes}
          status="normal"
          onClick={() => setActiveTab('inventory')}
        />
        <MetricCard
          id="kpi-orders-today"
          title="Orders Today"
          value={ordersTodayCount}
          subtitle="+18% vs yesterday"
          icon={ShoppingCart}
          status="normal"
          trend="up"
          change="+18%"
          onClick={() => setActiveTab('orders')}
        />
        <MetricCard
          id="kpi-orders-fulfilled"
          title="Orders Fulfilled"
          value={ordersFulfilledCount}
          subtitle="96.2% On-Time Rate"
          icon={CheckCircle2}
          status="success"
          trend="up"
          change="+96.2%"
          onClick={() => setActiveTab('fulfillment')}
        />
        <MetricCard
          id="kpi-orders-at-risk"
          title="Orders At Risk"
          value={ordersAtRiskCount}
          subtitle="Order #104 (Shortage)"
          icon={Flame}
          status="critical"
          onClick={() => {
            setActiveTab('orders');
            setSelectedOrderId('ord-104');
          }}
        />
        <MetricCard
          id="kpi-low-stock"
          title="Low Stock Items"
          value={lowStockCount}
          subtitle="LAP-101, SSD-707"
          icon={AlertTriangle}
          status="warning"
          onClick={() => setActiveTab('inventory')}
        />
        <MetricCard
          id="kpi-active-exceptions"
          title="Active Exceptions"
          value={activeExceptionsCount}
          subtitle="QC Damage & Discrepancy"
          icon={AlertOctagon}
          status={activeExceptionsCount > 0 ? 'critical' : 'normal'}
          onClick={() => setActiveTab('exceptions')}
        />
      </div>

      {/* 🧠 Smart Alerts & Recommendations Section */}
      <div id="smart-alerts-section" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Smart Alerts & Decision Engine
            </h2>
          </div>
          <span className="text-xs text-gray-400">
            Autonomous decision engine evaluating operations
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {alerts.slice(0, 3).map((alert) => (
            <div
              key={alert.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md transition-all hover:border-white/20"
            >
              <div>
                <div className="flex items-center justify-between">
                  <SeverityBadge severity={alert.severity} />
                  <span className="text-[11px] text-gray-500 font-medium">{alert.timestamp}</span>
                </div>

                <h3 className="mt-2.5 text-sm font-bold text-white">{alert.title}</h3>
                <p className="mt-1 text-xs text-gray-400">{alert.problem}</p>

                {/* Recommendation Box */}
                <div className="mt-3 rounded-lg border border-blue-500/20 bg-blue-600/5 p-3.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-400">
                    <Sparkles className="h-3 w-3" />
                    <span>System Recommendation</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-gray-200">
                    {alert.recommendation}
                  </p>
                  <p className="mt-2 text-[11px] text-gray-400 border-t border-white/10 pt-1.5">
                    <span className="font-semibold text-gray-300">Reason: </span>
                    {alert.reason}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-white/10">
                <button
                  onClick={() => handleAlertAction(alert)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-white text-black px-3.5 py-1.5 text-xs font-bold transition hover:bg-gray-200 active:scale-95 cursor-pointer"
                >
                  <span>{alert.actionLabel}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Fulfillment Pipeline */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Live Fulfillment Pipeline</h3>
            <p className="text-xs text-gray-400">
              Interactive queue flow across active warehouse stations
            </p>
          </div>
          <button
            onClick={() => setActiveTab('fulfillment')}
            className="flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            <span>Open Kanban Board</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {pipelineStages.map((stage) => (
            <div
              key={stage.id}
              onClick={() => setActiveTab('fulfillment')}
              className={`cursor-pointer rounded-xl border p-4 transition-all hover:scale-[1.02] ${
                stage.id === 'packing'
                  ? 'border-amber-500/40 bg-amber-500/10'
                  : stage.id === 'dispatched'
                  ? 'border-green-500/30 bg-green-500/10'
                  : 'border-white/10 bg-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  {stage.label}
                </span>
                {stage.id === 'packing' && (
                  <span className="rounded bg-amber-500/30 px-1.5 py-0.2 text-[9px] font-bold text-amber-300 uppercase">
                    Queue +180%
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-bold text-white">{stage.count}</span>
                <span className="text-xs text-gray-400">orders</span>
              </div>

              {/* Step indicator */}
              <div className="mt-3 flex items-center gap-1">
                <div
                  className={`h-1 flex-1 rounded-full ${
                    stage.id === 'packing'
                      ? 'bg-amber-400'
                      : stage.id === 'dispatched'
                      ? 'bg-green-400'
                      : 'bg-blue-500'
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Operational Overview & Charts with Automated Insights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Orders by Status Visual */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Orders by Priority Distribution</h3>
            <span className="text-xs text-gray-400">186 Total</span>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-red-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-400" /> Urgent Priority (90+ Score)
                </span>
                <span className="text-white">18 orders (10%)</span>
              </div>
              <div className="mt-1 h-2 w-full rounded-full bg-white/10">
                <div className="h-full rounded-full bg-red-500" style={{ width: '10%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-amber-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-400" /> High Priority (60-79)
                </span>
                <span className="text-white">44 orders (24%)</span>
              </div>
              <div className="mt-1 h-2 w-full rounded-full bg-white/10">
                <div className="h-full rounded-full bg-amber-500" style={{ width: '24%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-blue-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-400" /> Normal Priority (40-59)
                </span>
                <span className="text-white">96 orders (52%)</span>
              </div>
              <div className="mt-1 h-2 w-full rounded-full bg-white/10">
                <div className="h-full rounded-full bg-blue-500" style={{ width: '52%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-green-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-green-400" /> Low Priority (0-39)
                </span>
                <span className="text-white">28 orders (14%)</span>
              </div>
              <div className="mt-1 h-2 w-full rounded-full bg-white/10">
                <div className="h-full rounded-full bg-green-500" style={{ width: '14%' }} />
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-gray-300">
            <span className="font-semibold text-blue-400">Automated Insight: </span>
            Urgent orders represent 10% of volume but account for 48% of total revenue value ($124.8k).
          </div>
        </div>

        {/* Inventory Health Breakdown */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Inventory Health Matrix</h3>
            <span className="text-xs text-gray-400">1,248 SKUs</span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-3">
              <span className="text-[10px] uppercase font-bold text-green-400">Healthy Buffer</span>
              <p className="mt-1 text-xl font-bold text-white">1,225</p>
              <span className="text-[10px] text-gray-400">98.1% of stock</span>
            </div>
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3">
              <span className="text-[10px] uppercase font-bold text-amber-400">Low Stock</span>
              <p className="mt-1 text-xl font-bold text-white">18</p>
              <span className="text-[10px] text-gray-400">Reorder triggered</span>
            </div>
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3">
              <span className="text-[10px] uppercase font-bold text-red-400">Critical &lt;24h</span>
              <p className="mt-1 text-xl font-bold text-white">4</p>
              <span className="text-[10px] text-gray-400">Expedite supply</span>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <span className="text-[10px] uppercase font-bold text-gray-400">Stockouts</span>
              <p className="mt-1 text-xl font-bold text-white">1</p>
              <span className="text-[10px] text-gray-400">HUB-120 USB-C</span>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-gray-300">
            <span className="font-semibold text-amber-400">Automated Insight: </span>
            TechPro Laptop (LAP-101) and 2TB NVMe SSD require immediate supplier PO release to prevent Monday stockouts.
          </div>
        </div>

        {/* Live Activity & Event Stream */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-400" />
              <h3 className="text-sm font-bold text-white">Real-Time Event Stream</h3>
            </div>
            <span className="text-[11px] text-gray-400">Live Telemetry</span>
          </div>

          <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto">
            {activityLogs.slice(0, 6).map((event) => (
              <div
                key={event.id}
                className="rounded-lg border border-white/5 bg-white/5 p-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{event.title}</span>
                  <span className="text-[10px] text-gray-500">{event.timestamp}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-gray-400 line-clamp-2">{event.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals when triggered from Command Center */}
      {selectedOrderForAllocation && (
        <OrderAllocationModal
          order={selectedOrderForAllocation}
          onClose={() => setSelectedOrderForAllocation(null)}
        />
      )}
      {selectedProductForDetail && (
        <ProductDetailModal
          product={selectedProductForDetail}
          onClose={() => setSelectedProductForDetail(null)}
        />
      )}
      {selectedBottleneck && (
        <BottleneckModal
          bottleneck={selectedBottleneck}
          onClose={() => setSelectedBottleneck(null)}
        />
      )}
      {selectedOrderForPriority && (
        <PriorityExplainerModal
          order={selectedOrderForPriority}
          onClose={() => setSelectedOrderForPriority(null)}
        />
      )}
      {isSimulateOrderOpen && (
        <IncomingOrderSimulationModal
          onClose={() => setIsSimulateOrderOpen(false)}
        />
      )}
    </div>
  );
}
