import { Product, Order, OperationalException, ActivityEvent } from '@/types/warehouse';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-lap-101',
    sku: 'LAP-101',
    name: 'TechPro Enterprise Laptop 15" i7',
    category: 'Computers & Laptops',
    availableStock: 7, // Seeded exactly for Order #104 shortage scenario
    reservedStock: 10,
    damagedStock: 1,
    reorderLevel: 15,
    reorderQuantity: 40,
    unitCost: 850,
    sellingPrice: 1299,
    primaryLocation: 'A-12-01',
    locations: [
      { id: 'loc-1', zone: 'A', aisle: '12', shelf: '01', binCode: 'A-12-01', quantity: 7 },
      { id: 'loc-2', zone: 'B', aisle: '14', shelf: '02', binCode: 'B-14-02', quantity: 3 }, // Alternate bin for scenario
      { id: 'loc-3', zone: 'C', aisle: '02', shelf: '04', binCode: 'C-02-04', quantity: 4 }  // Backup reserve
    ],
    health: 'low_stock',
    dailyDemand: 6,
    leadTimeDays: 4,
    recentMovements: [
      { id: 'mov-1', timestamp: 'Today, 08:30', type: 'outbound', quantity: 4, fromBin: 'A-12-01', reason: 'Order Fulfillment', referenceOrder: 'ORD-098' },
      { id: 'mov-2', timestamp: 'Yesterday, 16:20', type: 'transfer', quantity: 3, fromBin: 'A-12-01', toBin: 'B-14-02', reason: 'Aisle Rebalancing' },
      { id: 'mov-3', timestamp: '2 days ago', type: 'inbound', quantity: 25, toBin: 'A-12-01', reason: 'PO-8821 Receiving' }
    ]
  },
  {
    id: 'prod-mon-202',
    sku: 'MON-202',
    name: 'UltraView 27" 4K IPS Monitor',
    category: 'Displays',
    availableStock: 34,
    reservedStock: 12,
    damagedStock: 0,
    reorderLevel: 20,
    reorderQuantity: 50,
    unitCost: 220,
    sellingPrice: 389,
    primaryLocation: 'A-08-03',
    locations: [
      { id: 'loc-4', zone: 'A', aisle: '08', shelf: '03', binCode: 'A-08-03', quantity: 34 },
      { id: 'loc-5', zone: 'C', aisle: '04', shelf: '01', binCode: 'C-04-01', quantity: 15 }
    ],
    health: 'healthy',
    dailyDemand: 4,
    leadTimeDays: 3,
    recentMovements: [
      { id: 'mov-4', timestamp: 'Today, 10:15', type: 'outbound', quantity: 2, fromBin: 'A-08-03', reason: 'Fulfillment', referenceOrder: 'ORD-102' }
    ]
  },
  {
    id: 'prod-key-303',
    sku: 'KEY-303',
    name: 'ProType Mechanical Keyboard RGB',
    category: 'Peripherals',
    availableStock: 82,
    reservedStock: 18,
    damagedStock: 2,
    reorderLevel: 30,
    reorderQuantity: 100,
    unitCost: 45,
    sellingPrice: 99,
    primaryLocation: 'B-02-01',
    locations: [
      { id: 'loc-6', zone: 'B', aisle: '02', shelf: '01', binCode: 'B-02-01', quantity: 82 }
    ],
    health: 'healthy',
    dailyDemand: 12,
    leadTimeDays: 2,
    recentMovements: [
      { id: 'mov-5', timestamp: 'Today, 09:00', type: 'outbound', quantity: 6, fromBin: 'B-02-01', reason: 'Fulfillment', referenceOrder: 'ORD-101' }
    ]
  },
  {
    id: 'prod-mou-404',
    sku: 'MOU-404',
    name: 'ErgoGlide Wireless Laser Mouse',
    category: 'Peripherals',
    availableStock: 115,
    reservedStock: 24,
    damagedStock: 0,
    reorderLevel: 40,
    reorderQuantity: 150,
    unitCost: 18,
    sellingPrice: 49,
    primaryLocation: 'A-14-02',
    locations: [
      { id: 'loc-7', zone: 'A', aisle: '14', shelf: '02', binCode: 'A-14-02', quantity: 115 }
    ],
    health: 'healthy',
    dailyDemand: 18,
    leadTimeDays: 2,
    recentMovements: []
  },
  {
    id: 'prod-hed-505',
    sku: 'HED-505',
    name: 'ClearSound ANC Wireless Headphones',
    category: 'Audio',
    availableStock: 19,
    reservedStock: 8,
    damagedStock: 0,
    reorderLevel: 25,
    reorderQuantity: 60,
    unitCost: 65,
    sellingPrice: 149,
    primaryLocation: 'B-04-02',
    locations: [
      { id: 'loc-8', zone: 'B', aisle: '04', shelf: '02', binCode: 'B-04-02', quantity: 19 }
    ],
    health: 'low_stock',
    dailyDemand: 5,
    leadTimeDays: 5,
    recentMovements: []
  },
  {
    id: 'prod-cam-606',
    sku: 'CAM-606',
    name: 'StreamVision 4K HDR Webcam with Mic',
    category: 'Video & Audio',
    availableStock: 48,
    reservedStock: 6,
    damagedStock: 1,
    reorderLevel: 20,
    reorderQuantity: 50,
    unitCost: 52,
    sellingPrice: 119,
    primaryLocation: 'B-06-03',
    locations: [
      { id: 'loc-9', zone: 'B', aisle: '06', shelf: '03', binCode: 'B-06-03', quantity: 48 }
    ],
    health: 'healthy',
    dailyDemand: 7,
    leadTimeDays: 3,
    recentMovements: []
  },
  {
    id: 'prod-ssd-707',
    sku: 'SSD-707',
    name: 'SpeedDrive 2TB NVMe PCIe 4.0 SSD',
    category: 'Storage & Components',
    availableStock: 5,
    reservedStock: 4,
    damagedStock: 0,
    reorderLevel: 25,
    reorderQuantity: 80,
    unitCost: 95,
    sellingPrice: 179,
    primaryLocation: 'C-01-02',
    locations: [
      { id: 'loc-10', zone: 'C', aisle: '01', shelf: '02', binCode: 'C-01-02', quantity: 5 }
    ],
    health: 'critical',
    dailyDemand: 9,
    leadTimeDays: 4,
    recentMovements: []
  },
  {
    id: 'prod-ram-808',
    sku: 'RAM-808',
    name: 'HyperPulse 32GB DDR5 6000MHz Kit',
    category: 'Storage & Components',
    availableStock: 62,
    reservedStock: 10,
    damagedStock: 0,
    reorderLevel: 30,
    reorderQuantity: 75,
    unitCost: 70,
    sellingPrice: 139,
    primaryLocation: 'C-03-01',
    locations: [
      { id: 'loc-11', zone: 'C', aisle: '03', shelf: '01', binCode: 'C-03-01', quantity: 62 }
    ],
    health: 'healthy',
    dailyDemand: 8,
    leadTimeDays: 3,
    recentMovements: []
  },
  {
    id: 'prod-rou-909',
    sku: 'ROU-909',
    name: 'NetMatrix Wi-Fi 7 Tri-Band Mesh Router',
    category: 'Networking',
    availableStock: 14,
    reservedStock: 6,
    damagedStock: 0,
    reorderLevel: 20,
    reorderQuantity: 45,
    unitCost: 140,
    sellingPrice: 279,
    primaryLocation: 'B-10-02',
    locations: [
      { id: 'loc-12', zone: 'B', aisle: '10', shelf: '02', binCode: 'B-10-02', quantity: 14 }
    ],
    health: 'low_stock',
    dailyDemand: 4,
    leadTimeDays: 6,
    recentMovements: []
  },
  {
    id: 'prod-pri-110',
    sku: 'PRI-110',
    name: 'OmniPrint Industrial Thermal Label Printer',
    category: 'Warehouse Equipment',
    availableStock: 9,
    reservedStock: 2,
    damagedStock: 0,
    reorderLevel: 10,
    reorderQuantity: 20,
    unitCost: 310,
    sellingPrice: 549,
    primaryLocation: 'C-08-01',
    locations: [
      { id: 'loc-13', zone: 'C', aisle: '08', shelf: '01', binCode: 'C-08-01', quantity: 9 }
    ],
    health: 'low_stock',
    dailyDemand: 2,
    leadTimeDays: 7,
    recentMovements: []
  },
  {
    id: 'prod-doc-111',
    sku: 'DOC-111',
    name: 'ThunderDock 14-in-1 Dual 4K Thunderbolt 4',
    category: 'Peripherals',
    availableStock: 44,
    reservedStock: 12,
    damagedStock: 0,
    reorderLevel: 25,
    reorderQuantity: 50,
    unitCost: 110,
    sellingPrice: 229,
    primaryLocation: 'A-05-02',
    locations: [
      { id: 'loc-14', zone: 'A', aisle: '05', shelf: '02', binCode: 'A-05-02', quantity: 44 }
    ],
    health: 'healthy',
    dailyDemand: 5,
    leadTimeDays: 3,
    recentMovements: []
  },
  {
    id: 'prod-sca-112',
    sku: 'SCA-112',
    name: 'OptiScan Rugged 2D Industrial Barcode Scanner',
    category: 'Warehouse Equipment',
    availableStock: 26,
    reservedStock: 4,
    damagedStock: 1,
    reorderLevel: 15,
    reorderQuantity: 30,
    unitCost: 85,
    sellingPrice: 165,
    primaryLocation: 'C-06-03',
    locations: [
      { id: 'loc-15', zone: 'C', aisle: '06', shelf: '03', binCode: 'C-06-03', quantity: 26 }
    ],
    health: 'healthy',
    dailyDemand: 3,
    leadTimeDays: 4,
    recentMovements: []
  },
  {
    id: 'prod-psu-113',
    sku: 'PSU-113',
    name: 'VoltMaster 850W Platinum Modular PSU',
    category: 'Storage & Components',
    availableStock: 38,
    reservedStock: 5,
    damagedStock: 0,
    reorderLevel: 20,
    reorderQuantity: 40,
    unitCost: 75,
    sellingPrice: 149,
    primaryLocation: 'C-02-02',
    locations: [
      { id: 'loc-16', zone: 'C', aisle: '02', shelf: '02', binCode: 'C-02-02', quantity: 38 }
    ],
    health: 'healthy',
    dailyDemand: 4,
    leadTimeDays: 4,
    recentMovements: []
  },
  {
    id: 'prod-srv-114',
    sku: 'SRV-114',
    name: 'CloudRack 1U High-Density Server Blade Xeon',
    category: 'Computers & Laptops',
    availableStock: 8,
    reservedStock: 3,
    damagedStock: 0,
    reorderLevel: 10,
    reorderQuantity: 15,
    unitCost: 1650,
    sellingPrice: 2899,
    primaryLocation: 'A-01-01',
    locations: [
      { id: 'loc-17', zone: 'A', aisle: '01', shelf: '01', binCode: 'A-01-01', quantity: 8 }
    ],
    health: 'low_stock',
    dailyDemand: 1,
    leadTimeDays: 10,
    recentMovements: []
  },
  {
    id: 'prod-ups-115',
    sku: 'UPS-115',
    name: 'PowerShield 1500VA Pure Sine Wave UPS',
    category: 'Power & Infrastructure',
    availableStock: 22,
    reservedStock: 3,
    damagedStock: 0,
    reorderLevel: 15,
    reorderQuantity: 30,
    unitCost: 125,
    sellingPrice: 239,
    primaryLocation: 'C-10-01',
    locations: [
      { id: 'loc-18', zone: 'C', aisle: '10', shelf: '01', binCode: 'C-10-01', quantity: 22 }
    ],
    health: 'healthy',
    dailyDemand: 3,
    leadTimeDays: 5,
    recentMovements: []
  },
  {
    id: 'prod-swi-116',
    sku: 'SWI-116',
    name: 'CoreLink 24-Port Gigabit PoE+ Managed Switch',
    category: 'Networking',
    availableStock: 17,
    reservedStock: 4,
    damagedStock: 0,
    reorderLevel: 15,
    reorderQuantity: 30,
    unitCost: 195,
    sellingPrice: 349,
    primaryLocation: 'B-09-02',
    locations: [
      { id: 'loc-19', zone: 'B', aisle: '09', shelf: '02', binCode: 'B-09-02', quantity: 17 }
    ],
    health: 'healthy',
    dailyDemand: 3,
    leadTimeDays: 4,
    recentMovements: []
  },
  {
    id: 'prod-cab-117',
    sku: 'CAB-117',
    name: 'Cat6A Shielded Patch Cable 10-Pack 5m',
    category: 'Peripherals',
    availableStock: 140,
    reservedStock: 30,
    damagedStock: 0,
    reorderLevel: 50,
    reorderQuantity: 200,
    unitCost: 12,
    sellingPrice: 29,
    primaryLocation: 'A-15-01',
    locations: [
      { id: 'loc-20', zone: 'A', aisle: '15', shelf: '01', binCode: 'A-15-01', quantity: 140 }
    ],
    health: 'healthy',
    dailyDemand: 25,
    leadTimeDays: 2,
    recentMovements: []
  },
  {
    id: 'prod-pad-118',
    sku: 'PAD-118',
    name: 'DeskShield Anti-Static Desk Mat XL',
    category: 'Peripherals',
    availableStock: 56,
    reservedStock: 8,
    damagedStock: 0,
    reorderLevel: 30,
    reorderQuantity: 80,
    unitCost: 14,
    sellingPrice: 35,
    primaryLocation: 'B-01-04',
    locations: [
      { id: 'loc-21', zone: 'B', aisle: '01', shelf: '04', binCode: 'B-01-04', quantity: 56 }
    ],
    health: 'healthy',
    dailyDemand: 8,
    leadTimeDays: 3,
    recentMovements: []
  },
  {
    id: 'prod-chr-119',
    sku: 'CHR-119',
    name: 'ErgoFlex Executive Mesh Chair High-Back',
    category: 'Furniture & Ergonomics',
    availableStock: 12,
    reservedStock: 2,
    damagedStock: 0,
    reorderLevel: 10,
    reorderQuantity: 25,
    unitCost: 180,
    sellingPrice: 379,
    primaryLocation: 'D-02-01',
    locations: [
      { id: 'loc-22', zone: 'D', aisle: '02', shelf: '01', binCode: 'D-02-01', quantity: 12 }
    ],
    health: 'healthy',
    dailyDemand: 2,
    leadTimeDays: 6,
    recentMovements: []
  },
  {
    id: 'prod-hub-120',
    sku: 'HUB-120',
    name: 'SpeedHub USB-C 7-Port Powered Hub with PD',
    category: 'Peripherals',
    availableStock: 0,
    reservedStock: 0,
    damagedStock: 0,
    reorderLevel: 25,
    reorderQuantity: 60,
    unitCost: 22,
    sellingPrice: 55,
    primaryLocation: 'A-03-02',
    locations: [
      { id: 'loc-23', zone: 'A', aisle: '03', shelf: '02', binCode: 'A-03-02', quantity: 0 }
    ],
    health: 'out_of_stock',
    dailyDemand: 6,
    leadTimeDays: 5,
    recentMovements: [
      { id: 'mov-6', timestamp: 'Yesterday, 14:00', type: 'outbound', quantity: 12, fromBin: 'A-03-02', reason: 'Stock Depleted', referenceOrder: 'ORD-095' }
    ]
  },
  {
    id: 'prod-tab-121',
    sku: 'TAB-121',
    name: 'FieldTab 10" Rugged Android Tablet',
    category: 'Computers & Laptops',
    availableStock: 18,
    reservedStock: 4,
    damagedStock: 0,
    reorderLevel: 15,
    reorderQuantity: 30,
    unitCost: 280,
    sellingPrice: 499,
    primaryLocation: 'A-10-02',
    locations: [
      { id: 'loc-24', zone: 'A', aisle: '10', shelf: '02', binCode: 'A-10-02', quantity: 18 }
    ],
    health: 'healthy',
    dailyDemand: 3,
    leadTimeDays: 4,
    recentMovements: []
  },
  {
    id: 'prod-fil-122',
    sku: 'FIL-122',
    name: 'SecureView Privacy Screen Filter 27"',
    category: 'Displays',
    availableStock: 31,
    reservedStock: 5,
    damagedStock: 0,
    reorderLevel: 20,
    reorderQuantity: 40,
    unitCost: 19,
    sellingPrice: 45,
    primaryLocation: 'A-09-01',
    locations: [
      { id: 'loc-25', zone: 'A', aisle: '09', shelf: '01', binCode: 'A-09-01', quantity: 31 }
    ],
    health: 'healthy',
    dailyDemand: 4,
    leadTimeDays: 3,
    recentMovements: []
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-104',
    orderNumber: 'ORD-104',
    customer: {
      name: 'ApexCorp Technologies',
      tier: 'Enterprise VIP',
      contact: 'ops@apexcorp.internal'
    },
    items: [
      {
        productId: 'prod-lap-101',
        sku: 'LAP-101',
        productName: 'TechPro Enterprise Laptop 15" i7',
        quantity: 10,
        allocated: 7, // Seeded 7 allocated out of 10 for shortage demo
        unitPrice: 1299,
        location: 'A-12-01'
      }
    ],
    totalAmount: 12990,
    createdAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(), // 42 min ago
    targetDispatchTime: new Date(Date.now() + 35 * 60 * 1000).toISOString(), // 35 min left
    estimatedCompletionMinutes: 25,
    stage: 'allocated',
    priority: 'urgent',
    priorityBreakdown: {
      score: 92,
      urgencyWeight: 38,
      customerWeight: 25,
      orderAgeWeight: 15,
      slaRiskWeight: 14,
      reasons: [
        'High urgency Enterprise VIP account tier with contractual SLA penalties',
        'Imminent SLA deadline: 35 minutes until penalty cutoff',
        'Order queued for 42 minutes waiting for inventory allocation',
        'High value ticket ($12,990.00)'
      ]
    },
    assignedPicker: 'Marcus Vance',
    allocationStatus: 'partially_allocated',
    hasException: false,
    slaStatus: 'at_risk',
    stageTimestamps: {
      created: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
      allocated: new Date(Date.now() - 10 * 60 * 1000).toISOString()
    },
    notes: 'Key demo order for shortage and damage lifecycle flow.'
  },
  {
    id: 'ord-101',
    orderNumber: 'ORD-101',
    customer: {
      name: 'GlobalLogix Logistics',
      tier: 'Premium Tier 1',
      contact: 'procure@globallogix.io'
    },
    items: [
      { productId: 'prod-key-303', sku: 'KEY-303', productName: 'ProType Mechanical Keyboard RGB', quantity: 6, allocated: 6, unitPrice: 99, location: 'B-02-01' },
      { productId: 'prod-mou-404', sku: 'MOU-404', productName: 'ErgoGlide Wireless Laser Mouse', quantity: 6, allocated: 6, unitPrice: 49, location: 'A-14-02' }
    ],
    totalAmount: 888,
    createdAt: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
    targetDispatchTime: new Date(Date.now() + 55 * 60 * 1000).toISOString(),
    estimatedCompletionMinutes: 15,
    stage: 'picking',
    priority: 'high',
    priorityBreakdown: {
      score: 76,
      urgencyWeight: 28,
      customerWeight: 19,
      orderAgeWeight: 15,
      slaRiskWeight: 14,
      reasons: ['Premium Tier 1 customer', 'In picking stage for 20 minutes', 'Approaching packing queue']
    },
    assignedPicker: 'Sarah Jenkins',
    allocationStatus: 'fully_allocated',
    hasException: false,
    slaStatus: 'on_track',
    stageTimestamps: {
      created: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
      allocated: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
      pickingStarted: new Date(Date.now() - 15 * 60 * 1000).toISOString()
    }
  },
  {
    id: 'ord-102',
    orderNumber: 'ORD-102',
    customer: {
      name: 'DataPulse Cloud Services',
      tier: 'Enterprise VIP',
      contact: 'infra@datapulse.io'
    },
    items: [
      { productId: 'prod-mon-202', sku: 'MON-202', productName: 'UltraView 27" 4K IPS Monitor', quantity: 2, allocated: 2, unitPrice: 389, location: 'A-08-03' },
      { productId: 'prod-doc-111', sku: 'DOC-111', productName: 'ThunderDock 14-in-1 Dual 4K', quantity: 2, allocated: 2, unitPrice: 229, location: 'A-05-02' }
    ],
    totalAmount: 1236,
    createdAt: new Date(Date.now() - 80 * 60 * 1000).toISOString(),
    targetDispatchTime: new Date(Date.now() + 40 * 60 * 1000).toISOString(),
    estimatedCompletionMinutes: 20,
    stage: 'packing',
    priority: 'urgent',
    priorityBreakdown: {
      score: 84,
      urgencyWeight: 34,
      customerWeight: 25,
      orderAgeWeight: 15,
      slaRiskWeight: 10,
      reasons: ['Enterprise VIP customer', 'Waiting in packing queue bottleneck', 'Fragile 4K display packaging']
    },
    assignedPacker: 'Elena Rostova',
    allocationStatus: 'fully_allocated',
    hasException: false,
    slaStatus: 'at_risk',
    stageTimestamps: {
      created: new Date(Date.now() - 80 * 60 * 1000).toISOString(),
      allocated: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      pickingStarted: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      packingStarted: new Date(Date.now() - 12 * 60 * 1000).toISOString()
    }
  },
  {
    id: 'ord-103',
    orderNumber: 'ORD-103',
    customer: {
      name: 'OmniTech Solutions',
      tier: 'Standard',
      contact: 'support@omnitech.com'
    },
    items: [
      { productId: 'prod-hed-505', sku: 'HED-505', productName: 'ClearSound ANC Wireless Headphones', quantity: 2, allocated: 2, unitPrice: 149, location: 'B-04-02' }
    ],
    totalAmount: 298,
    createdAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
    targetDispatchTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
    estimatedCompletionMinutes: 10,
    stage: 'quality_check',
    priority: 'normal',
    priorityBreakdown: {
      score: 52,
      urgencyWeight: 20,
      customerWeight: 8,
      orderAgeWeight: 15,
      slaRiskWeight: 9,
      reasons: ['Standard client tier', 'SLA on schedule with 90 minutes remaining']
    },
    allocationStatus: 'fully_allocated',
    hasException: false,
    slaStatus: 'on_track',
    stageTimestamps: {
      created: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
      allocated: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
      pickingStarted: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
      packingStarted: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      qcStarted: new Date(Date.now() - 5 * 60 * 1000).toISOString()
    }
  },
  {
    id: 'ord-105',
    orderNumber: 'ORD-105',
    customer: {
      name: 'CyberNexus Financial',
      tier: 'Enterprise VIP',
      contact: 'security@cybernexus.com'
    },
    items: [
      { productId: 'prod-srv-114', sku: 'SRV-114', productName: 'CloudRack 1U High-Density Server Blade Xeon', quantity: 2, allocated: 2, unitPrice: 2899, location: 'A-01-01' },
      { productId: 'prod-ups-115', sku: 'UPS-115', productName: 'PowerShield 1500VA UPS', quantity: 2, allocated: 2, unitPrice: 239, location: 'C-10-01' }
    ],
    totalAmount: 6276,
    createdAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    targetDispatchTime: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    estimatedCompletionMinutes: 5,
    stage: 'dispatched',
    priority: 'urgent',
    priorityBreakdown: {
      score: 95,
      urgencyWeight: 40,
      customerWeight: 25,
      orderAgeWeight: 20,
      slaRiskWeight: 10,
      reasons: ['VIP enterprise customer', 'Successfully fulfilled within SLA window']
    },
    allocationStatus: 'fully_allocated',
    hasException: false,
    slaStatus: 'on_track',
    stageTimestamps: {
      created: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
      allocated: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      pickingStarted: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
      packingStarted: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
      qcStarted: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      dispatched: new Date(Date.now() - 3 * 60 * 1000).toISOString()
    }
  },
  {
    id: 'ord-106',
    orderNumber: 'ORD-106',
    customer: {
      name: 'Vanguard Health Systems',
      tier: 'Premium Tier 1',
      contact: 'ops@vanguardhealth.org'
    },
    items: [
      { productId: 'prod-cam-606', sku: 'CAM-606', productName: 'StreamVision 4K HDR Webcam with Mic', quantity: 5, allocated: 5, unitPrice: 119, location: 'B-06-03' },
      { productId: 'prod-hed-505', sku: 'HED-505', productName: 'ClearSound ANC Wireless Headphones', quantity: 5, allocated: 5, unitPrice: 149, location: 'B-04-02' }
    ],
    totalAmount: 1340,
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    targetDispatchTime: new Date(Date.now() + 110 * 60 * 1000).toISOString(),
    estimatedCompletionMinutes: 30,
    stage: 'created',
    priority: 'high',
    priorityBreakdown: {
      score: 68,
      urgencyWeight: 26,
      customerWeight: 19,
      orderAgeWeight: 10,
      slaRiskWeight: 13,
      reasons: ['Premium healthcare tier', 'Awaiting batch automated allocation']
    },
    allocationStatus: 'unallocated',
    hasException: false,
    slaStatus: 'on_track',
    stageTimestamps: {
      created: new Date(Date.now() - 25 * 60 * 1000).toISOString()
    }
  },
  {
    id: 'ord-107',
    orderNumber: 'ORD-107',
    customer: {
      name: 'AeroDynamics Lab',
      tier: 'Standard',
      contact: 'lab@aerodynamics.io'
    },
    items: [
      { productId: 'prod-ram-808', sku: 'RAM-808', productName: 'HyperPulse 32GB DDR5 6000MHz Kit', quantity: 4, allocated: 4, unitPrice: 139, location: 'C-03-01' }
    ],
    totalAmount: 556,
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    targetDispatchTime: new Date(Date.now() + 150 * 60 * 1000).toISOString(),
    estimatedCompletionMinutes: 20,
    stage: 'created',
    priority: 'low',
    priorityBreakdown: {
      score: 36,
      urgencyWeight: 12,
      customerWeight: 8,
      orderAgeWeight: 6,
      slaRiskWeight: 10,
      reasons: ['Standard delivery SLA', 'Adequate warehouse inventory available']
    },
    allocationStatus: 'unallocated',
    hasException: false,
    slaStatus: 'on_track',
    stageTimestamps: {
      created: new Date(Date.now() - 15 * 60 * 1000).toISOString()
    }
  },
  {
    id: 'ord-108',
    orderNumber: 'ORD-108',
    customer: {
      name: 'Nexus Retail Partners',
      tier: 'Wholesale',
      contact: 'buyer@nexusretail.com'
    },
    items: [
      { productId: 'prod-cab-117', sku: 'CAB-117', productName: 'Cat6A Shielded Patch Cable 10-Pack', quantity: 20, allocated: 20, unitPrice: 29, location: 'A-15-01' },
      { productId: 'prod-swi-116', sku: 'SWI-116', productName: 'CoreLink 24-Port Gigabit PoE+ Managed Switch', quantity: 2, allocated: 2, unitPrice: 349, location: 'B-09-02' }
    ],
    totalAmount: 1278,
    createdAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
    targetDispatchTime: new Date(Date.now() + 85 * 60 * 1000).toISOString(),
    estimatedCompletionMinutes: 18,
    stage: 'picking',
    priority: 'normal',
    priorityBreakdown: {
      score: 55,
      urgencyWeight: 20,
      customerWeight: 14,
      orderAgeWeight: 12,
      slaRiskWeight: 9,
      reasons: ['Bulk wholesale order', 'Picker currently en route to Aisle A-15']
    },
    assignedPicker: 'David Chen',
    allocationStatus: 'fully_allocated',
    hasException: false,
    slaStatus: 'on_track',
    stageTimestamps: {
      created: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
      allocated: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      pickingStarted: new Date(Date.now() - 10 * 60 * 1000).toISOString()
    }
  }
];

export const INITIAL_EXCEPTIONS: OperationalException[] = [
  {
    id: 'EX-204',
    type: 'damaged_item',
    title: '1 Laptop damaged during Quality Check packaging',
    description: 'During final screen and chassis inspection for Order #104, cosmetic hairline crack detected on bezel.',
    orderId: 'ord-104',
    orderNumber: 'ORD-104',
    productId: 'prod-lap-101',
    sku: 'LAP-101',
    severity: 'critical',
    status: 'active',
    detectedAt: '6 min ago',
    stageOccurred: 'quality_check',
    rootCause: 'Transit vibration damage on outer pallet carton during forklift conveyance.',
    systemDecision: '1 pristine replacement unit is verified and immediately reservable in alternate storage location Bin B-14-02.',
    recommendedResolution: {
      actionTitle: 'Swap Damaged Unit from Bin B-14-02',
      description: 'Transfer 1 verified replacement laptop from Bin B-14-02 directly to QC Station #3 and flag damaged unit for RMA quarantine.',
      sourceBin: 'B-14-02',
      targetBin: 'QC-Station-03',
      alternateStockAvailable: 3,
      impactDescription: 'Resumes Order #104 fulfillment in under 4 minutes, preventing SLA delay penalty.'
    }
  },
  {
    id: 'EX-205',
    type: 'inventory_shortage',
    title: 'Primary Bin Shortage on TechPro Laptop',
    description: 'Order #104 requested 10 units; Primary Bin A-12-01 held only 7 available units.',
    orderId: 'ord-104',
    orderNumber: 'ORD-104',
    productId: 'prod-lap-101',
    sku: 'LAP-101',
    severity: 'warning',
    status: 'active',
    detectedAt: '20 min ago',
    stageOccurred: 'allocated',
    rootCause: 'Unscheduled bulk withdrawal on previous shift depleted Bin A-12-01 before cycle count.',
    systemDecision: '3 units found in secondary overflow location Bin B-14-02 with immediate access.',
    recommendedResolution: {
      actionTitle: 'Split Pick Route Across A-12-01 and B-14-02',
      description: 'Allocate 7 units from primary bin and automatically route picker to B-14-02 for remaining 3 units.',
      sourceBin: 'B-14-02',
      alternateStockAvailable: 3,
      impactDescription: 'Completes 100% allocation without backorder delays.'
    }
  },
  {
    id: 'EX-206',
    type: 'missing_item',
    title: 'Item Discrepancy during Picking at Bin A-14-02',
    description: 'Picker Sarah J. reported 1 missing unit of ErgoGlide Wireless Mouse in bin A-14-02 vs inventory system tally.',
    productId: 'prod-mou-404',
    sku: 'MOU-404',
    severity: 'warning',
    status: 'active',
    detectedAt: '35 min ago',
    stageOccurred: 'picking',
    rootCause: 'Misplaced carton during yesterday morning inbound stow.',
    systemDecision: 'Deep reserve in Bin A-14-05 contains 40+ verified units.',
    recommendedResolution: {
      actionTitle: 'Re-route picker to Bin A-14-05 & Trigger Cycle Count',
      description: 'Redirect picking handheld to adjacent shelf A-14-05 and flag A-14-02 for supervisor inventory count.',
      sourceBin: 'A-14-05',
      alternateStockAvailable: 42,
      impactDescription: 'Restores picker efficiency with zero fulfillment stall.'
    }
  }
];

export const INITIAL_ACTIVITY_LOG: ActivityEvent[] = [
  {
    id: 'act-1',
    timestamp: 'Just now',
    type: 'exception',
    title: 'Exception EX-204 Flagged',
    description: '1 laptop damaged during QC on Order #104. Replacement found in Bin B-14-02.',
    badge: 'QC Exception',
    severity: 'critical'
  },
  {
    id: 'act-2',
    timestamp: '4 min ago',
    type: 'fulfillment',
    title: 'Order #105 Dispatched',
    description: 'Carrier FedEx Express picked up Order #105 (CloudRack Server Blades). SLA target met.',
    badge: 'Dispatched',
    severity: 'success'
  },
  {
    id: 'act-3',
    timestamp: '12 min ago',
    type: 'system',
    title: 'Packing Bottleneck Alert Generated',
    description: 'Packing queue exceeded 30 orders. Recommended adding 2 packing associates.',
    badge: 'Bottleneck',
    severity: 'warning'
  },
  {
    id: 'act-4',
    timestamp: '22 min ago',
    type: 'order',
    title: 'Order #104 Priority Set to URGENT (92/100)',
    description: 'Priority Engine evaluated Enterprise VIP tier + impending SLA deadline cutoff.',
    badge: 'Priority Engine',
    severity: 'critical'
  },
  {
    id: 'act-5',
    timestamp: '35 min ago',
    type: 'inventory',
    title: 'Low-Stock Alert: LAP-101',
    description: 'Stock fell to 7 units (below threshold 15). Suggested reorder: 40 units.',
    badge: 'Replenishment',
    severity: 'warning'
  }
];
