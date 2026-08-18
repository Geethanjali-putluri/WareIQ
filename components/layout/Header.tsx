'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import {
  Search,
  Bell,
  Plus,
  ShieldCheck,
  Zap,
  Sparkles,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { SeverityBadge } from '@/components/common/StatusBadge';

interface HeaderProps {
  onOpenCreateOrder: () => void;
}

export function Header({ onOpenCreateOrder }: HeaderProps) {
  const {
    activeTab,
    alerts,
    exceptions,
    setActiveTab,
    setSelectedOrderId,
    setSelectedExceptionId
  } = useWarehouse();

  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const titles: Record<string, { title: string; subtitle: string }> = {
    command_center: {
      title: 'Warehouse Command Center',
      subtitle: 'Real-time operational overview and explainable decision recommendations'
    },
    inventory: {
      title: 'Inventory Intelligence',
      subtitle: 'Monitor stock health, bins, and autonomous replenishment triggers'
    },
    orders: {
      title: 'Order Management & Priority Engine',
      subtitle: 'Deterministic priority scoring and multi-bin smart inventory allocation'
    },
    fulfillment: {
      title: 'Fulfillment Operations',
      subtitle: 'Kanban stage execution with algorithmic picking route optimization'
    },
    exceptions: {
      title: 'Exception Center',
      subtitle: 'Detect problems, evaluate root causes, and execute recommended resolutions'
    },
    analytics: {
      title: 'Operational Intelligence & Analytics',
      subtitle: 'Bottleneck queue telemetry, cycle times, and dynamic labor rebalancing'
    },
    ai_assistant: {
      title: 'WareIQ Intelligence Assistant',
      subtitle: 'Conversational reasoning powered by live warehouse ground truth telemetry'
    }
  };

  const current = titles[activeTab] || titles.command_center;
  const activeAlerts = alerts.slice(0, 5);

  return (
    <header className="relative z-20 flex h-16 items-center justify-between border-b border-white/10 bg-[#0B0E14]/80 px-8 backdrop-blur-md shrink-0">
      {/* Title / Subtitle */}
      <div>
        <h2 className="text-lg font-semibold text-white">{current.title}</h2>
        <p className="text-xs text-gray-400">{current.subtitle}</p>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-5">
        {/* Search Bar */}
        <div className="relative hidden md:block">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs">🔍</span>
          <input
            id="global-search-input"
            type="text"
            placeholder="Search ID, SKU, Order..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-full py-1.5 pl-8 pr-4 text-xs w-64 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500/50"
          />
        </div>

        {/* Create Order Button */}
        <button
          id="btn-header-create-order"
          onClick={onOpenCreateOrder}
          className="flex items-center gap-1.5 rounded-lg bg-white text-black px-3.5 py-1.5 text-xs font-bold shadow-md hover:bg-gray-200 transition active:scale-95 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Order</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative flex items-center gap-4">
          <div className="relative">
            <button
              id="btn-header-notifications"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-white/5 rounded-full cursor-pointer text-gray-300 transition"
            >
              <span>🔔</span>
              {activeAlerts.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0B0E14]"></span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-96 rounded-xl border border-white/10 bg-[#0F1219] p-4 shadow-2xl backdrop-blur-xl z-50">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-amber-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Smart Operational Alerts
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-400">{activeAlerts.length} Active</span>
                </div>

                <div className="mt-3 space-y-2.5 max-h-80 overflow-y-auto">
                  {activeAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      onClick={() => {
                        setShowNotifications(false);
                        if (alert.category === 'order_risk') {
                          setActiveTab('orders');
                          setSelectedOrderId('ord-104');
                        } else if (alert.category === 'exception') {
                          setActiveTab('exceptions');
                          setSelectedExceptionId(alert.targetId || 'EX-204');
                        } else if (alert.category === 'bottleneck') {
                          setActiveTab('analytics');
                        } else {
                          setActiveTab('inventory');
                        }
                      }}
                      className="cursor-pointer rounded-lg border border-white/5 bg-white/5 p-3 transition hover:border-white/20 hover:bg-white/10"
                    >
                      <div className="flex items-center justify-between">
                        <SeverityBadge severity={alert.severity} />
                        <span className="text-[10px] text-gray-400">{alert.timestamp}</span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-white">{alert.title}</p>
                      <p className="mt-0.5 text-[11px] text-gray-400 line-clamp-2">{alert.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="h-7 w-[1px] bg-white/10 hidden sm:block"></div>
          
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Session</p>
            <p className="text-xs text-blue-400 font-mono font-medium">06:42:15 Active</p>
          </div>
        </div>
      </div>
    </header>
  );
}
