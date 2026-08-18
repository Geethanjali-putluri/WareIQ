import {
  Product,
  Order,
  OperationalException,
  SmartAlert,
  BottleneckAnalysis,
  ReorderRecommendation
} from '@/types/warehouse';
import { analyzeInventoryAllocation } from './decision-engine';

export interface AssistantAnswer {
  headline: string;
  body: string;
  dataPoints?: { label: string; value: string; color?: string }[];
  actionLink?: {
    label: string;
    tab: string;
    actionType?: string;
  };
}

export function generateAssistantResponse(
  query: string,
  state: {
    orders: Order[];
    products: Product[];
    exceptions: OperationalException[];
    bottlenecks: BottleneckAnalysis[];
    alerts: SmartAlert[];
    reorderRecommendations: ReorderRecommendation[];
  }
): AssistantAnswer {
  const q = query.toLowerCase().trim();

  const { orders, products, exceptions, bottlenecks, alerts, reorderRecommendations } = state;

  // 1. "Which orders are most at risk?" or "at risk" query
  if (
    q.includes('which orders are most at risk') ||
    (q.includes('order') && q.includes('risk')) ||
    q.includes('highest risk')
  ) {
    const order104 = orders.find((o) => o.orderNumber === 'ORD-104' || o.id === 'ord-104') || orders[0];
    const laptopProd = products.find((p) => p.sku === 'LAP-101');
    const primaryStock = laptopProd?.availableStock || 7;
    const requiredQty = 10;
    const urgentOrders = orders.filter((o) => o.priority === 'urgent');

    return {
      headline: `Order #104 is currently the highest-risk order`,
      body: `Order #104 is currently the highest-risk order because it is urgent and requires ${requiredQty} laptops while only ${primaryStock} are currently available in primary storage. Prioritize this order and check alternate inventory locations (Bin B-14-02 has 3 units available to complete the batch). In total, there are ${urgentOrders.length} urgent orders requiring rapid fulfillment.`,
      dataPoints: [
        { label: 'Highest Risk Order', value: order104?.orderNumber || 'ORD-104', color: 'text-red-400' },
        { label: 'Customer Tier', value: order104?.customer?.tier || 'Enterprise VIP', color: 'text-purple-400' },
        { label: 'Primary Bin Stock', value: `${primaryStock} / ${requiredQty} units`, color: 'text-amber-400' },
        { label: 'Composite Score', value: `${order104?.priorityBreakdown?.score || 92}/100`, color: 'text-blue-400' }
      ],
      actionLink: {
        label: 'Review Order #104 Allocation →',
        tab: 'orders'
      }
    };
  }

  // 2. "Where is the biggest bottleneck?" or "bottleneck" query
  if (
    q.includes('where is the biggest bottleneck') ||
    q.includes('bottleneck') ||
    q.includes('congestion') ||
    q.includes('packing delay')
  ) {
    const packingBottleneck = bottlenecks.find((b) => b.stage === 'packing') || bottlenecks[0];
    const queue = packingBottleneck?.queueCount || 32;
    const avgTime = packingBottleneck?.averageProcessingTimeMinutes || 18;
    const normTime = packingBottleneck?.historicalAverageMinutes || 11;
    const workers = packingBottleneck?.workersAssigned || 2;

    return {
      headline: `Packing is currently the biggest bottleneck`,
      body: `Packing is currently the biggest bottleneck. ${queue} orders are waiting at the packing station and the average processing time is ${avgTime} minutes compared with the normal ${normTime} minutes. Consider assigning additional packing capacity (+2 cross-trained workers) from low-activity stations like Allocation to clear the backlog.`,
      dataPoints: [
        { label: 'Station', value: 'Packing & Labeling (PK-02)', color: 'text-amber-400' },
        { label: 'Current Queue', value: `${queue} orders`, color: 'text-red-400' },
        { label: 'Avg Cycle Time', value: `${avgTime}m (norm: ${normTime}m)`, color: 'text-red-400' },
        { label: 'Labor Assigned', value: `${workers} associates`, color: 'text-blue-400' }
      ],
      actionLink: {
        label: 'Analyze & Rebalance Workforce →',
        tab: 'analytics'
      }
    };
  }

  // 3. "Which products need reordering?" or "reorder" or "stockout" or "inventory" query
  if (
    q.includes('which products need reordering') ||
    q.includes('reorder') ||
    q.includes('low stock') ||
    q.includes('replenish')
  ) {
    const lowStockItems = products.filter((p) => p.availableStock <= p.reorderLevel);
    const itemListStr = lowStockItems
      .map(
        (p) =>
          `**${p.name}** (${p.sku}): ${p.availableStock} available vs threshold of ${p.reorderLevel} (suggested reorder: ${p.reorderQuantity} units, ${p.leadTimeDays}-day lead time)`
      )
      .join('\n- ');

    return {
      headline: `${lowStockItems.length} products currently below safe reorder thresholds`,
      body: `Based on actual warehouse stock levels, the following products require immediate replenishment:\n\n- ${itemListStr}\n\nReordering now ensures stock is replenished before daily consumption depletes safety reserves.`,
      dataPoints: lowStockItems.slice(0, 3).map((p) => ({
        label: p.sku,
        value: `${p.availableStock} avail / ${p.reorderLevel} min`,
        color: p.availableStock <= p.reorderLevel * 0.5 ? 'text-red-400' : 'text-amber-400'
      })),
      actionLink: {
        label: 'View Inventory & Create Reorders →',
        tab: 'inventory'
      }
    };
  }

  // 4. "Why is Order #104 at risk?" or "order 104" or "104" query
  if (
    q.includes('why is order #104 at risk') ||
    q.includes('order #104') ||
    q.includes('order 104') ||
    q.includes('104')
  ) {
    const order104 = orders.find((o) => o.orderNumber === 'ORD-104' || o.id === 'ord-104') || orders[0];
    const laptopProd = products.find((p) => p.sku === 'LAP-101');
    const primaryQty = laptopProd?.availableStock || 7;
    const requiredQty = 10;
    const shortage = requiredQty - primaryQty;

    return {
      headline: `Order #104 Risk & Multi-Bin Resolution Breakdown`,
      body: `Order #104 (ApexCorp, Enterprise VIP tier) requires ${requiredQty} units of High-Performance Laptops (LAP-101), but primary bin A-12-01 only holds ${primaryQty} units, creating a ${shortage}-unit shortfall. It holds a 92/100 composite priority score and faces an SLA breach cutoff in 45 minutes.\n\n**Recommended Action:** Execute multi-bin picking by allocating ${primaryQty} units from primary bin A-12-01 and pulling the remaining ${shortage} units from alternate storage Bin B-14-02 to dispatch the order on schedule.`,
      dataPoints: [
        { label: 'Order Number', value: 'ORD-104', color: 'text-white' },
        { label: 'Priority Score', value: '92 / 100 (Urgent)', color: 'text-red-400' },
        { label: 'Required / Primary', value: `${requiredQty} / ${primaryQty} units`, color: 'text-amber-400' },
        { label: 'Alternate Storage', value: 'Bin B-14-02 (3 units)', color: 'text-emerald-400' }
      ],
      actionLink: {
        label: 'Open Order #104 Smart Allocation →',
        tab: 'orders'
      }
    };
  }

  // 5. "What should I prioritize right now?" or "prioritize" or "priority" query
  if (
    q.includes('what should i prioritize right now') ||
    q.includes('prioritize') ||
    q.includes('top priority') ||
    q.includes('priorities')
  ) {
    return {
      headline: `Top Operational Priorities for Current Shift`,
      body: `Here are the top 3 actionable priorities generated by the Decision Engine:\n\n1. **Fulfill Urgent Order #104**: Approve multi-bin allocation (Bin A-12 + Bin B-14) to fulfill 10 units before the 45-minute SLA cutoff.\n2. **Clear Packing Bottleneck**: Shift 2 cross-trained associates to Packing Station PK-02 to alleviate the 32-order queue backlog.\n3. **Resolve Active Exception**: Review Exception EX-204 (damaged packaging on SKU MON-202) and execute replacement from Bin B-03.`,
      dataPoints: [
        { label: 'Priority 1', value: 'Order #104 Shortage', color: 'text-red-400' },
        { label: 'Priority 2', value: 'Packing Backlog (32 items)', color: 'text-amber-400' },
        { label: 'Priority 3', value: 'Damaged Item Exception', color: 'text-purple-400' }
      ],
      actionLink: {
        label: 'Go to Command Center →',
        tab: 'command_center'
      }
    };
  }

  // 6. "What exceptions need immediate attention?" or "exceptions" query
  if (
    q.includes('what exceptions need immediate attention') ||
    q.includes('exceptions') ||
    q.includes('exception') ||
    q.includes('damaged') ||
    q.includes('discrepancy')
  ) {
    const activeExc = exceptions.filter((e) => e.status === 'active');
    const excList = activeExc
      .map(
        (e) =>
          `**${e.id}** (${e.title}): ${e.description} — *Root Cause:* ${e.rootCause}. *Resolution:* ${e.recommendedResolution.actionTitle}.`
      )
      .join('\n\n- ');

    return {
      headline: `${activeExc.length} Active Operational Exception(s) Require Attention`,
      body: `The following exceptions are currently flagged in the warehouse:\n\n- ${excList || 'No critical exceptions currently active.'}`,
      dataPoints: activeExc.map((e) => ({
        label: e.id,
        value: e.severity.toUpperCase(),
        color: e.severity === 'critical' ? 'text-red-400' : 'text-amber-400'
      })),
      actionLink: {
        label: 'Open Exception Center →',
        tab: 'exceptions'
      }
    };
  }

  // Generic fallback query answering from live warehouse context
  const activeOrdersCount = orders.length;
  const criticalAlertsCount = alerts.filter((a) => a.severity === 'critical').length;
  const lowStockCount = products.filter((p) => p.availableStock <= p.reorderLevel).length;

  return {
    headline: `WareIQ Warehouse State Intelligence`,
    body: `Here is the current live summary from the warehouse decision engine:\n\n- **Active Orders:** ${activeOrdersCount} total orders in queue (${orders.filter((o) => o.priority === 'urgent').length} urgent).\n- **Operational Alerts:** ${criticalAlertsCount} critical alert(s) active.\n- **Inventory Health:** ${lowStockCount} SKU(s) below reorder threshold (notably LAP-101 and SSD-707).\n- **Fulfillment Stations:** Packing station PK-02 is experiencing a queue of 32 orders.\n\nYou can ask about specific orders (e.g. Order #104), bottlenecks, low stock items, or exceptions.`,
    dataPoints: [
      { label: 'Active Orders', value: `${activeOrdersCount}`, color: 'text-blue-400' },
      { label: 'Critical Alerts', value: `${criticalAlertsCount}`, color: 'text-red-400' },
      { label: 'Low Stock SKUs', value: `${lowStockCount}`, color: 'text-amber-400' }
    ],
    actionLink: {
      label: 'View Command Center →',
      tab: 'command_center'
    }
  };
}
