/**
 * Amazon Business Dashboard - Comprehensive Metrics Calculations
 * All business metrics for Amazon sellers
 * 
 * Categories:
 * - Sales Metrics
 * - Profit & Financial Metrics
 * - Inventory Metrics
 * - Advertising Metrics
 * - Customer Metrics
 * - Growth Metrics
 * - Operational Metrics
 * 
 * @version 1.0.0
 */

// ============================================
// SALES METRICS
// ============================================

/**
 * Calculate all sales metrics
 */
function calculateSalesMetricsComplete(orders, dateRange) {
  const filteredOrders = filterOrdersByDate(orders, dateRange);
  
  return {
    // Revenue Metrics
    grossRevenue: calculateGrossRevenue(filteredOrders),
    netRevenue: calculateNetRevenue(filteredOrders),
    averageOrderValue: calculateAOV(filteredOrders),
    revenuePerSKU: calculateRevenuePerSKU(filteredOrders),
    revenuePerASIN: calculateRevenuePerASIN(filteredOrders),
    
    // Unit Metrics
    totalUnitsSold: calculateTotalUnitsSold(filteredOrders),
    unitsPerOrder: calculateUnitsPerOrder(filteredOrders),
    averageSellingPrice: calculateASP(filteredOrders),
    
    // Order Metrics
    totalOrders: calculateTotalOrders(filteredOrders),
    uniqueCustomers: calculateUniqueCustomers(filteredOrders),
    repeatPurchaseRate: calculateRepeatPurchaseRate(filteredOrders),
    
    // Channel/Store Metrics
    salesByStore: calculateSalesByStore(filteredOrders),
    salesByCountry: calculateSalesByCountry(filteredOrders),
    salesByChannel: calculateSalesByChannel(filteredOrders),
    
    // Time-Based Metrics
    salesByDay: calculateSalesByDay(filteredOrders),
    salesByWeek: calculateSalesByWeek(filteredOrders),
    salesByMonth: calculateSalesByMonth(filteredOrders),
    hourlyDistribution: calculateHourlyDistribution(filteredOrders),
    
    // Product Mix
    bestSellingProducts: calculateBestSellers(filteredOrders, 20),
    worstSellingProducts: calculateWorstSellers(filteredOrders, 20),
    productConcentration: calculateProductConcentration(filteredOrders),
    categoryPerformance: calculateCategoryPerformance(filteredOrders)
  };
}

// Revenue Calculations
function calculateGrossRevenue(orders) {
  return orders.reduce((sum, o) => sum + (o.amount || 0), 0);
}

function calculateNetRevenue(orders) {
  const refunds = orders.filter(o => o.isRefund);
  const refundTotal = refunds.reduce((sum, r) => sum + Math.abs(r.amount || 0), 0);
  return calculateGrossRevenue(orders) - refundTotal;
}

function calculateAOV(orders) {
  const totalOrders = new Set(orders.map(o => o.orderId)).size;
  return totalOrders > 0 ? calculateGrossRevenue(orders) / totalOrders : 0;
}

function calculateRevenuePerSKU(orders) {
  const uniqueSKUs = new Set(orders.map(o => o.sku)).size;
  return uniqueSKUs > 0 ? calculateGrossRevenue(orders) / uniqueSKUs : 0;
}

function calculateRevenuePerASIN(orders) {
  const uniqueASINs = new Set(orders.map(o => o.asin)).filter(a => a).length;
  return uniqueASINs > 0 ? calculateGrossRevenue(orders) / uniqueASINs : 0;
}

// Unit Calculations
function calculateTotalUnitsSold(orders) {
  return orders.reduce((sum, o) => sum + (o.quantity || 0), 0);
}

function calculateUnitsPerOrder(orders) {
  const totalOrders = new Set(orders.map(o => o.orderId)).size;
  return totalOrders > 0 ? calculateTotalUnitsSold(orders) / totalOrders : 0;
}

function calculateASP(orders) {
  const totalUnits = calculateTotalUnitsSold(orders);
  return totalUnits > 0 ? calculateGrossRevenue(orders) / totalUnits : 0;
}

// Order Calculations
function calculateTotalOrders(orders) {
  return new Set(orders.map(o => o.orderId)).size;
}

function calculateUniqueCustomers(orders) {
  return new Set(orders.map(o => o.customerId || o.buyerEmail)).size;
}

function calculateRepeatPurchaseRate(orders) {
  const customerOrders = {};
  orders.forEach(o => {
    const customer = o.customerId || o.buyerEmail;
    if (customer) {
      if (!customerOrders[customer]) {
        customerOrders[customer] = 0;
      }
      customerOrders[customer]++;
    }
  });
  
  const repeatCustomers = Object.values(customerOrders).filter(count => count > 1).length;
  const totalCustomers = Object.keys(customerOrders).length;
  
  return totalCustomers > 0 ? (repeatCustomers / totalCustomers) * 100 : 0;
}

// Channel Metrics
function calculateSalesByStore(orders) {
  const byStore = {};
  orders.forEach(o => {
    const store = o.store || 'Unknown';
    if (!byStore[store]) {
      byStore[store] = { revenue: 0, units: 0, orders: 0 };
    }
    byStore[store].revenue += o.amount || 0;
    byStore[store].units += o.quantity || 0;
    byStore[store].orders++;
  });
  return byStore;
}

function calculateSalesByCountry(orders) {
  const byCountry = {};
  orders.forEach(o => {
    const country = o.country || o.marketplace || 'Unknown';
    if (!byCountry[country]) {
      byCountry[country] = { revenue: 0, units: 0 };
    }
    byCountry[country].revenue += o.amount || 0;
    byCountry[country].units += o.quantity || 0;
  });
  return byCountry;
}

function calculateSalesByChannel(orders) {
  const byChannel = {};
  orders.forEach(o => {
    const channel = o.fulfillmentChannel || 'Amazon';
    if (!byChannel[channel]) {
      byChannel[channel] = { revenue: 0, units: 0 };
    }
    byChannel[channel].revenue += o.amount || 0;
    byChannel[channel].units += o.quantity || 0;
  });
  return byChannel;
}

// Time-Based Metrics
function calculateSalesByDay(orders) {
  const byDay = {};
  orders.forEach(o => {
    if (o.orderDate) {
      const day = Utilities.formatDate(o.orderDate, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      if (!byDay[day]) {
        byDay[day] = { revenue: 0, units: 0, orders: 0 };
      }
      byDay[day].revenue += o.amount || 0;
      byDay[day].units += o.quantity || 0;
      byDay[day].orders++;
    }
  });
  return byDay;
}

function calculateSalesByWeek(orders) {
  const byWeek = {};
  orders.forEach(o => {
    if (o.orderDate) {
      const week = getWeekNumber(o.orderDate);
      if (!byWeek[week]) {
        byWeek[week] = { revenue: 0, units: 0 };
      }
      byWeek[week].revenue += o.amount || 0;
      byWeek[week].units += o.quantity || 0;
    }
  });
  return byWeek;
}

function calculateSalesByMonth(orders) {
  const byMonth = {};
  orders.forEach(o => {
    if (o.orderDate) {
      const month = Utilities.formatDate(o.orderDate, Session.getScriptTimeZone(), 'yyyy-MM');
      if (!byMonth[month]) {
        byMonth[month] = { revenue: 0, units: 0 };
      }
      byMonth[month].revenue += o.amount || 0;
      byMonth[month].units += o.quantity || 0;
    }
  });
  return byMonth;
}

function calculateHourlyDistribution(orders) {
  const byHour = {};
  for (let i = 0; i < 24; i++) {
    byHour[i] = { revenue: 0, orders: 0 };
  }
  
  orders.forEach(o => {
    if (o.orderDate) {
      const hour = o.orderDate.getHours();
      byHour[hour].revenue += o.amount || 0;
      byHour[hour].orders++;
    }
  });
  return byHour;
}

function getWeekNumber(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

// Product Performance
function calculateBestSellers(orders, limit) {
  const productSales = {};
  orders.forEach(o => {
    const sku = o.sku || o.asin;
    if (!productSales[sku]) {
      productSales[sku] = { revenue: 0, units: 0, name: o.productName };
    }
    productSales[sku].revenue += o.amount || 0;
    productSales[sku].units += o.quantity || 0;
  });
  
  return Object.entries(productSales)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, limit)
    .map(([sku, data]) => ({ sku, ...data }));
}

function calculateWorstSellers(orders, limit) {
  const productSales = {};
  orders.forEach(o => {
    const sku = o.sku || o.asin;
    if (!productSales[sku]) {
      productSales[sku] = { revenue: 0, units: 0 };
    }
    productSales[sku].revenue += o.amount || 0;
    productSales[sku].units += o.quantity || 0;
  });
  
  return Object.entries(productSales)
    .sort((a, b) => a[1].revenue - b[1].revenue)
    .slice(0, limit)
    .map(([sku, data]) => ({ sku, ...data }));
}

function calculateProductConcentration(orders) {
  const totalRevenue = calculateGrossRevenue(orders);
  const productRevenue = {};
  
  orders.forEach(o => {
    const sku = o.sku || o.asin;
    if (!productRevenue[sku]) {
      productRevenue[sku] = 0;
    }
    productRevenue[sku] += o.amount || 0;
  });
  
  const sorted = Object.values(productRevenue).sort((a, b) => b - a);
  let top20Revenue = 0;
  const top20Count = Math.ceil(sorted.length * 0.2);
  
  for (let i = 0; i < top20Count && i < sorted.length; i++) {
    top20Revenue += sorted[i];
  }
  
  return {
    top20Percent: totalRevenue > 0 ? (top20Revenue / totalRevenue) * 100 : 0,
    totalProducts: Object.keys(productRevenue).length,
    giniCoefficient: calculateGiniCoefficient(Object.values(productRevenue))
  };
}

function calculateGiniCoefficient(values) {
  if (values.length === 0) return 0;
  
  const sorted = values.slice().sort((a, b) => a - b);
  const n = sorted.length;
  let sum = 0;
  
  for (let i = 0; i < n; i++) {
    sum += (i + 1) * sorted[i];
  }
  
  const total = sorted.reduce((a, b) => a + b, 0);
  return total > 0 ? ((2 * sum) / (n * total)) - ((n + 1) / n) : 0;
}

function calculateCategoryPerformance(orders) {
  // Placeholder - would need category data
  return {};
}

// ============================================
// PROFIT & FINANCIAL METRICS
// ============================================

/**
 * Calculate all profit and financial metrics
 */
function calculateProfitMetrics(financials) {
  return {
    // Revenue Breakdown
    grossSales: calculateGrossSales(financials),
    totalRefunds: calculateTotalRefunds(financials),
    netSales: calculateNetSales(financials),
    
    // Fee Analysis
    referralFees: calculateReferralFees(financials),
    fbaFees: calculateFBAFees(financials),
    otherFees: calculateOtherFees(financials),
    totalFees: calculateTotalFees(financials),
    feePercentage: calculateFeePercentage(financials),
    
    // Cost Analysis
    productCosts: calculateProductCosts(financials),
    shippingCosts: calculateShippingCosts(financials),
    totalCOGS: calculateTotalCOGS(financials),
    
    // Profit Calculations
    grossProfit: calculateGrossProfit(financials),
    netProfit: calculateNetProfit(financials),
    grossMargin: calculateGrossMargin(financials),
    netMargin: calculateNetMargin(financials),
    
    // Refund Analysis
    refundRate: calculateRefundRate(financials),
    refundByReason: calculateRefundByReason(financials),
    
    // Additional Metrics
    averageCostPerOrder: calculateAvgCostPerOrder(financials),
    profitPerUnit: calculateProfitPerUnit(financials)
  };
}

function calculateGrossSales(financials) {
  return financials
    .filter(f => !f.isRefund && f.type.includes('sale'))
    .reduce((sum, f) => sum + (f.amount || 0), 0);
}

function calculateTotalRefunds(financials) {
  return financials
    .filter(f => f.isRefund)
    .reduce((sum, f) => sum + Math.abs(f.amount || 0), 0);
}

function calculateNetSales(financials) {
  return calculateGrossSales(financials) - calculateTotalRefunds(financials);
}

function calculateReferralFees(financials) {
  return financials
    .filter(f => f.type.includes('referral'))
    .reduce((sum, f) => sum + Math.abs(f.amount || 0), 0);
}

function calculateFBAFees(financials) {
  return financials
    .filter(f => f.type.includes('fba') || f.type.includes('fulfillment'))
    .reduce((sum, f) => sum + Math.abs(f.amount || 0), 0);
}

function calculateOtherFees(financials) {
  return financials
    .filter(f => f.type.includes('fee') && 
                !f.type.includes('referral') && 
                !f.type.includes('fba') &&
                !f.type.includes('fulfillment'))
    .reduce((sum, f) => sum + Math.abs(f.amount || 0), 0);
}

function calculateTotalFees(financials) {
  return financials
    .filter(f => f.type.includes('fee') || f.type.includes('commission'))
    .reduce((sum, f) => sum + Math.abs(f.amount || 0), 0);
}

function calculateFeePercentage(financials) {
  const netSales = calculateNetSales(financials);
  const totalFees = calculateTotalFees(financials);
  return netSales > 0 ? (totalFees / netSales) * 100 : 0;
}

function calculateProductCosts(financials) {
  return financials
    .filter(f => f.type.includes('cost') || f.type.includes('product'))
    .reduce((sum, f) => sum + Math.abs(f.amount || 0), 0);
}

function calculateShippingCosts(financials) {
  return financials
    .filter(f => f.type.includes('shipping'))
    .reduce((sum, f) => sum + Math.abs(f.amount || 0), 0);
}

function calculateTotalCOGS(financials) {
  return calculateProductCosts(financials) + calculateShippingCosts(financials);
}

function calculateGrossProfit(financials) {
  return calculateNetSales(financials) - calculateTotalFees(financials) - calculateTotalCOGS(financials);
}

function calculateNetProfit(financials) {
  // Would include all expenses (ads, returns processing, storage, etc.)
  return calculateGrossProfit(financials);
}

function calculateGrossMargin(financials) {
  const netSales = calculateNetSales(financials);
  const grossProfit = calculateGrossProfit(financials);
  return netSales > 0 ? (grossProfit / netSales) * 100 : 0;
}

function calculateNetMargin(financials) {
  const netSales = calculateNetSales(financials);
  const netProfit = calculateNetProfit(financials);
  return netSales > 0 ? (netProfit / netSales) * 100 : 0;
}

function calculateRefundRate(financials) {
  const grossSales = calculateGrossSales(financials);
  const totalRefunds = calculateTotalRefunds(financials);
  return grossSales > 0 ? (totalRefunds / grossSales) * 100 : 0;
}

function calculateRefundByReason(financials) {
  const byReason = {};
  financials
    .filter(f => f.isRefund)
    .forEach(f => {
      const reason = f.refundReason || 'Unknown';
      if (!byReason[reason]) {
        byReason[reason] = { amount: 0, count: 0 };
      }
      byReason[reason].amount += Math.abs(f.amount || 0);
      byReason[reason].count++;
    });
  return byReason;
}

function calculateAvgCostPerOrder(financials) {
  const totalOrders = new Set(financials.map(f => f.orderId)).size;
  const totalCOGS = calculateTotalCOGS(financials);
  return totalOrders > 0 ? totalCOGS / totalOrders : 0;
}

function calculateProfitPerUnit(financials) {
  const totalUnits = financials.reduce((sum, f) => sum + (f.quantity || 0), 0);
  const netProfit = calculateNetProfit(financials);
  return totalUnits > 0 ? netProfit / totalUnits : 0;
}

// ============================================
// INVENTORY METRICS
// ============================================

/**
 * Calculate all inventory metrics
 */
function calculateInventoryMetricsComplete(inventory, orders) {
  return {
    // Quantity Metrics
    totalUnits: calculateTotalUnits(inventory),
    fulfillableUnits: calculateFulfillableUnits(inventory),
    reservedUnits: calculateReservedUnits(inventory),
    inboundUnits: calculateInboundUnits(inventory),
    
    // Value Metrics
    totalInventoryValue: calculateInventoryValue(inventory),
    averageInventoryValue: calculateAverageInventoryValue(inventory),
    
    // Health Metrics
    stockHealthScore: calculateStockHealthScore(inventory),
    sellThroughRate: calculateSellThroughRate(inventory, orders),
    inventoryTurnover: calculateInventoryTurnover(inventory, orders),
    daysOfInventory: calculateDaysOfInventory(inventory, orders),
    
    // Age Metrics
    averageAge: calculateAverageInventoryAge(inventory),
    agedInventory: categorizeAgedInventory(inventory),
    deadStock: identifyDeadStock(inventory, orders),
    
    // Risk Metrics
    lowStockAlerts: identifyLowStock(inventory),
    overstockAlerts: identifyOverstock(inventory),
    outOfStockRisk: assessOutOfStockRisk(inventory, orders),
    
    // Optimization
    reorderSuggestions: generateReorderSuggestions(inventory, orders),
    excessInventory: identifyExcessInventory(inventory)
  };
}

function calculateTotalUnits(inventory) {
  return inventory.reduce((sum, i) => sum + (i.quantity || 0), 0);
}

function calculateFulfillableUnits(inventory) {
  return inventory.reduce((sum, i) => sum + (i.fulfillable || 0), 0);
}

function calculateReservedUnits(inventory) {
  return inventory.reduce((sum, i) => sum + (i.reserved || 0), 0);
}

function calculateInboundUnits(inventory) {
  return inventory.reduce((sum, i) => sum + (i.inbound || 0), 0);
}

function calculateInventoryValue(inventory) {
  return inventory.reduce((sum, i) => sum + ((i.quantity || 0) * (i.unitCost || 25)), 0);
}

function calculateAverageInventoryValue(inventory) {
  return inventory.length > 0 ? calculateInventoryValue(inventory) / inventory.length : 0;
}

function calculateStockHealthScore(inventory) {
  const lowStock = inventory.filter(i => i.fulfillable < 10 && i.fulfillable > 0).length;
  const outOfStock = inventory.filter(i => i.fulfillable === 0).length;
  const overstock = inventory.filter(i => i.quantity > 100).length;
  const aged = inventory.filter(i => i.age > 90).length;
  
  const score = 100 - (lowStock * 2) - (outOfStock * 5) - (overstock * 1) - (aged * 3);
  return Math.max(0, Math.min(100, score));
}

function calculateSellThroughRate(inventory, orders) {
  const totalUnits = calculateTotalUnits(inventory);
  const unitsSold = orders.reduce((sum, o) => sum + (o.quantity || 0), 0);
  const avgInventory = totalUnits / 2;
  return avgInventory > 0 ? (unitsSold / avgInventory) * 100 : 0;
}

function calculateInventoryTurnover(inventory, orders) {
  const cogs = orders.reduce((sum, o) => sum + (o.cogs || o.amount * 0.5), 0);
  const avgInventory = calculateInventoryValue(inventory) / 25;
  return avgInventory > 0 ? cogs / avgInventory : 0;
}

function calculateDaysOfInventory(inventory, orders) {
  const dailySales = orders.length > 0 ? 
    orders.reduce((sum, o) => sum + (o.quantity || 0), 0) / 30 : 0;
  const totalUnits = calculateTotalUnits(inventory);
  return dailySales > 0 ? totalUnits / dailySales : 999;
}

function calculateAverageInventoryAge(inventory) {
  const withAge = inventory.filter(i => i.age > 0);
  if (withAge.length === 0) return 0;
  return withAge.reduce((sum, i) => sum + i.age, 0) / withAge.length;
}

function categorizeAgedInventory(inventory) {
  return {
    fresh: inventory.filter(i => i.age <= 30).length,
    aging: inventory.filter(i => i.age > 30 && i.age <= 60).length,
    aged: inventory.filter(i => i.age > 60 && i.age <= 90).length,
    old: inventory.filter(i => i.age > 90 && i.age <= 180).length,
    dead: inventory.filter(i => i.age > 180).length
  };
}

function identifyDeadStock(inventory, orders) {
  const skusWithOrders = new Set(orders.map(o => o.sku));
  return inventory.filter(i => 
    i.quantity > 0 && 
    i.age > 180 && 
    !skusWithOrders.has(i.sku)
  );
}

function identifyLowStock(inventory) {
  return inventory.filter(i => 
    i.fulfillable > 0 && 
    i.fulfillable < 10
  ).map(i => ({
    sku: i.sku,
    asin: i.asin,
    currentStock: i.fulfillable,
    reorderPoint: 20,
    recommendedReorder: 50 - i.fulfillable
  }));
}

function identifyOverstock(inventory) {
  return inventory.filter(i => i.quantity > 100).map(i => ({
    sku: i.sku,
    asin: i.asin,
    currentStock: i.quantity,
    recommendedStock: 50,
    excessUnits: i.quantity - 50
  }));
}

function assessOutOfStockRisk(inventory, orders) {
  const salesVelocity = calculateSalesVelocity(orders);
  
  return inventory.map(i => {
    const dailySales = salesVelocity[i.sku] || 0;
    const daysRemaining = dailySales > 0 ? i.fulfillable / dailySales : 999;
    
    return {
      sku: i.sku,
      asin: i.asin,
      currentStock: i.fulfillable,
      inbound: i.inbound,
      dailySales: dailySales,
      daysRemaining: Math.round(daysRemaining),
      risk: daysRemaining < 7 ? 'HIGH' : daysRemaining < 14 ? 'MEDIUM' : 'LOW'
    };
  }).filter(i => i.risk !== 'LOW');
}

function calculateSalesVelocity(orders) {
  const velocity = {};
  const dailySales = {};
  
  orders.forEach(o => {
    const sku = o.sku;
    const day = Utilities.formatDate(o.orderDate, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    
    if (!dailySales[sku]) {
      dailySales[sku] = {};
    }
    if (!dailySales[sku][day]) {
      dailySales[sku][day] = 0;
    }
    dailySales[sku][day] += o.quantity || 0;
  });
  
  Object.keys(dailySales).forEach(sku => {
    const days = Object.values(dailySales[sku]);
    velocity[sku] = days.length > 0 ? days.reduce((a, b) => a + b, 0) / days.length : 0;
  });
  
  return velocity;
}

function generateReorderSuggestions(inventory, orders) {
  const velocity = calculateSalesVelocity(orders);
  const leadTimeDays = 14;
  const safetyStock = 10;
  
  return inventory
    .map(i => {
      const dailyVelocity = velocity[i.sku] || 0;
      const reorderPoint = (dailyVelocity * leadTimeDays) + safetyStock;
      const suggestedQuantity = Math.max(0, reorderPoint - i.fulfillable - i.inbound);
      
      return {
        sku: i.sku,
        asin: i.asin,
        currentStock: i.fulfillable,
        inbound: i.inbound,
        dailyVelocity: dailyVelocity,
        reorderPoint: Math.round(reorderPoint),
        suggestedQuantity: Math.round(suggestedQuantity),
        urgency: dailyVelocity * leadTimeDays > i.fulfillable + i.inbound ? 'HIGH' : 'NORMAL'
      };
    })
    .filter(i => i.suggestedQuantity > 0)
    .sort((a, b) => b.dailyVelocity - a.dailyVelocity);
}

function identifyExcessInventory(inventory) {
  return inventory.filter(i => i.quantity > 50 && i.age > 60).map(i => ({
    sku: i.sku,
    asin: i.asin,
    quantity: i.quantity,
    age: i.age,
    estimatedValue: i.quantity * 25,
    recommendation: i.age > 120 ? 'Consider liquidation' : 'Run promotions'
  }));
}

// ============================================
// ADVERTISING METRICS
// ============================================

function calculateAdvertisingMetrics(adData) {
  return {
    totalSpend: calculateAdSpend(adData),
    spendByCampaign: calculateSpendByCampaign(adData),
    acos: calculateACOS(adData),
    roas: calculateROAS(adData),
    impressions: calculateImpressions(adData),
    clicks: calculateClicks(adData),
    ctr: calculateCTR(adData),
    cpc: calculateCPC(adData),
    conversions: calculateConversions(adData),
    cvr: calculateCVR(adData)
  };
}

function calculateAdSpend(adData) {
  return adData.reduce((sum, a) => sum + (a.spend || 0), 0);
}

function calculateSpendByCampaign(adData) {
  const byCampaign = {};
  adData.forEach(a => {
    const campaign = a.campaign || 'Unknown';
    if (!byCampaign[campaign]) {
      byCampaign[campaign] = { spend: 0, sales: 0 };
    }
    byCampaign[campaign].spend += a.spend || 0;
    byCampaign[campaign].sales += a.sales || 0;
  });
  return byCampaign;
}

function calculateACOS(adData) {
  const spend = calculateAdSpend(adData);
  const sales = adData.reduce((sum, a) => sum + (a.sales || 0), 0);
  return sales > 0 ? (spend / sales) * 100 : 0;
}

function calculateROAS(adData) {
  const spend = calculateAdSpend(adData);
  const sales = adData.reduce((sum, a) => sum + (a.sales || 0), 0);
  return spend > 0 ? sales / spend : 0;
}

function calculateImpressions(adData) {
  return adData.reduce((sum, a) => sum + (a.impressions || 0), 0);
}

function calculateClicks(adData) {
  return adData.reduce((sum, a) => sum + (a.clicks || 0), 0);
}

function calculateCTR(adData) {
  const impressions = calculateImpressions(adData);
  const clicks = calculateClicks(adData);
  return impressions > 0 ? (clicks / impressions) * 100 : 0;
}

function calculateCPC(adData) {
  const spend = calculateAdSpend(adData);
  const clicks = calculateClicks(adData);
  return clicks > 0 ? spend / clicks : 0;
}

function calculateConversions(adData) {
  return adData.reduce((sum, a) => sum + (a.conversions || 0), 0);
}

function calculateCVR(adData) {
  const clicks = calculateClicks(adData);
  const conversions = calculateConversions(adData);
  return clicks > 0 ? (conversions / clicks) * 100 : 0;
}

// ============================================
// CUSTOMER METRICS
// ============================================

function calculateCustomerMetrics(orders, returnsData, reviewsData) {
  return {
    totalCustomers: calculateTotalCustomers(orders),
    repeatCustomerRate: calculateRepeatCustomerRate(orders),
    customerLifetimeValue: calculateCLV(orders),
    averageRating: calculateAverageRating(reviewsData),
    totalReviews: reviewsData ? reviewsData.length : 0,
    returnRate: calculateReturnRate(orders, returnsData),
    netPromoterScore: calculateNPS(reviewsData)
  };
}

function calculateTotalCustomers(orders) {
  return new Set(orders.map(o => o.buyerEmail || o.customerId)).size;
}

function calculateRepeatCustomerRate(orders) {
  const customerCounts = {};
  orders.forEach(o => {
    const customer = o.buyerEmail || o.customerId;
    if (customer) {
      customerCounts[customer] = (customerCounts[customer] || 0) + 1;
    }
  });
  
  const repeatCustomers = Object.values(customerCounts).filter(c => c > 1).length;
  const totalCustomers = Object.keys(customerCounts).length;
  
  return totalCustomers > 0 ? (repeatCustomers / totalCustomers) * 100 : 0;
}

function calculateCLV(orders) {
  const customerValue = {};
  orders.forEach(o => {
    const customer = o.buyerEmail || o.customerId;
    if (customer) {
      if (!customerValue[customer]) {
        customerValue[customer] = { revenue: 0, orders: 0 };
      }
      customerValue[customer].revenue += o.amount || 0;
      customerValue[customer].orders++;
    }
  });
  
  const values = Object.values(customerValue);
  const avgRevenue = values.length > 0 ? values.reduce((sum, v) => sum + v.revenue, 0) / values.length : 0;
  const avgOrders = values.length > 0 ? values.reduce((sum, v) => sum + v.orders, 0) / values.length : 0;
  
  return avgRevenue * avgOrders * 3;
}

function calculateAverageRating(reviewsData) {
  if (!reviewsData || reviewsData.length === 0) return 0;
  const total = reviewsData.reduce((sum, r) => sum + (r.rating || 0), 0);
  return total / reviewsData.length;
}

function calculateReturnRate(orders, returnsData) {
  const totalOrders = orders.length;
  const totalReturns = returnsData ? returnsData.length : 0;
  return totalOrders > 0 ? (totalReturns / totalOrders) * 100 : 0;
}

function calculateNPS(reviewsData) {
  if (!reviewsData || reviewsData.length === 0) return 0;
  
  const promoters = reviewsData.filter(r => r.rating >= 4).length;
  const detractors = reviewsData.filter(r => r.rating <= 2).length;
  const total = reviewsData.length;
  
  return total > 0 ? ((promoters - detractors) / total) * 100 : 0;
}

// ============================================
// GROWTH METRICS
// ============================================

function calculateGrowthMetrics(currentPeriod, previousPeriod) {
  return {
    revenueGrowth: calculateGrowth(currentPeriod.revenue, previousPeriod.revenue),
    unitsGrowth: calculateGrowth(currentPeriod.units, previousPeriod.units),
    ordersGrowth: calculateGrowth(currentPeriod.orders, previousPeriod.orders),
    marginGrowth: calculateGrowth(currentPeriod.margin, previousPeriod.margin),
    customerGrowth: calculateGrowth(currentPeriod.customers, previousPeriod.customers),
    projectedAnnualRevenue: currentPeriod.revenue * 12,
    projectedAnnualProfit: currentPeriod.profit * 12
  };
}

function calculateGrowth(current, previous) {
  if (!previous || previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function filterOrdersByDate(orders, dateRange) {
  if (!dateRange || !dateRange.start || !dateRange.end) {
    return orders;
  }
  
  const startDate = new Date(dateRange.start);
  const endDate = new Date(dateRange.end);
  
  return orders.filter(o => {
    if (!o.orderDate) return false;
    return o.orderDate >= startDate && o.orderDate <= endDate;
  });
}
