export type OrderPriority = 'urgent' | 'high' | 'normal' | 'low';

export type FulfillmentStage = 
  | 'created'
  | 'allocated'
  | 'picking'
  | 'packing'
  | 'quality_check'
  | 'dispatched';

export type ExceptionType = 
  | 'missing_item'
  | 'damaged_item'
  | 'inventory_shortage'
  | 'order_delay'
  | 'stockout_risk';

export type ExceptionSeverity = 'critical' | 'warning' | 'info';

export type StockHealth = 'healthy' | 'low_stock' | 'critical' | 'out_of_stock';

export interface WarehouseLocation {
  id: string;
  zone: string; // e.g. "A", "B", "C"
  aisle: string; // e.g. "01", "12", "14"
  shelf: string; // e.g. "03"
  binCode: string; // e.g. "A-12-03"
  quantity: number;
}

export interface InventoryMovement {
  id: string;
  timestamp: string;
  type: 'inbound' | 'outbound' | 'transfer' | 'damaged' | 'adjustment';
  quantity: number;
  fromBin?: string;
  toBin?: string;
  reason: string;
  referenceOrder?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  availableStock: number;
  reservedStock: number;
  damagedStock: number;
  reorderLevel: number;
  reorderQuantity: number;
  unitCost: number;
  sellingPrice: number;
  primaryLocation: string; // e.g. "A-12-01"
  locations: WarehouseLocation[];
  health: StockHealth;
  dailyDemand: number;
  leadTimeDays: number;
  recentMovements: InventoryMovement[];
}

export interface OrderItem {
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  allocated: number;
  unitPrice: number;
  location: string;
}

export interface PriorityBreakdown {
  score: number; // 0 - 100
  urgencyWeight: number; // calculated score component
  customerWeight: number;
  orderAgeWeight: number;
  slaRiskWeight: number;
  reasons: string[];
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. "ORD-104"
  customer: {
    name: string;
    tier: 'Enterprise VIP' | 'Premium Tier 1' | 'Standard' | 'Wholesale';
    contact: string;
  };
  items: OrderItem[];
  totalAmount: number;
  createdAt: string;
  targetDispatchTime: string;
  estimatedCompletionMinutes: number;
  stage: FulfillmentStage;
  priority: OrderPriority;
  priorityBreakdown: PriorityBreakdown;
  assignedPicker?: string;
  assignedPacker?: string;
  allocationStatus: 'unallocated' | 'partially_allocated' | 'fully_allocated';
  hasException: boolean;
  exceptionId?: string;
  slaStatus: 'on_track' | 'at_risk' | 'breached';
  stageTimestamps: {
    created: string;
    allocated?: string;
    pickingStarted?: string;
    packingStarted?: string;
    qcStarted?: string;
    dispatched?: string;
  };
  notes?: string;
}

export interface OperationalException {
  id: string; // e.g. "EX-204"
  type: ExceptionType;
  title: string;
  description: string;
  orderId?: string;
  orderNumber?: string;
  productId?: string;
  sku?: string;
  severity: ExceptionSeverity;
  status: 'active' | 'resolving' | 'resolved';
  detectedAt: string;
  resolvedAt?: string;
  stageOccurred: FulfillmentStage;
  
  // Explainable Decision Engine Fields
  rootCause: string;
  systemDecision: string;
  recommendedResolution: {
    actionTitle: string;
    description: string;
    sourceBin?: string;
    targetBin?: string;
    alternateStockAvailable: number;
    impactDescription: string;
  };
  resolutionNotes?: string;
}

export interface SmartAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info' | 'low_stock';
  category: 'order_risk' | 'bottleneck' | 'low_stock' | 'exception';
  title: string;
  problem: string;
  affectedEntity: string;
  recommendation: string;
  reason: string;
  actionLabel: string;
  actionType: 'review_order' | 'analyze_bottleneck' | 'review_reorder' | 'resolve_exception' | 'rebalance_workers';
  targetId?: string;
  timestamp: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: 'order' | 'inventory' | 'exception' | 'system' | 'fulfillment';
  title: string;
  description: string;
  badge?: string;
  severity?: 'normal' | 'warning' | 'critical' | 'success';
}

export interface BottleneckAnalysis {
  stage: FulfillmentStage;
  stageName: string;
  queueCount: number;
  averageProcessingTimeMinutes: number;
  historicalAverageMinutes: number;
  thresholdMinutes: number;
  severity: 'normal' | 'warning' | 'critical';
  workersAssigned: number;
  recommendedWorkers: number;
  recommendation: string;
  throughputPerHour: number;
}

export interface PickingStep {
  stepNumber: number;
  sku: string;
  productName: string;
  location: string;
  quantity: number;
  zone: string;
  distanceUnits: number;
}

export interface ReorderRecommendation {
  productId: string;
  sku: string;
  productName: string;
  currentAvailable: number;
  reserved: number;
  reorderLevel: number;
  recommendedReorderQty: number;
  reason: string;
  urgency: 'critical' | 'high' | 'medium';
  daysOfStockLeft: number;
  estimatedCost: number;
}

export interface PickingRouteOptimization {
  orderId: string;
  originalRoute: PickingStep[];
  optimizedRoute: PickingStep[];
  originalDistanceEstimate: number; // e.g. 142 meters
  optimizedDistanceEstimate: number; // e.g. 108 meters
  reductionPercentage: number; // e.g. 24%
  reason: string;
}
