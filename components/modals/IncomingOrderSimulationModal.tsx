'use client';

import React, { useState, useEffect } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { calculateOrderPriority, getPriorityTierFromScore } from '@/lib/decision-engine';
import {
  X,
  ShoppingCart,
  HardHat,
  ArrowRight,
  Sparkles,
  Flame,
  CheckCircle2,
  TrendingUp,
  RefreshCw
} from 'lucide-react';

interface IncomingOrderSimulationModalProps {
  onClose: () => void;
}

type SimulationStep = 'form' | 'received' | 'priority' | 'inventory' | 'allocation' | 'picking';

export function IncomingOrderSimulationModal({ onClose }: IncomingOrderSimulationModalProps) {
  const {
    products,
    orders,
    createNewOrder,
    allocateOrder,
    advanceOrderStage,
    setActiveTab,
    setSelectedOrderId
  } = useWarehouse();

  // Form State
  const [customerName, setCustomerName] = useState('Apex Innovations');
  const [customerTier, setCustomerTier] = useState<'Enterprise VIP' | 'Premium Tier 1' | 'Standard' | 'Wholesale'>('Enterprise VIP');
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products.find((p) => p.sku === 'LAP-101')?.id || products[0]?.id || ''
  );
  const [quantity, setQuantity] = useState<number>(10);
  const [isUrgent, setIsUrgent] = useState<boolean>(true);

  // Simulation Progression State
  const [step, setStep] = useState<SimulationStep>('form');
  const [createdOrderNumber, setCreatedOrderNumber] = useState<string>('ORD-205');
  const [createdOrderId, setCreatedOrderId] = useState<string>('');

  // Selected product details
  const currentProduct = products.find((p) => p.id === selectedProductId) || products[0];

  // Calculate live preview metrics for the form
  const totalAmount = (currentProduct ? currentProduct.sellingPrice : 1299) * quantity;
  const calculatedPriority = React.useMemo(() => {
    return calculateOrderPriority({
      customerTier,
      itemCount: quantity,
      totalAmount,
      createdAt: '2026-08-18T10:00:00.000Z',
      targetDispatchTime: '2026-08-18T11:00:00.000Z',
      isExplicitUrgent: isUrgent
    });
  }, [customerTier, quantity, totalAmount, isUrgent]);

  // Calculate inventory details
  const primaryBinLoc = currentProduct?.locations.find((l) => l.binCode === currentProduct.primaryLocation);
  const primaryBinStock = primaryBinLoc ? primaryBinLoc.quantity : currentProduct?.availableStock || 7;
  const alternateLocs = currentProduct?.locations.filter((l) => l.binCode !== currentProduct.primaryLocation && l.quantity > 0) || [];
  const alternateBinStock = alternateLocs.reduce((sum, l) => sum + l.quantity, 0);
  const totalAvailableAcrossBins = primaryBinStock + alternateBinStock;
  const hasShortageInPrimary = primaryBinStock < quantity;
  const primaryShortageQty = Math.max(0, quantity - primaryBinStock);

  // Handle Form Submission -> Step 1: Received
  const handleStartSimulation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !currentProduct) return;

    // Determine sequence number (defaults to ORD-205 if not yet existing)
    const has205 = orders.some((o) => o.orderNumber === 'ORD-205');
    const orderNum = has205 ? `ORD-${205 + orders.filter((o) => o.orderNumber.startsWith('ORD-20')).length}` : 'ORD-205';
    setCreatedOrderNumber(orderNum);

    // Create the order in state
    const orderId = createNewOrder({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      customerTier,
      items: [{ productId: currentProduct.id, quantity }],
      isUrgent
    });

    setCreatedOrderId(orderId);
    setStep('received');
  };

  // Step 1: Received -> Auto transition to Step 2: Priority after 800ms
  useEffect(() => {
    if (step === 'received') {
      const timer = setTimeout(() => {
        setStep('priority');
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [step]);

  // Handle Accept Allocation -> Step 5: Picking Started
  const handleAcceptAllocation = () => {
    if (!createdOrderId) return;

    // Actually allocate and update warehouse inventory state
    allocateOrder(createdOrderId, true);
    advanceOrderStage(createdOrderId, 'picking');

    setStep('picking');
  };

  const handleNavigateToFulfillment = () => {
    if (createdOrderId) {
      setSelectedOrderId(createdOrderId);
    }
    setActiveTab('fulfillment');
    onClose();
  };

  const handleNavigateToOrders = () => {
    if (createdOrderId) {
      setSelectedOrderId(createdOrderId);
    }
    setActiveTab('orders');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in select-none">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0F1219] p-6 sm:p-8 shadow-2xl text-slate-100 flex flex-col justify-between">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-md">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  {step === 'form' ? 'Simulate Incoming E-Commerce Order' : 'Incoming Order Lifecycle Simulation'}
                </h2>
                <span className="px-2 py-0.5 rounded bg-blue-500/20 border border-blue-500/30 text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                  Live Engine
                </span>
              </div>
              <p className="text-xs text-gray-400">
                {step === 'form'
                  ? 'Simulate order receipt, priority scoring, inventory check, smart allocation, and picking'
                  : `Simulating order workflow for ${createdOrderNumber}`}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stepper Progress Bar (when not in form) */}
        {step !== 'form' && (
          <div className="py-4 border-b border-white/5">
            <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-semibold uppercase tracking-wider">
              <div className={`p-1.5 rounded-lg border ${step === 'received' ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'bg-white/5 border-white/5 text-gray-400'}`}>
                1. Received
              </div>
              <div className={`p-1.5 rounded-lg border ${step === 'priority' ? 'bg-blue-500/20 border-blue-500 text-blue-400' : step === 'inventory' || step === 'allocation' || step === 'picking' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/5 text-gray-500'}`}>
                2. Priority
              </div>
              <div className={`p-1.5 rounded-lg border ${step === 'inventory' ? 'bg-blue-500/20 border-blue-500 text-blue-400' : step === 'allocation' || step === 'picking' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/5 text-gray-500'}`}>
                3. Inventory
              </div>
              <div className={`p-1.5 rounded-lg border ${step === 'allocation' ? 'bg-blue-500/20 border-blue-500 text-blue-400' : step === 'picking' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/5 text-gray-500'}`}>
                4. Allocation
              </div>
              <div className={`p-1.5 rounded-lg border ${step === 'picking' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-white/5 border-white/5 text-gray-500'}`}>
                5. Picking
              </div>
            </div>
          </div>
        )}

        {/* STEP 0: FORM INPUT */}
        {step === 'form' && (
          <form onSubmit={handleStartSimulation} className="py-6 space-y-5">
            {/* Customer Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Customer Name / Account
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Apex Innovations, Vertex Labs, Acme Corp"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
              />
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[11px] text-gray-500">Quick fill:</span>
                {['Apex Innovations', 'Nexus Retail', 'CyberNet Systems'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCustomerName(c)}
                    className="text-[11px] text-blue-400 hover:underline bg-blue-500/10 px-2 py-0.5 rounded cursor-pointer"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Product & Quantity */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Product (Mock Inventory)
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#080B11] px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku}) — {p.availableStock} in stock (${p.sellingPrice})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Customer Priority & Urgency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Customer Priority Tier
                </label>
                <select
                  value={customerTier}
                  onChange={(e) => setCustomerTier(e.target.value as any)}
                  className="w-full rounded-xl border border-white/10 bg-[#080B11] px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="Enterprise VIP">Enterprise VIP (Highest Weight)</option>
                  <option value="Premium Tier 1">Premium Tier 1</option>
                  <option value="Wholesale">Wholesale</option>
                  <option value="Standard">Standard Tier</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Urgency Flag
                </label>
                <label className="flex h-11 cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4">
                  <span className="text-xs text-gray-300 flex items-center gap-2">
                    <Flame className={`h-4 w-4 ${isUrgent ? 'text-red-400' : 'text-gray-500'}`} />
                    <span>Urgent / Expedited SLA</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={isUrgent}
                    onChange={(e) => setIsUrgent(e.target.checked)}
                    className="h-4 w-4 rounded border-white/10 bg-white/5 text-blue-500 focus:ring-blue-500 cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-white/10 flex justify-end">
              <button
                type="submit"
                id="btn-create-order-simulation"
                className="flex items-center gap-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-6 py-3 rounded-xl transition shadow-lg shadow-blue-600/30 cursor-pointer active:scale-95"
              >
                <span>Create Order</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 1: 🛒 NEW ORDER RECEIVED */}
        {step === 'received' && (
          <div className="py-8 space-y-6 text-center animate-in fade-in">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-400 shadow-xl animate-bounce">
              <ShoppingCart className="h-8 w-8" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Step 1 of 5</span>
              <h3 className="text-2xl font-black text-white mt-1">🛒 New Order Received</h3>
              <p className="text-xs text-gray-400 mt-1">Inbound webhook payload captured from customer e-commerce store</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-5 max-w-md mx-auto text-left space-y-3">
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <span className="text-xs text-gray-400">Order ID:</span>
                <span className="text-sm font-mono font-bold text-white">{createdOrderNumber}</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <span className="text-xs text-gray-400">Item & Quantity:</span>
                <span className="text-sm font-bold text-blue-300">
                  {currentProduct?.name || 'Product'} × {quantity}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Priority Engine:</span>
                <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5 animate-pulse">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>Automatically calculating...</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: 🧠 PRIORITY CALCULATED */}
        {step === 'priority' && (
          <div className="py-6 space-y-6 animate-in fade-in">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Step 2 of 5</span>
              <h3 className="text-2xl font-black text-white mt-1 flex items-center justify-center gap-2">
                <span>🧠 Priority:</span>
                <span className={calculatedPriority.score >= 80 ? 'text-red-400' : calculatedPriority.score >= 60 ? 'text-amber-400' : 'text-blue-400'}>
                  {getPriorityTierFromScore(calculatedPriority.score).toUpperCase()} — {calculatedPriority.score}/100
                </span>
              </h3>
              <p className="text-xs text-gray-300 mt-2 font-medium">
                {isUrgent ? 'High urgency + SLA risk' : 'Standard priority queue evaluation'}
              </p>
            </div>

            {/* Decision Engine Breakdown Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="text-[10px] uppercase font-bold text-gray-400">Account Tier</span>
                <p className="text-xs font-bold text-purple-400 mt-1">{customerTier}</p>
                <span className="text-[10px] text-gray-500 font-mono">+{calculatedPriority.customerWeight} pts</span>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="text-[10px] uppercase font-bold text-gray-400">Urgency</span>
                <p className="text-xs font-bold text-red-400 mt-1">{isUrgent ? 'Expedited' : 'Standard'}</p>
                <span className="text-[10px] text-gray-500 font-mono">+{calculatedPriority.urgencyWeight} pts</span>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="text-[10px] uppercase font-bold text-gray-400">SLA Window</span>
                <p className="text-xs font-bold text-amber-400 mt-1">&lt;60 Minutes</p>
                <span className="text-[10px] text-gray-500 font-mono">+{calculatedPriority.slaRiskWeight} pts</span>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <span className="text-[10px] uppercase font-bold text-gray-400">Order Age</span>
                <p className="text-xs font-bold text-blue-400 mt-1">Fresh Inbound</p>
                <span className="text-[10px] text-gray-500 font-mono">+{calculatedPriority.orderAgeWeight} pts</span>
              </div>
            </div>

            <div className="rounded-xl border border-blue-500/20 bg-blue-600/10 p-4 text-xs text-gray-200">
              <span className="font-bold text-blue-400 uppercase tracking-wider">Engine Reason: </span>
              {calculatedPriority.reasons.join('. ')}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setStep('inventory')}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                <span>Check Inventory →</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: 📦 INVENTORY CHECKED */}
        {step === 'inventory' && (
          <div className="py-6 space-y-6 animate-in fade-in">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Step 3 of 5</span>
              <h3 className="text-2xl font-black text-white mt-1">📦 Inventory Checked</h3>
              <p className="text-xs text-gray-400 mt-1">Real-time bin audit for SKU: {currentProduct?.sku} ({currentProduct?.name})</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                <span className="text-[10px] uppercase font-bold text-gray-400">Required Quantity</span>
                <p className="text-2xl font-black text-white mt-1">{quantity}</p>
                <span className="text-[10px] text-gray-400">units</span>
              </div>

              <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-center">
                <span className="text-[10px] uppercase font-bold text-blue-400">Primary Bin ({currentProduct?.primaryLocation})</span>
                <p className="text-2xl font-black text-blue-300 mt-1">{primaryBinStock}</p>
                <span className="text-[10px] text-gray-400">available now</span>
              </div>

              <div className={`rounded-xl border p-4 text-center ${hasShortageInPrimary ? 'border-amber-500/40 bg-amber-500/10' : 'border-emerald-500/30 bg-emerald-500/10'}`}>
                <span className={`text-[10px] uppercase font-bold ${hasShortageInPrimary ? 'text-amber-400' : 'text-emerald-400'}`}>
                  Primary Bin Status
                </span>
                <p className={`text-xl font-black mt-1 ${hasShortageInPrimary ? 'text-amber-300' : 'text-emerald-300'}`}>
                  {hasShortageInPrimary ? `⚠️ Shortage: ${primaryShortageQty} units` : '100% In Stock'}
                </p>
                <span className="text-[10px] text-gray-400">
                  {hasShortageInPrimary ? 'Needs alternate bin scan' : 'Full batch available in primary'}
                </span>
              </div>
            </div>

            {/* Visual Stock Comparison Bar */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-300">Primary Storage Coverage:</span>
                <span className="font-mono font-bold text-white">
                  {Math.min(quantity, primaryBinStock)} / {quantity} units ({Math.round((Math.min(quantity, primaryBinStock) / quantity) * 100)}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round((primaryBinStock / quantity) * 100))}%` }}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={() => setStep('priority')}
                className="text-xs text-gray-400 hover:text-white cursor-pointer"
              >
                ← Back to Priority
              </button>
              <button
                onClick={() => setStep('allocation')}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                <span>View Smart Allocation →</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: 🧠 SMART ALLOCATION RECOMMENDATION */}
        {step === 'allocation' && (
          <div className="py-6 space-y-6 animate-in fade-in">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Step 4 of 5</span>
              <h3 className="text-2xl font-black text-white mt-1">🧠 Smart Allocation</h3>
              <p className="text-xs text-gray-300 mt-1">
                Recommended: <strong className="text-white">Allocate {Math.min(quantity, totalAvailableAcrossBins)}/{quantity} units</strong>
              </p>
            </div>

            {/* Reason Card */}
            <div className="rounded-xl border border-blue-500/30 bg-blue-600/10 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400 mb-1">
                <Sparkles className="h-4 w-4" />
                <span>Decision Engine Recommendation</span>
              </div>
              <p className="text-xs text-gray-200 leading-relaxed">
                <strong>Reason: </strong>
                This order has high priority (Score: {calculatedPriority.score}/100) and available stock should be prioritized for it.
              </p>

              {hasShortageInPrimary && alternateBinStock > 0 && (
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{Math.min(primaryShortageQty, alternateBinStock)} additional units found in Zone B-14 ({alternateLocs[0]?.binCode || 'Bin B-14-02'})</span>
                </div>
              )}
            </div>

            {/* Allocation Plan Breakdown */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Multi-Bin Allocation Plan</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/40 border border-white/5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                    <span className="text-white font-medium">Primary Bin {currentProduct?.primaryLocation}</span>
                  </div>
                  <span className="font-mono font-bold text-blue-400">{Math.min(quantity, primaryBinStock)} units</span>
                </div>

                {hasShortageInPrimary && (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/40 border border-white/5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      <span className="text-white font-medium">Alternate Storage {alternateLocs[0]?.binCode || 'Bin B-14-02'}</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-400">{Math.min(primaryShortageQty, alternateBinStock)} units</span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Button: Accept Allocation */}
            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={() => setStep('inventory')}
                className="text-xs text-gray-400 hover:text-white cursor-pointer"
              >
                ← Back to Inventory
              </button>
              <button
                id="btn-accept-allocation-sim"
                onClick={handleAcceptAllocation}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-6 py-3 rounded-xl transition shadow-lg shadow-emerald-600/30 cursor-pointer active:scale-95"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Accept Allocation</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: 👷 PICKING STARTED */}
        {step === 'picking' && (
          <div className="py-6 space-y-6 animate-in fade-in">
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 shadow-xl mb-3">
                <HardHat className="h-7 w-7" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Step 5 of 5 — Complete</span>
              <h3 className="text-2xl font-black text-white mt-1">👷 Picking Started</h3>
              <p className="text-xs text-gray-400 mt-1">Physical picking wave triggered and dispatched to warehouse floor RF terminals</p>
            </div>

            {/* Summary Details */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-b border-white/10 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-gray-500 block">Order ID</span>
                  <span className="text-sm font-mono font-bold text-white">{createdOrderNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-gray-500 block">Products</span>
                  <span className="text-xs font-bold text-white truncate block">{currentProduct?.name}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-gray-500 block">Quantity</span>
                  <span className="text-xs font-bold text-blue-400">{quantity} units</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-gray-500 block">Order Status</span>
                  <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-bold text-[10px] uppercase">
                    Picking
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-semibold text-gray-500 block">Warehouse Locations:</span>
                <span className="font-medium text-gray-200 mt-0.5 block">
                  {currentProduct?.primaryLocation} (Primary) {hasShortageInPrimary ? `+ ${alternateLocs[0]?.binCode || 'B-14-02'} (Zone B)` : ''}
                </span>
              </div>

              {/* Optimized Picking Route Result */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                    <span className="font-bold text-white text-xs sm:text-sm">
                      Optimized route: {hasShortageInPrimary ? 'Zone A → Zone B' : 'Zone A'}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    24% Distance Saved
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-gray-300">
                  Clustered S-curve path eliminating aisle backtracking. Dispatched to Picker terminal #04.
                </p>
              </div>
            </div>

            {/* Navigation Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                onClick={onClose}
                className="w-full sm:w-auto text-xs text-gray-400 hover:text-white px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 cursor-pointer"
              >
                Close & Return to Dashboard
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={handleNavigateToOrders}
                  className="flex-1 sm:flex-none text-xs font-semibold text-gray-200 bg-white/10 hover:bg-white/15 px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  View in Orders Table
                </button>
                <button
                  onClick={handleNavigateToFulfillment}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-lg shadow-blue-600/30 cursor-pointer active:scale-95"
                >
                  <span>View in Fulfillment Board →</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
