'use client';

import React from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import {
  LayoutDashboard,
  Boxes,
  ShoppingCart,
  HardHat,
  AlertTriangle,
  BarChart3,
  Bot
} from 'lucide-react';

export function Sidebar() {
  const { activeTab, setActiveTab, exceptions, alerts } = useWarehouse();

  const activeExceptionCount = exceptions.filter((e) => e.status === 'active').length;
  const criticalAlertCount = alerts.filter((a) => a.severity === 'critical').length;

  const navItems = [
    {
      id: 'command_center',
      label: 'Command Center',
      icon: LayoutDashboard,
      badge: criticalAlertCount > 0 ? `${criticalAlertCount}` : undefined,
      badgeColor: 'bg-red-500/20 text-red-400 border border-red-500/30'
    },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: Boxes
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: ShoppingCart
    },
    {
      id: 'fulfillment',
      label: 'Fulfillment',
      icon: HardHat
    },
    {
      id: 'exceptions',
      label: 'Exceptions',
      icon: AlertTriangle,
      badge: activeExceptionCount > 0 ? `${activeExceptionCount}` : undefined,
      badgeColor: 'bg-red-500/20 text-red-400 border border-red-500/30'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3
    },
    {
      id: 'ai_assistant',
      label: 'AI Assistant',
      icon: Bot,
      badge: 'AI',
      badgeColor: 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
    }
  ];

  return (
    <aside
      id="main-sidebar"
      className="w-64 border-r border-white/10 flex flex-col bg-[#0F1219] shrink-0 text-gray-200 select-none h-screen"
    >
      {/* Brand Header */}
      <div className="p-6 border-b border-white/5">
        <button
          type="button"
          onClick={() => setActiveTab('command_center')}
          className="flex items-center gap-2 mb-1 text-left w-full cursor-pointer group"
        >
          <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <div className="w-3 h-3 bg-white rounded-full"></div>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white group-hover:text-blue-400 transition-colors">WareIQ</h1>
        </button>
        <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">Warehouse Intelligence</p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id ||
            (item.id === 'command_center' && (activeTab === 'dashboard' || activeTab === 'command-center')) ||
            (item.id === 'ai_assistant' && activeTab === 'ai-assistant');

          return (
            <button
              key={item.id}
              type="button"
              id={`nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm font-semibold'
                  : 'text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 transition-colors ${isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-gray-200'}`} />
              <span className="text-sm">{item.label}</span>
              {item.badge && (
                <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-md font-bold ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Operational Telemetry Card & User Profile Footer */}
      <div className="p-4 mt-auto border-t border-white/5 space-y-3">
        <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-xl flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <div className="text-xs">
            <p className="font-bold text-green-400">Operational</p>
            <p className="text-gray-500 text-[11px]">Warehouse Active • 99.8% SLA</p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-1 pt-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs shadow-inner">
            AC
          </div>
          <div className="text-xs">
            <p className="font-semibold text-white">Alex Chen</p>
            <p className="text-gray-500 text-[11px]">Warehouse Manager</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
