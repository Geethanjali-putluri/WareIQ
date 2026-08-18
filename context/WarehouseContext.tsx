'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  Product,
  Order,
  OperationalException,
  SmartAlert,
  ActivityEvent,
  BottleneckAnalysis,
  ReorderRecommendation,
  FulfillmentStage,
  OrderPriority
} from '@/types/warehouse';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_EXCEPTIONS,
  INITIAL_ACTIVITY_LOG
} from '@/lib/mock-data';
import {
  calculateOrderPriority,
  getPriorityTierFromScore,
  analyzeInventoryAllocation,
  generateReorderRecommendations,
  detectFulfillmentBottlenecks,
  generateSmartAlerts
} from '@/lib/decision-engine';

interface WarehouseContextType {
  products: Product[];
  orders: Order[];
  exceptions: OperationalException[];
  activityLogs: ActivityEvent[];
  workerAllocations: Record<string, number>;
  alerts: SmartAlert[];
  reorderRecommendations: ReorderRecommendation[];
  bottlenecks: BottleneckAnalysis[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  scenarioStep: number;
  
  // Actions
  allocateOrder: (orderId: string, useAlternateLocations?: boolean) => void;
  advanceOrderStage: (orderId: string, nextStage?: FulfillmentStage) => void;
  reportDamageInQC: (orderId: string, sku: string) => void;
  resolveException: (exceptionId: string) => void;
  executeReorder: (productId: string, quantity: number) => void;
  rebalanceWorkers: (fromStage: string, toStage: string, count: number) => void;
  createNewOrder: (orderData: {
    orderNumber?: string;
    customerName: string;
    customerTier: 'Enterprise VIP' | 'Premium Tier 1' | 'Standard' | 'Wholesale';
    items: { productId: string; quantity: number }[];
    isUrgent?: boolean;
  }) => string;
  resetAllData: () => void;
  triggerScenarioNextStep: () => void;
  setScenarioStepDirect: (step: number) => void;
  
  // Filter/Search Helpers
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedExceptionId: string | null;
  setSelectedExceptionId: (id: string | null) => void;
}

const WarehouseContext = createContext<WarehouseContextType | undefined>(undefined);

const STORAGE_KEY = 'wareiq_ops_state_v1';

export function WarehouseProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [exceptions, setExceptions] = useState<OperationalException[]>(INITIAL_EXCEPTIONS);
  const [activityLogs, setActivityLogs] = useState<ActivityEvent[]>(INITIAL_ACTIVITY_LOG);
  const [workerAllocations, setWorkerAllocations] = useState<Record<string, number>>({
    created: 1,
    allocated: 2,
    picking: 4,
    packing: 2,
    quality_check: 3,
    dispatched: 2
  });
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [scenarioStep, setScenarioStep] = useState<number>(0);
  
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedExceptionId, setSelectedExceptionId] = useState<string | null>(null);

  // Sync to localStorage
  const persistState = useCallback(
    (
      newProducts: Product[],
      newOrders: Order[],
      newExceptions: OperationalException[],
      newLogs: ActivityEvent[],
      newWorkers: Record<string, number>,
      newStep: number
    ) => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            products: newProducts,
            orders: newOrders,
            exceptions: newExceptions,
            activityLogs: newLogs,
            workerAllocations: newWorkers,
            scenarioStep: newStep
          })
        );
      } catch (e) {
        console.warn('Could not persist WareIQ state:', e);
      }
    },
    []
  );

  const addActivityLog = useCallback(
    (event: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
      const newEvent: ActivityEvent = {
        id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: 'Just now',
        ...event
      };
      setActivityLogs((prev) => {
        const updated = [newEvent, ...prev.slice(0, 40)];
        return updated;
      });
    },
    []
  );

  // Dynamic calculated data
  const bottlenecks = useMemo(() => {
    return detectFulfillmentBottlenecks(orders, workerAllocations);
  }, [orders, workerAllocations]);

  const reorderRecommendations = useMemo(() => {
    return generateReorderRecommendations(products);
  }, [products]);

  const alerts = useMemo(() => {
    return generateSmartAlerts(orders, products, exceptions, bottlenecks);
  }, [orders, products, exceptions, bottlenecks]);

  // ACTION: Allocate Inventory
  const allocateOrder = useCallback(
    (orderId: string, useAlternateLocations = true) => {
      let updatedOrders = [...orders];
      let updatedProducts = [...products];

      const targetOrderIndex = updatedOrders.findIndex((o) => o.id === orderId);
      if (targetOrderIndex === -1) return;

      const order = updatedOrders[targetOrderIndex];
      let allFulfilled = true;

      const updatedItems = order.items.map((item) => {
        const productIndex = updatedProducts.findIndex((p) => p.id === item.productId || p.sku === item.sku);
        if (productIndex === -1) return item;

        const product = { ...updatedProducts[productIndex] };
        const required = item.quantity;
        const availableInPrimary = product.locations.find((l) => l.binCode === product.primaryLocation)?.quantity || product.availableStock;
        
        let allocatedCount = item.allocated;

        if (useAlternateLocations) {
          // Total physical stock
          const totalStock = product.locations.reduce((sum, l) => sum + l.quantity, 0);
          allocatedCount = Math.min(required, totalStock);
          
          // Deduct from primary bin first, then alternates
          let remainingToDeduct = allocatedCount - item.allocated;
          const updatedLocs = product.locations.map((loc) => {
            if (remainingToDeduct <= 0) return loc;
            const take = Math.min(loc.quantity, remainingToDeduct);
            remainingToDeduct -= take;
            return { ...loc, quantity: loc.quantity - take };
          });

          product.locations = updatedLocs;
          product.availableStock = Math.max(0, product.availableStock - (allocatedCount - item.allocated));
          product.reservedStock += (allocatedCount - item.allocated);
          if (product.availableStock <= product.reorderLevel) {
            product.health = product.availableStock === 0 ? 'out_of_stock' : product.availableStock <= product.reorderLevel * 0.5 ? 'critical' : 'low_stock';
          }
          updatedProducts[productIndex] = product;
        } else {
          // Primary only
          allocatedCount = Math.min(required, availableInPrimary);
        }

        if (allocatedCount < required) {
          allFulfilled = false;
        }

        return {
          ...item,
          allocated: allocatedCount
        };
      });

      const newAllocationStatus = allFulfilled ? 'fully_allocated' : 'partially_allocated';
      const nextStage: FulfillmentStage = allFulfilled ? 'allocated' : order.stage;

      const updatedOrder: Order = {
        ...order,
        items: updatedItems,
        allocationStatus: newAllocationStatus,
        stage: nextStage,
        stageTimestamps: {
          ...order.stageTimestamps,
          allocated: new Date().toISOString()
        }
      };

      updatedOrders[targetOrderIndex] = updatedOrder;

      setOrders(updatedOrders);
      setProducts(updatedProducts);

      addActivityLog({
        type: 'inventory',
        title: `Inventory Allocated to Order #${order.orderNumber}`,
        description: useAlternateLocations
          ? `Allocated 100% of required units utilizing primary bin and alternate storage locations.`
          : `Allocated available units (${updatedItems[0]?.allocated}/${updatedItems[0]?.quantity}) from primary bin.`,
        badge: 'Smart Allocation',
        severity: 'success'
      });

      persistState(updatedProducts, updatedOrders, exceptions, activityLogs, workerAllocations, scenarioStep);
    },
    [orders, products, exceptions, activityLogs, workerAllocations, scenarioStep, addActivityLog, persistState]
  );

  // ACTION: Advance stage in fulfillment pipeline
  const advanceOrderStage = useCallback(
    (orderId: string, customNextStage?: FulfillmentStage) => {
      const stageSequence: FulfillmentStage[] = [
        'created',
        'allocated',
        'picking',
        'packing',
        'quality_check',
        'dispatched'
      ];

      setOrders((prevOrders) => {
        const index = prevOrders.findIndex((o) => o.id === orderId);
        if (index === -1) return prevOrders;

        const order = prevOrders[index];
        const currentIdx = stageSequence.indexOf(order.stage);
        const nextStage = customNextStage || (currentIdx < stageSequence.length - 1 ? stageSequence[currentIdx + 1] : order.stage);

        const timestampKeyMap: Record<FulfillmentStage, string> = {
          created: 'created',
          allocated: 'allocated',
          picking: 'pickingStarted',
          packing: 'packingStarted',
          quality_check: 'qcStarted',
          dispatched: 'dispatched'
        };

        const updatedTimestamps = {
          ...order.stageTimestamps,
          [timestampKeyMap[nextStage]]: new Date().toISOString()
        };

        const updatedOrder: Order = {
          ...order,
          stage: nextStage,
          stageTimestamps: updatedTimestamps,
          slaStatus: nextStage === 'dispatched' ? 'on_track' : order.slaStatus
        };

        const updatedOrders = [...prevOrders];
        updatedOrders[index] = updatedOrder;

        // If dispatched, trigger inventory commitment and celebration
        if (nextStage === 'dispatched') {
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch (e) {
            // fallback
          }

          setProducts((prevProducts) => {
            return prevProducts.map((p) => {
              const matchedItem = order.items.find((i) => i.productId === p.id || i.sku === p.sku);
              if (matchedItem) {
                return {
                  ...p,
                  reservedStock: Math.max(0, p.reservedStock - matchedItem.quantity)
                };
              }
              return p;
            });
          });
        }

        addActivityLog({
          type: 'fulfillment',
          title: `Order #${order.orderNumber} moved to ${nextStage.replace('_', ' ').toUpperCase()}`,
          description: nextStage === 'dispatched'
            ? `Order #${order.orderNumber} successfully handed over to freight carrier.`
            : `Order transitioned to ${nextStage.replace('_', ' ')} station.`,
          badge: nextStage === 'dispatched' ? 'Dispatched' : 'Pipeline',
          severity: nextStage === 'dispatched' ? 'success' : 'normal'
        });

        return updatedOrders;
      });
    },
    [addActivityLog]
  );

  // ACTION: Report Damage during QC
  const reportDamageInQC = useCallback(
    (orderId: string, sku: string) => {
      const order = orders.find((o) => o.id === orderId);
      if (!order) return;

      const excId = `EX-${Math.floor(100 + Math.random() * 900)}`;
      const newException: OperationalException = {
        id: excId,
        type: 'damaged_item',
        title: `1 unit of ${sku} damaged during Quality Check`,
        description: `Visual inspection on Order #${order.orderNumber} revealed cosmetic damage on unit during packaging.`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        sku,
        severity: 'critical',
        status: 'active',
        detectedAt: 'Just now',
        stageOccurred: 'quality_check',
        rootCause: 'Carton compression stress during station transit.',
        systemDecision: '1 pristine replacement unit is available in alternate storage Bin B-14-02.',
        recommendedResolution: {
          actionTitle: 'Transfer Replacement from Bin B-14-02',
          description: 'Transfer 1 verified replacement unit from Bin B-14-02 to QC Station and re-verify pass.',
          sourceBin: 'B-14-02',
          targetBin: 'QC-Station-01',
          alternateStockAvailable: 2,
          impactDescription: 'Allows Order #' + order.orderNumber + ' to pass QC immediately.'
        }
      };

      setExceptions((prev) => [newException, ...prev]);

      setOrders((prev) => {
        return prev.map((o) => {
          if (o.id === orderId) {
            return {
              ...o,
              hasException: true,
              exceptionId: excId,
              slaStatus: 'at_risk'
            };
          }
          return o;
        });
      });

      setProducts((prev) => {
        return prev.map((p) => {
          if (p.sku === sku) {
            return {
              ...p,
              damagedStock: p.damagedStock + 1,
              availableStock: Math.max(0, p.availableStock - 1)
            };
          }
          return p;
        });
      });

      addActivityLog({
        type: 'exception',
        title: `Damage Reported: ${sku} on Order #${order.orderNumber}`,
        description: `1 unit quarantined. Exception ${excId} created with automated replacement routing.`,
        badge: 'QC Damage',
        severity: 'critical'
      });
    },
    [orders, addActivityLog]
  );

  // ACTION: Resolve Exception
  const resolveException = useCallback(
    (exceptionId: string) => {
      let resolvedOrderNum = '';
      let targetOrderId = '';

      setExceptions((prev) => {
        return prev.map((exc) => {
          if (exc.id === exceptionId) {
            resolvedOrderNum = exc.orderNumber || '';
            targetOrderId = exc.orderId || '';
            return {
              ...exc,
              status: 'resolved',
              resolvedAt: 'Just now'
            };
          }
          return exc;
        });
      });

      // Clear exception flag on order and advance to Dispatch or Quality Pass
      if (targetOrderId) {
        setOrders((prev) => {
          return prev.map((o) => {
            if (o.id === targetOrderId) {
              return {
                ...o,
                hasException: false,
                exceptionId: undefined,
                stage: 'quality_check',
                slaStatus: 'on_track'
              };
            }
            return o;
          });
        });
      }

      addActivityLog({
        type: 'exception',
        title: `Exception ${exceptionId} Resolved`,
        description: resolvedOrderNum
          ? `Replacement inventory verified from alternate location. Order #${resolvedOrderNum} cleared for final dispatch.`
          : `Warehouse discrepancy corrected with automated adjustment.`,
        badge: 'Resolved',
        severity: 'success'
      });
    },
    [addActivityLog]
  );

  // ACTION: Execute Reorder
  const executeReorder = useCallback(
    (productId: string, quantity: number) => {
      let prodName = '';
      setProducts((prev) => {
        return prev.map((p) => {
          if (p.id === productId) {
            prodName = p.name;
            const newStock = p.availableStock + quantity;
            return {
              ...p,
              availableStock: newStock,
              health: newStock > p.reorderLevel ? 'healthy' : 'low_stock',
              recentMovements: [
                {
                  id: `mov-${Date.now()}`,
                  timestamp: 'Just now',
                  type: 'inbound',
                  quantity,
                  toBin: p.primaryLocation,
                  reason: 'Autonomous PO Reorder'
                },
                ...p.recentMovements
              ]
            };
          }
          return p;
        });
      });

      addActivityLog({
        type: 'inventory',
        title: `PO Created: +${quantity} units of ${prodName}`,
        description: `Automated replenishment PO sent to supplier. Stock level restored to optimal buffer.`,
        badge: 'PO Inbound',
        severity: 'success'
      });
    },
    [addActivityLog]
  );

  // ACTION: Rebalance Workers
  const rebalanceWorkers = useCallback(
    (fromStage: string, toStage: string, count: number) => {
      setWorkerAllocations((prev) => {
        const fromCount = Math.max(1, (prev[fromStage] || 2) - count);
        const toCount = (prev[toStage] || 2) + count;
        return {
          ...prev,
          [fromStage]: fromCount,
          [toStage]: toCount
        };
      });

      addActivityLog({
        type: 'system',
        title: `Workers Reallocated: +${count} to ${toStage.toUpperCase()}`,
        description: `Shifted cross-trained personnel from ${fromStage} to ${toStage} to alleviate processing bottleneck.`,
        badge: 'Labor Rebalance',
        severity: 'normal'
      });
    },
    [addActivityLog]
  );

  // ACTION: Create new order
  const createNewOrder = useCallback(
    (orderData: {
      orderNumber?: string;
      customerName: string;
      customerTier: 'Enterprise VIP' | 'Premium Tier 1' | 'Standard' | 'Wholesale';
      items: { productId: string; quantity: number }[];
      isUrgent?: boolean;
    }) => {
      let orderNum = orderData.orderNumber;
      if (!orderNum) {
        const has205 = orders.some((o) => o.orderNumber === 'ORD-205');
        if (!has205) {
          orderNum = 'ORD-205';
        } else {
          const count20x = orders.filter((o) => o.orderNumber.startsWith('ORD-20')).length;
          orderNum = `ORD-${205 + count20x}`;
        }
      }

      const orderItems = orderData.items.map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        return {
          productId: item.productId,
          sku: prod?.sku || 'SKU-000',
          productName: prod?.name || 'Warehouse Product',
          quantity: item.quantity,
          allocated: 0,
          unitPrice: prod?.sellingPrice || 99,
          location: prod?.primaryLocation || 'A-01-01'
        };
      });

      const totalAmount = orderItems.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
      const priorityBreakdown = calculateOrderPriority({
        customerTier: orderData.customerTier,
        itemCount: orderItems.reduce((sum, i) => sum + i.quantity, 0),
        totalAmount,
        createdAt: new Date().toISOString(),
        targetDispatchTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
        isExplicitUrgent: orderData.isUrgent
      });

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: orderNum,
        customer: {
          name: orderData.customerName,
          tier: orderData.customerTier,
          contact: `${orderData.customerName.toLowerCase().replace(/\s+/g, '')}@example.com`
        },
        items: orderItems,
        totalAmount,
        createdAt: new Date().toISOString(),
        targetDispatchTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
        estimatedCompletionMinutes: 20,
        stage: 'created',
        priority: getPriorityTierFromScore(priorityBreakdown.score),
        priorityBreakdown,
        allocationStatus: 'unallocated',
        hasException: false,
        slaStatus: 'on_track',
        stageTimestamps: {
          created: new Date().toISOString()
        }
      };

      setOrders((prev) => [newOrder, ...prev]);

      addActivityLog({
        type: 'order',
        title: `New Order Created: #${orderNum}`,
        description: `Customer ${orderData.customerName} (${orderData.customerTier}). Priority Score: ${priorityBreakdown.score} (${getPriorityTierFromScore(priorityBreakdown.score).toUpperCase()}).`,
        badge: 'Order Created',
        severity: priorityBreakdown.score >= 80 ? 'critical' : 'normal'
      });

      return newOrder.id;
    },
    [orders, products, addActivityLog]
  );

  // SCENARIO STEP DRIVER FOR HACKATHON JUDGES
  const triggerScenarioNextStep = useCallback(() => {
    setScenarioStep((currentStep) => {
      const next = (currentStep + 1) % 6;

      if (next === 1) {
        // Step 1: Allocate 7 units from primary bin A-12-01 and pull 3 from alternate B-14-02
        allocateOrder('ord-104', true);
      } else if (next === 2) {
        // Step 2: Start Picking & Route Optimization
        advanceOrderStage('ord-104', 'picking');
      } else if (next === 3) {
        // Step 3: Move to Packing & Quality Check
        advanceOrderStage('ord-104', 'packing');
      } else if (next === 4) {
        // Step 4: Simulate 1 Laptop Damaged in QC
        advanceOrderStage('ord-104', 'quality_check');
        reportDamageInQC('ord-104', 'LAP-101');
      } else if (next === 5) {
        // Step 5: Resolve Exception with Replacement from B-14 and Dispatch
        const activeExc = exceptions.find((e) => e.orderNumber === 'ORD-104' && e.status === 'active');
        if (activeExc) {
          resolveException(activeExc.id);
        }
        advanceOrderStage('ord-104', 'dispatched');
      }

      return next;
    });
  }, [allocateOrder, advanceOrderStage, reportDamageInQC, resolveException, exceptions]);

  const setScenarioStepDirect = useCallback((step: number) => {
    setScenarioStep(step);
  }, []);

  // Reset demo data
  const resetAllData = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setExceptions(INITIAL_EXCEPTIONS);
    setActivityLogs(INITIAL_ACTIVITY_LOG);
    setWorkerAllocations({
      created: 1,
      allocated: 2,
      picking: 4,
      packing: 2,
      quality_check: 3,
      dispatched: 2
    });
    setScenarioStep(0);
    localStorage.removeItem(STORAGE_KEY);
    addActivityLog({
      type: 'system',
      title: 'Demo Environment Reset',
      description: 'Reset warehouse data back to default baseline state (Order #104 shortage scenario primed).',
      badge: 'Reset',
      severity: 'normal'
    });
  }, [addActivityLog]);

  return (
    <WarehouseContext.Provider
      value={{
        products,
        orders,
        exceptions,
        activityLogs,
        workerAllocations,
        alerts,
        reorderRecommendations,
        bottlenecks,
        activeTab,
        setActiveTab,
        scenarioStep,
        allocateOrder,
        advanceOrderStage,
        reportDamageInQC,
        resolveException,
        executeReorder,
        rebalanceWorkers,
        createNewOrder,
        resetAllData,
        triggerScenarioNextStep,
        setScenarioStepDirect,
        selectedOrderId,
        setSelectedOrderId,
        selectedProductId,
        setSelectedProductId,
        selectedExceptionId,
        setSelectedExceptionId
      }}
    >
      {children}
    </WarehouseContext.Provider>
  );
}

export function useWarehouse() {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error('useWarehouse must be used within a WarehouseProvider');
  }
  return context;
}
