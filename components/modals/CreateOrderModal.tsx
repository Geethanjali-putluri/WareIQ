'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { calculateOrderPriority, getPriorityTierFromScore } from '@/lib/decision-engine';
import {
  X,
  Plus,
  Trash2,
  Sparkles,
  Flame,
  CheckCircle2,
  ShoppingCart
} from 'lucide-react';
import { PriorityBadge } from '@/components/common/StatusBadge';

interface CreateOrderModalProps {
  onClose: () => void;
}

export function CreateOrderModal({ onClose }: CreateOrderModalProps) {
  const { products, createNewOrder, setActiveTab, setSelectedOrderId } = useWarehouse();

  const [customerName, setCustomerName] = useState('');
  const [customerTier, setCustomerTier] = useState<'Enterprise VIP' | 'Premium Tier 1' | 'Standard' | 'Wholesale'>('Enterprise VIP');
  const [isUrgent, setIsUrgent] = useState(false);
  const [selectedItems, setSelectedItems] = useState<{ productId: string; quantity: number }[]>([
    { productId: products[0]?.id || '', quantity: 2 }
  ]);

  // Live priority preview calculation using deterministic mock timestamp
  const totalAmount = selectedItems.reduce((sum, item) => {
    const p = products.find((prod) => prod.id === item.productId);
    return sum + (p ? p.sellingPrice * item.quantity : 0);
  }, 0);

  const totalQty = selectedItems.reduce((sum, i) => sum + i.quantity, 0);

  const previewPriority = calculateOrderPriority({
    customerTier,
    itemCount: totalQty,
    totalAmount,
    createdAt: '2026-08-18T10:00:00.000Z',
    targetDispatchTime: '2026-08-18T11:30:00.000Z',
    isExplicitUrgent: isUrgent
  });

  const previewTier = getPriorityTierFromScore(previewPriority.score);

  const handleAddItem = () => {
    if (products.length > 0) {
      setSelectedItems([...selectedItems, { productId: products[0].id, quantity: 1 }]);
    }
  };

  const handleRemoveItem = (index: number) => {
    setSelectedItems(selectedItems.filter((_, idx) => idx !== index));
  };

  const handleUpdateItem = (index: number, field: 'productId' | 'quantity', value: any) => {
    const updated = [...selectedItems];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedItems(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || selectedItems.length === 0) return;

    const newOrderId = createNewOrder({
      customerName: customerName.trim(),
      customerTier,
      items: selectedItems,
      isUrgent
    });

    setActiveTab('orders');
    setSelectedOrderId(newOrderId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0F1219] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">Create Mock Warehouse Order</h3>
            <p className="mt-1 text-xs text-gray-400">
              Live priority score evaluation and allocation queue entry
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Customer Name */}
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-400">
              Customer / Organization Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Acme Robotics, Vertex Health"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/5 p-2.5 text-xs text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Customer Tier & Urgent Toggle */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-400">
                Customer Account Tier
              </label>
              <select
                value={customerTier}
                onChange={(e) => setCustomerTier(e.target.value as any)}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0F1219] p-2.5 text-xs text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="Enterprise VIP">Enterprise VIP (Highest Weight)</option>
                <option value="Premium Tier 1">Premium Tier 1</option>
                <option value="Wholesale">Wholesale</option>
                <option value="Standard">Standard Tier</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-400">
                Fulfillment Priority Flag
              </label>
              <label className="mt-1.5 flex h-10 cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3">
                <span className="text-xs text-gray-300 flex items-center gap-1.5">
                  <Flame className={`h-4 w-4 ${isUrgent ? 'text-red-400' : 'text-gray-500'}`} />
                  Mark as Expedited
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

          {/* Order Items List */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase text-gray-400">
                Order Line Items
              </label>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="mt-2 space-y-2 max-h-48 overflow-y-auto">
              {selectedItems.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2"
                >
                  <select
                    value={item.productId}
                    onChange={(e) => handleUpdateItem(idx, 'productId', e.target.value)}
                    className="flex-1 rounded border border-white/10 bg-[#0F1219] p-1.5 text-xs text-white focus:border-blue-500"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.sku} - {p.name} (${p.sellingPrice})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={item.quantity}
                    onChange={(e) => handleUpdateItem(idx, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 rounded border border-white/10 bg-[#0F1219] p-1.5 text-xs text-center text-white"
                  />

                  {selectedItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1 text-gray-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Live Priority Engine Preview */}
          <div className="rounded-xl border border-blue-500/20 bg-blue-600/5 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-blue-400">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-bold uppercase">Priority Engine Live Projection</span>
              </div>
              <PriorityBadge priority={previewTier} />
            </div>

            <div className="mt-2 flex items-baseline justify-between text-xs text-gray-300">
              <span>Calculated Score: <strong className="text-white text-sm">{previewPriority.score} / 100</strong></span>
              <span>Total Order Value: <strong className="text-white">${totalAmount.toLocaleString()}</strong></span>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-white/5 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-lg bg-white text-black px-5 py-2 text-xs font-bold shadow-md hover:bg-gray-200 active:scale-95 cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Create & Inject into Pipeline</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
