'use client';

import React, { useState } from 'react';
import { WarehouseProvider, useWarehouse } from '@/context/WarehouseContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { LandingView } from '@/components/views/LandingView';
import { CommandCenterView } from '@/components/views/CommandCenterView';
import { InventoryView } from '@/components/views/InventoryView';
import { OrdersView } from '@/components/views/OrdersView';
import { FulfillmentView } from '@/components/views/FulfillmentView';
import { ExceptionsView } from '@/components/views/ExceptionsView';
import { AnalyticsView } from '@/components/views/AnalyticsView';
import { AiAssistantView } from '@/components/views/AiAssistantView';
import { CreateOrderModal } from '@/components/modals/CreateOrderModal';

function MainApp() {
  const { activeTab } = useWarehouse();
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);

  // If on landing page, show full landing experience
  if (activeTab === 'landing') {
    return <LandingView />;
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'command_center':
      case 'dashboard':
      case 'command-center':
        return <CommandCenterView />;
      case 'inventory':
        return <InventoryView />;
      case 'orders':
        return <OrdersView />;
      case 'fulfillment':
        return <FulfillmentView />;
      case 'exceptions':
        return <ExceptionsView />;
      case 'analytics':
      case 'intelligence':
        return <AnalyticsView />;
      case 'ai_assistant':
      case 'ai-assistant':
      case 'assistant':
        return <AiAssistantView />;
      default:
        return <CommandCenterView />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#080B11] text-slate-100 antialiased">
      {/* Fixed Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onOpenCreateOrder={() => setIsCreateOrderOpen(true)} />

        <main className="flex-1 overflow-y-auto px-8 py-6">
          <div className="mx-auto max-w-7xl">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Create Order Modal */}
      {isCreateOrderOpen && (
        <CreateOrderModal onClose={() => setIsCreateOrderOpen(false)} />
      )}
    </div>
  );
}

export default function Home() {
  return (
    <WarehouseProvider>
      <MainApp />
    </WarehouseProvider>
  );
}


