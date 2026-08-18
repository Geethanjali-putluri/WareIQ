'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { BottleneckModal } from '@/components/modals/BottleneckModal';
import {
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Users,
  Clock,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { BottleneckAnalysis } from '@/types/warehouse';

export function AnalyticsView() {
  const { bottlenecks, workerAllocations } = useWarehouse();
  const [activeBottleneck, setActiveBottleneck] = useState<BottleneckAnalysis | null>(null);

  const packingBottleneck = bottlenecks.find((b) => b.stage === 'packing') || bottlenecks[0];

  const stationsData = [
    { name: 'Intake / Created', queue: 14, cycleTime: 4, historical: 3.5, workers: workerAllocations['created'] || 1, status: 'normal' },
    { name: 'Allocation', queue: 8, cycleTime: 2, historical: 2, workers: workerAllocations['allocated'] || 2, status: 'normal' },
    { name: 'Picking', queue: 16, cycleTime: 8, historical: 7.5, workers: workerAllocations['picking'] || 4, status: 'normal' },
    { name: 'Packing & Labeling', queue: 32, cycleTime: 18, historical: 11, workers: workerAllocations['packing'] || 2, status: 'bottleneck' },
    { name: 'Quality Inspection', queue: 6, cycleTime: 4, historical: 4.5, workers: workerAllocations['quality_check'] || 3, status: 'normal' },
    { name: 'Dispatch & Staging', queue: 5, cycleTime: 3, historical: 3, workers: workerAllocations['dispatched'] || 2, status: 'normal' }
  ];

  const fastMovers = [
    { sku: 'SSD-707', name: 'SpeedDrive 2TB NVMe SSD', velocity: '14.5 units/day', turnRate: '4.8x', health: 'Critical Stock' },
    { sku: 'MOU-201', name: 'Precision Wireless Mouse', velocity: '9.8 units/day', turnRate: '3.6x', health: 'Healthy' },
    { sku: 'KB-301', name: 'ProMech Mechanical Keyboard', velocity: '8.4 units/day', turnRate: '3.2x', health: 'Healthy' },
    { sku: 'LAP-101', name: 'TechPro Laptop 15" Core i7', velocity: '6.2 units/day', turnRate: '2.9x', health: 'Low Stock' },
    { sku: 'DOCK-110', name: 'Quad-Display Docking Hub', velocity: '5.1 units/day', turnRate: '2.5x', health: 'Healthy' }
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Bottleneck Detection Hero Alert Card */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Critical Bottleneck Detected
                </span>
                <span className="text-xs text-gray-400">Packing Station PK-02</span>
              </div>
              <h3 className="mt-1 text-base font-bold text-white">
                Packing Station queue reached 32 orders (Cycle time: 18m vs 11m standard)
              </h3>
              <p className="mt-1 text-xs text-gray-300 max-w-3xl">
                {packingBottleneck.recommendation}
              </p>
            </div>
          </div>

          <button
            id="btn-open-bottleneck-modal"
            onClick={() => setActiveBottleneck(packingBottleneck)}
            className="flex shrink-0 items-center gap-2 rounded-lg bg-white text-black px-4 py-2.5 text-xs font-bold shadow-md hover:bg-gray-200 active:scale-95 cursor-pointer"
          >
            <Users className="h-4 w-4" />
            <span>Reallocate Labor (+2 Workers)</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Station Queue & Cycle Time Matrix */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Station Throughput & Queue Congestion</h3>
            <p className="text-xs text-gray-400">
              Real-time telemetry measuring active orders and cycle durations
            </p>
          </div>
          <span className="text-xs font-medium text-gray-400">14 Associates Active</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {stationsData.map((station, idx) => {
            const isBottleneck = station.status === 'bottleneck';
            return (
              <div
                key={idx}
                className={`rounded-xl border p-4 transition ${
                  isBottleneck
                    ? 'border-amber-500/40 bg-amber-950/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]'
                    : 'border-white/10 bg-[#0F1219]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-300">{station.name}</span>
                  {isBottleneck && (
                    <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[9px] font-bold text-red-300 uppercase">
                      Congested
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold text-white">{station.queue}</span>
                  <span className="text-[11px] text-gray-500">queued</span>
                </div>

                <div className="mt-3 space-y-1.5 text-[11px] border-t border-white/5 pt-2 text-gray-400">
                  <div className="flex justify-between">
                    <span>Cycle Time:</span>
                    <strong className={isBottleneck ? 'text-red-400' : 'text-gray-200'}>
                      {station.cycleTime}m
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Hist. Average:</span>
                    <span className="text-gray-500">{station.historical}m</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Labor Count:</span>
                    <span className="text-blue-400 font-semibold">{station.workers} associates</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2-Column Analytics: SLA Performance & Fast-Movers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Fulfillment SLA Performance */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white">SLA Dispatch Adherence</h3>
            <span className="rounded bg-green-500/10 border border-green-500/20 px-2 py-0.5 text-xs font-bold text-green-400">
              96.2% On-Time
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-green-400">On-Time Dispatches (Within Cutoff)</span>
                <span className="text-white">179 / 186 (96.2%)</span>
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-white/10">
                <div className="h-full rounded-full bg-green-500" style={{ width: '96.2%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-amber-400">At-Risk Approaching Window (&lt;45m)</span>
                <span className="text-white">5 / 186 (2.7%)</span>
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-white/10">
                <div className="h-full rounded-full bg-amber-500" style={{ width: '2.7%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-red-400">Delayed / Carrier Missed</span>
                <span className="text-white">2 / 186 (1.1%)</span>
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-white/10">
                <div className="h-full rounded-full bg-red-500" style={{ width: '1.1%' }} />
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-white/5 bg-[#0F1219] p-3 text-xs text-gray-300">
            <span className="font-semibold text-blue-400">Operational Takeaway: </span>
            Priority queueing protects 100% of Enterprise VIP orders from SLA penalties over the last 30 operational days.
          </div>
        </div>

        {/* High-Velocity Fast Movers */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white">SKU Velocity & Replenishment Urgency</h3>
            <span className="text-xs text-gray-400">Top Movers</span>
          </div>

          <div className="mt-3 space-y-2.5">
            {fastMovers.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg border border-white/5 bg-[#0F1219] p-2.5 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-400">{item.sku}</span>
                    <span className="font-semibold text-white truncate max-w-[180px]">{item.name}</span>
                  </div>
                  <span className="text-[11px] text-gray-400">Turn Rate: {item.turnRate}</span>
                </div>

                <div className="text-right">
                  <span className="font-bold text-gray-200">{item.velocity}</span>
                  <span
                    className={`block text-[10px] font-semibold ${
                      item.health === 'Critical Stock'
                        ? 'text-red-400'
                        : item.health === 'Low Stock'
                        ? 'text-amber-400'
                        : 'text-green-400'
                    }`}
                  >
                    {item.health}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottleneck Modal */}
      {activeBottleneck && (
        <BottleneckModal
          bottleneck={activeBottleneck}
          onClose={() => setActiveBottleneck(null)}
        />
      )}
    </div>
  );
}
