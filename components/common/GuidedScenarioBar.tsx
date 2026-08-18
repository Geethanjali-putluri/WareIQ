'use client';

import React from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { Sparkles, ArrowRight, RotateCcw, CheckCircle2, AlertTriangle } from 'lucide-react';

export function GuidedScenarioBar() {
  const {
    scenarioStep,
    triggerScenarioNextStep,
    resetAllData,
    setActiveTab,
    setSelectedOrderId,
    setScenarioStepDirect
  } = useWarehouse();

  const steps = [
    {
      title: 'Order #104 Primed',
      description: 'ApexCorp requested 10 TechPro Laptops. Primary Bin holds only 7 (3 shortage).',
      actionLabel: '1. Auto-Allocate 7 + Pull 3 from Alt B-14',
      targetTab: 'orders'
    },
    {
      title: 'Inventory Allocated',
      description: 'Found 3 units in Alternate Bin B-14-02. 100% allocation completed.',
      actionLabel: '2. Launch Optimized Picking',
      targetTab: 'fulfillment'
    },
    {
      title: 'Picking & S-Curve Route',
      description: 'Sorted Zone A → B routing to save 24% walking distance.',
      actionLabel: '3. Move to Packing Station',
      targetTab: 'fulfillment'
    },
    {
      title: 'Packing & Quality Check',
      description: 'Order arrived at QC Station #3 for final chassis and boot inspection.',
      actionLabel: '4. Simulate QC Damage Exception',
      targetTab: 'fulfillment'
    },
    {
      title: 'QC Damage Flagged',
      description: '1 laptop damaged during packaging. Decision Engine recommends B-14 swap.',
      actionLabel: '5. Resolve Exception & Dispatch',
      targetTab: 'exceptions'
    },
    {
      title: 'Lifecycle Complete!',
      description: 'Order #104 dispatched successfully! Physical and reserved inventory updated.',
      actionLabel: 'Reset Scenario Demo',
      targetTab: 'command_center'
    }
  ];

  const current = steps[scenarioStep] || steps[0];

  const handleStepClick = () => {
    if (scenarioStep === 5) {
      resetAllData();
    } else {
      setActiveTab(current.targetTab);
      setSelectedOrderId('ord-104');
      triggerScenarioNextStep();
    }
  };

  return (
    <div
      id="guided-scenario-banner"
      className="relative overflow-hidden rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/80 via-slate-900/90 to-purple-950/70 p-4 shadow-lg backdrop-blur-md"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 border border-indigo-400/30 text-indigo-400">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-indigo-500/30 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                Interactive Hackathon Demo Scenario
              </span>
              <span className="text-xs text-slate-400">
                Step {scenarioStep + 1} of {steps.length}
              </span>
            </div>
            <h4 className="mt-1 text-sm font-semibold text-white">
              {current.title}: <span className="font-normal text-slate-300">{current.description}</span>
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="scenario-action-btn"
            onClick={handleStepClick}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-indigo-500 active:scale-95"
          >
            <span>{current.actionLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            id="scenario-reset-btn"
            onClick={resetAllData}
            title="Reset All Warehouse State"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-400 transition hover:bg-slate-700 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Progress Dots */}
      <div className="mt-3 flex items-center gap-1.5 pt-2 border-t border-indigo-500/10">
        {steps.map((s, idx) => (
          <button
            key={idx}
            onClick={() => {
              setScenarioStepDirect(idx);
              setActiveTab(s.targetTab);
            }}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              idx < scenarioStep
                ? 'bg-indigo-400'
                : idx === scenarioStep
                ? 'bg-cyan-400 ring-2 ring-cyan-400/30'
                : 'bg-slate-800'
            }`}
            title={`Step ${idx + 1}: ${s.title}`}
          />
        ))}
      </div>
    </div>
  );
}
