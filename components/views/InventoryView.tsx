'use client';

import React, { useState } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import { Product, StockHealth } from '@/types/warehouse';
import { HealthBadge } from '@/components/common/StatusBadge';
import { ProductDetailModal } from '@/components/modals/ProductDetailModal';
import {
  Search,
  Filter,
  Boxes,
  MapPin,
  Sparkles,
  RotateCw,
  Plus,
  ArrowUpDown,
  AlertTriangle,
  ChevronRight,
  TrendingDown,
  Layers
} from 'lucide-react';

export function InventoryView() {
  const { products, executeReorder, selectedProductId, setSelectedProductId } = useWarehouse();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [healthFilter, setHealthFilter] = useState<string>('All');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  // Categories list
  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];

  // Filtering
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.primaryLocation.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
    const matchesHealth = healthFilter === 'All' || product.health === healthFilter;

    return matchesSearch && matchesCategory && matchesHealth;
  });

  const handleOpenDetail = (product: Product) => {
    setActiveProduct(product);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Controls & Search Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg backdrop-blur-md md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative min-w-[260px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <input
              id="inventory-search-input"
              type="text"
              placeholder="Search by SKU, Product Name, or Bin Location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-full rounded-lg border border-white/10 bg-white/5 pl-9 pr-4 text-xs text-white placeholder-gray-500 focus:border-blue-500/50 focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-lg border border-white/10 bg-[#0F1219] px-3 text-xs text-gray-200 focus:border-blue-500/50 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>

          {/* Stock Health Filter */}
          <select
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
            className="h-9 rounded-lg border border-white/10 bg-[#0F1219] px-3 text-xs text-gray-200 focus:border-blue-500/50 focus:outline-none"
          >
            <option value="All">All Health Statuses</option>
            <option value="healthy">Healthy</option>
            <option value="low_stock">Low Stock</option>
            <option value="critical">Critical (&lt;24h)</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-400">
            Showing <strong className="text-white">{filteredProducts.length}</strong> of {products.length} Products
          </span>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5 shadow-lg backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0F1219] text-[10px] font-bold uppercase tracking-wider text-gray-400">
              <tr>
                <th className="py-3.5 pl-6 pr-3">SKU</th>
                <th className="px-3 py-3.5">Product Name</th>
                <th className="px-3 py-3.5">Category</th>
                <th className="px-3 py-3.5 text-center">Available</th>
                <th className="px-3 py-3.5 text-center">Reserved</th>
                <th className="px-3 py-3.5 text-center">Damaged</th>
                <th className="px-3 py-3.5 text-center">Reorder Level</th>
                <th className="px-3 py-3.5">Location</th>
                <th className="px-3 py-3.5">Stock Health</th>
                <th className="py-3.5 pl-3 pr-6 text-right">Smart Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300">
              {filteredProducts.map((product) => {
                const isBelowReorder = product.availableStock <= product.reorderLevel;

                return (
                  <tr
                    key={product.id}
                    onClick={() => handleOpenDetail(product)}
                    className="group cursor-pointer transition-colors hover:bg-white/5"
                  >
                    {/* SKU */}
                    <td className="py-3.5 pl-6 pr-3 font-mono font-bold text-blue-400 whitespace-nowrap">
                      {product.sku}
                    </td>

                    {/* Product Name */}
                    <td className="px-3 py-3.5 font-semibold text-white max-w-[240px] truncate">
                      {product.name}
                    </td>

                    {/* Category */}
                    <td className="px-3 py-3.5 text-gray-400 whitespace-nowrap">
                      {product.category}
                    </td>

                    {/* Available */}
                    <td className="px-3 py-3.5 text-center font-bold text-white whitespace-nowrap">
                      <span
                        className={`inline-block rounded px-2 py-0.5 ${
                          product.availableStock === 0
                            ? 'bg-red-500/20 text-red-300'
                            : isBelowReorder
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'text-gray-200'
                        }`}
                      >
                        {product.availableStock}
                      </span>
                    </td>

                    {/* Reserved */}
                    <td className="px-3 py-3.5 text-center font-medium text-blue-300 whitespace-nowrap">
                      {product.reservedStock}
                    </td>

                    {/* Damaged */}
                    <td className="px-3 py-3.5 text-center whitespace-nowrap">
                      {product.damagedStock > 0 ? (
                        <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-xs font-bold text-red-400">
                          {product.damagedStock}
                        </span>
                      ) : (
                        <span className="text-gray-600">0</span>
                      )}
                    </td>

                    {/* Reorder Level */}
                    <td className="px-3 py-3.5 text-center text-gray-400 whitespace-nowrap">
                      {product.reorderLevel}
                    </td>

                    {/* Location */}
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-gray-300">
                        <MapPin className="h-3 w-3 text-blue-400" />
                        {product.primaryLocation}
                      </span>
                    </td>

                    {/* Stock Health */}
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <HealthBadge health={product.health} />
                    </td>

                    {/* Smart Action */}
                    <td className="py-3.5 pl-3 pr-6 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      {isBelowReorder ? (
                        <button
                          onClick={() => executeReorder(product.id, product.reorderQuantity)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white text-black px-3 py-1 text-xs font-bold hover:bg-gray-200 active:scale-95 transition cursor-pointer"
                        >
                          <RotateCw className="h-3 w-3" />
                          <span>Reorder +{product.reorderQuantity}</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleOpenDetail(product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-2.5 py-1 text-xs font-medium text-gray-300 hover:bg-white/5 hover:text-white cursor-pointer"
                        >
                          <span>Audit</span>
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Detail Modal */}
      {activeProduct && (
        <ProductDetailModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
        />
      )}
    </div>
  );
}
