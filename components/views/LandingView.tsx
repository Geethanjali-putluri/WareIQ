'use client';

import React from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import {
  ArrowRight,
  Boxes,
  Layers,
  AlertTriangle,
  Zap,
  Activity,
  Bot,
  ShieldCheck,
  Cpu,
  BarChart3,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Sparkles
} from 'lucide-react';

export function LandingView() {
  const { setActiveTab } = useWarehouse();

  const workflowSteps = [
    {
      step: '01',
      title: 'Monitor',
      desc: 'Real-time telemetry across inventory levels, order velocity, and fulfillment stages.',
      icon: Activity,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10 border-blue-500/20'
    },
    {
      step: '02',
      title: 'Detect',
      desc: 'Proactive detection of SLA breaches, physical stockouts, and packing bottlenecks.',
      icon: AlertTriangle,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20'
    },
    {
      step: '03',
      title: 'Decide',
      desc: 'Algorithmic decision engine produces explainable multi-bin and workforce allocation plans.',
      icon: Cpu,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10 border-purple-500/20'
    },
    {
      step: '04',
      title: 'Act',
      desc: 'Execute one-click routing optimizations, cross-trained labor reallocations, and PO reorders.',
      icon: Zap,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20'
    }
  ];

  const features = [
    {
      title: 'Smart Inventory',
      desc: 'Real-time multi-bin tracking, automated alternate location discovery, and dynamic velocity-based replenishment levels.',
      icon: Boxes,
      badge: 'Multi-Bin Aware'
    },
    {
      title: 'Intelligent Order Prioritization',
      desc: 'Explainable composite priority scoring (0–100) weighing explicit urgency, VIP customer tiers, order age, and SLA cutoff windows.',
      icon: Layers,
      badge: 'Deterministic'
    },
    {
      title: 'Exception Resolution',
      desc: 'Instant root-cause diagnostics for damaged goods and bin discrepancies with guided one-click resolution protocols.',
      icon: AlertTriangle,
      badge: 'Actionable'
    },
    {
      title: 'Fulfillment Optimization',
      desc: 'S-curve picking path travel reduction, real-time station bottleneck detection, and dynamic workforce rebalancing.',
      icon: TrendingUp,
      badge: 'High Throughput'
    }
  ];

  return (
    <div className="min-h-screen bg-[#080B11] text-slate-100 flex flex-col selection:bg-blue-500/30">
      {/* Top Navigation Bar */}
      <header className="w-full border-b border-white/10 bg-[#0F1219]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30">
              <div className="w-3.5 h-3.5 bg-white rounded-full"></div>
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">WareIQ</span>
              <span className="ml-2 text-[10px] uppercase tracking-widest text-gray-400 font-semibold border-l border-white/10 pl-2">
                Warehouse Intelligence
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Live Engine Ready</span>
            </div>
            <button
              onClick={() => setActiveTab('command_center')}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow-lg shadow-blue-600/20 cursor-pointer active:scale-95"
            >
              <span>Launch App</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 sm:py-16 w-full flex flex-col gap-16">
        {/* Hero Section */}
        <section className="text-center max-w-4xl mx-auto flex flex-col items-center pt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Next-Generation Operational Intelligence</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Don&apos;t just manage your warehouse.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
              Make it smarter.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-gray-300 leading-relaxed max-w-3xl">
            An intelligent warehouse operations platform that monitors inventory, prioritizes orders, detects operational risks, and recommends actions throughout the fulfillment lifecycle.
          </p>

          {/* Primary CTA Button */}
          <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
            <button
              id="btn-enter-command-center"
              onClick={() => setActiveTab('command_center')}
              className="flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-500 text-white text-base font-bold px-8 py-4 rounded-xl transition-all shadow-xl shadow-blue-600/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <span>Enter Command Center</span>
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              onClick={() => setActiveTab('ai_assistant')}
              className="flex items-center justify-center gap-2 bg-[#0F1219] hover:bg-white/5 text-gray-300 border border-white/10 text-sm font-semibold px-6 py-4 rounded-xl transition cursor-pointer"
            >
              <Bot className="h-4 w-4 text-blue-400" />
              <span>Ask WareIQ Intelligence</span>
            </button>
          </div>
        </section>

        {/* Visual Workflow Section: Monitor -> Detect -> Decide -> Act */}
        <section className="rounded-2xl border border-white/10 bg-[#0F1219] p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-2">Continuous Operational Loop</h2>
            <div className="text-2xl font-bold text-white tracking-tight flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
              <span className="text-blue-400">Monitor</span>
              <span className="text-gray-600">→</span>
              <span className="text-amber-400">Detect</span>
              <span className="text-gray-600">→</span>
              <span className="text-purple-400">Decide</span>
              <span className="text-gray-600">→</span>
              <span className="text-emerald-400">Act</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {workflowSteps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-white/5 bg-white/5 p-5 relative flex flex-col justify-between hover:border-white/20 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${item.bgColor}`}>
                        <Icon className={`h-5 w-5 ${item.color}`} />
                      </div>
                      <span className="text-xs font-mono font-bold text-gray-500">{item.step}</span>
                    </div>
                    <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4 Feature Highlights */}
        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Core Operational Capabilities</h2>
              <p className="text-xs text-gray-400 mt-1">Built to handle complex, high-throughput commercial warehouse environments</p>
            </div>
            <button
              onClick={() => setActiveTab('command_center')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
            >
              <span>Explore Live Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-[#0F1219] p-6 flex items-start gap-4 hover:border-blue-500/30 transition-all group"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5 text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-white">{feat.title}</h3>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-400">
                        {feat.badge}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed mt-2">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Access Footer Callout */}
        <section className="rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-950/40 via-[#0F1219] to-purple-950/30 p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-xl font-bold text-white">Ready to inspect active warehouse operations?</h3>
            <p className="text-xs text-gray-300">
              Live tracking: 186 active orders, Order #104 multi-bin allocation, and packing line bottleneck telemetry.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('command_center')}
            className="flex items-center gap-2 bg-white text-black hover:bg-gray-200 text-xs font-bold px-6 py-3.5 rounded-xl transition shadow-lg shrink-0 cursor-pointer active:scale-95"
          >
            <span>Enter Command Center →</span>
          </button>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#0F1219] py-6 text-center text-xs text-gray-500">
        <p>WareIQ • Intelligent Warehouse Operations Platform</p>
      </footer>
    </div>
  );
}
