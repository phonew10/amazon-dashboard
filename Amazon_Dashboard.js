/**
 * Amazon Business Dashboard - Main Apps Script
 * Comprehensive dashboard for Amazon sellers
 * 
 * Features:
 * - Data consolidation from Orders, Financial, and Inventory sheets
 * - Dynamic filtering by date, SKU, ASIN, Store, and country
 * - Real-time KPI calculations
 * - Interactive charts and visualizations
 * - Professional dashboard layout
 * 
 * @version 1.0.0
 * @author Amazon Dashboard Generator
 */

// ============================================
// CONSTANTS & CONFIGURATION
// ============================================

const CONFIG = {
  sheets: {
    orders: 'Orders',
    financial: 'Financial',
    inventory: 'Inventory',
    dashboard: 'Dashboard',
    analytics: 'Analytics',
    settings: 'Settings'
  },
  dateFormats: {
    US: 'MM/dd/yyyy',
    EU: 'dd/MM/yyyy',
    ISO: 'yyyy-MM-dd'
  },
  currencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY'],
  refreshInterval: 300000, // 5 minutes
  maxRows: 100000,
  chartColors: {
    primary: '#FF9900',      // Amazon Orange
    secondary: '#232F3E',    // Amazon Dark Blue
    success: '#00A650',      // Green
    warning: '#FFB81C',      // Yellow
    danger: '#E53935',       // Red
    neutral: '#666666',      // Gray
    palette: ['#FF9900', '#232F3E', '#00A650', '#FFB81C', '#E53935', '#7FDBFF', '#FF6B6B']
  },
  // Column name mappings - automatically detects these column names
  columnMappings: {
    orders: {
      'order-id': ['order-id', 'order id', 'amazon-order-id', 'orderid', 'order_id'],
      'sku': ['sku', 'seller sku', 'product sku', 'item sku'],
      'asin': ['asin', 'asin1'],
      'purchase-date': ['purchase-date', 'order-date', 'date', 'order date'],
      'amount': ['amount', 'total', 'order-total', 'price-amount', 'item-price', 'price'],
      'quantity': ['quantity', 'quantity-ordered', 'item-quantity', 'qty'],
      'status': ['order-status', 'status', 'fulfillment-channel'],
      'store': ['store', 'marketplace', 'country', 'ship-country']
    },
    financial: {
      'order-id': ['order-id', 'order id', 'amazon-order-id'],
      'sku': ['sku', 'seller sku'],
      'asin': ['asin'],
      'amount': ['amount', 'principal', 'price', 'total'],
      'type': ['type', 'transaction-type', 'event-type'],
      'fees': ['fees', 'amazon-fees', 'fee-amount', 'commission']
    },
    inventory: {
      'sku': ['sku', 'seller sku'],
      'asin': ['asin'],
      'fnsku': ['fnsku'],
      'quantity': ['quantity', 'afn-fulfillable-quantity', 'in-stock-quantity', 'available'],
      'inbound': ['inbound', 'inbound-quantity', 'shipped'],
      'reserved': ['reserved', 'reserved-quantity'],
      'fulfillable': ['fulfillable', 'available'],
      'age': ['age', 'days-in-stock', 'days in stock'],
      'store': ['store', 'marketplace', 'country']
    }
  }
};

// ============================================
// MAIN DASHBOARD FUNCTION
// ============================================

/**
 * Main function to generate the dashboard
 * Run this function to create/update the dashboard
 */
function createDashboard() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Validate required sheets exist
    validateSheetStructure(ss);
    
    // Get data from source sheets
    const ordersData = getOrdersData(ss);
    const financialData = getFinancialData(ss);
    const inventoryData = getInventoryData(ss);
    
    // Log detected columns for each sheet
    logDetectedColumns('Orders', ordersData.headers, CONFIG.columnMappings.orders);
    logDetectedColumns('Financial', financialData.headers, CONFIG.columnMappings.financial);
    logDetectedColumns('Inventory', inventoryData.headers, CONFIG.columnMappings.inventory);
    
    // Consolidate data
    const consolidatedData = consolidateData(ordersData, financialData, inventoryData);
    
    // Create dashboard
    createDashboardSheet(ss, consolidatedData);
    
    // Create analytics sheet
    createAnalyticsSheet(ss, consolidatedData);
    
    // Show summary
    showDataSummary(consolidatedData);
    
    SpreadsheetApp.getActiveSpreadsheet().toast(
      'Dashboard created!\\nOrders: ' + consolidatedData.orders.length + 
      '\\nFinancial: ' + consolidatedData.financials.length + 
      '\\nInventory: ' + consolidatedData.inventory.length,
      'Success', 10
    );
    
    return true;
  } catch (error) {
    Logger.log('Error creating dashboard: ' + error.toString());
    throw error;
  }
}

/**
 * Log detected columns for debugging
 */
function logDetectedColumns(sheetName, headers, mappings) {
  if (!headers || headers.length === 0) {
    Logger.log(sheetName + ': No data found');
    return;
  }
  
  const colMap = getColumnMapping(headers, mappings);
  const detected = [];
  const missing = [];
  
  for (const [name, info] of Object.entries(colMap)) {
    if (info.found) {
      detected.push(`${name}="${info.name}"`);
    } else {
      missing.push(name);
    }
  }
  
  Logger.log(`\\n=== ${sheetName} Sheet ===`);
  Logger.log('Total columns: ' + headers.length);
  Logger.log('Detected: ' + detected.join(', '));
  if (missing.length > 0) {
    Logger.log('Using defaults for: ' + missing.join(', '));
  }
}

/**
 * Show data processing summary
 */
function showDataSummary(consolidated) {
  Logger.log('\\n========== DATA SUMMARY ==========');
  Logger.log('Orders: ' + consolidated.orders.length + ' records');
  Logger.log('Financial: ' + consolidated.financials.length + ' records');
  Logger.log('Inventory: ' + consolidated.inventory.length + ' records');
  Logger.log('Merged: ' + consolidated.merged.length + ' products');
  Logger.log('===================================\\n');
}

/**
 * Refresh dashboard data without recreating structure
 */
function refreshDashboard() {
  try {
    createDashboard();
    return 'Dashboard refreshed successfully';
  } catch (error) {
    return 'Error refreshing dashboard: ' + error.toString();
  }
}

// ============================================
// DATA RETRIEVAL FUNCTIONS
// ============================================

/**
 * Get data from Orders sheet
 */
function getOrdersData(ss) {
  const sheet = ss.getSheetByName(CONFIG.sheets.orders);
  if (!sheet) {
    throw new Error('Orders sheet not found. Please ensure the sheet is named "Orders"');
  }
  
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  
  if (lastRow < 2) {
    return { headers: [], data: [] };
  }
  
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const data = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  
  return { headers, data };
}

/**
 * Get data from Financial sheet
 */
function getFinancialData(ss) {
  const sheet = ss.getSheetByName(CONFIG.sheets.financial);
  if (!sheet) {
    throw new Error('Financial sheet not found. Please ensure the sheet is named "Financial"');
  }
  
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  
  if (lastRow < 2) {
    return { headers: [], data: [] };
  }
  
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const data = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  
  return { headers, data };
}

/**
 * Get data from Inventory sheet
 */
function getInventoryData(ss) {
  const sheet = ss.getSheetByName(CONFIG.sheets.inventory);
  if (!sheet) {
    throw new Error('Inventory sheet not found. Please ensure the sheet is named "Inventory"');
  }
  
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  
  if (lastRow < 2) {
    return { headers: [], data: [] };
  }
  
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const data = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  
  return { headers, data };
}

// ============================================
// DATA VALIDATION
// ============================================

/**
 * Validate required sheets exist
 */
function validateSheetStructure(ss) {
  const requiredSheets = [CONFIG.sheets.orders, CONFIG.sheets.financial, CONFIG.sheets.inventory];
  const existingSheets = ss.getSheets().map(s => s.getName());
  
  const missingSheets = requiredSheets.filter(s => !existingSheets.includes(s));
  
  if (missingSheets.length > 0) {
    throw new Error('Missing required sheets: ' + missingSheets.join(', ') + 
                    '. Please create these sheets with Amazon report data.');
  }
}

/**
 * Validate required columns exist
 */
function validateColumns(headers, requiredColumns, sheetName) {
  const missingColumns = requiredColumns.filter(col => 
    !headers.some(h => h.toString().toLowerCase().includes(col.toLowerCase()))
  );
  
  if (missingColumns.length > 0) {
    Logger.log('Warning: Missing recommended columns in ' + sheetName + ': ' + missingColumns.join(', '));
  }
}

// ============================================
// DATA CONSOLIDATION
// ============================================

/**
 * Consolidate data from Orders, Financial, and Inventory sheets
 */
function consolidateData(ordersData, financialData, inventoryData) {
  const consolidated = {
    orders: [],
    financials: [],
    inventory: [],
    merged: [],
    metrics: {}
  };
  
  // Process orders data
  if (ordersData.headers.length > 0) {
    consolidated.orders = processOrdersData(ordersData);
    validateColumns(ordersData.headers, ['order-id', 'sku', 'asin', 'purchase-date', 'amount'], 'Orders');
  }
  
  // Process financial data
  if (financialData.headers.length > 0) {
    consolidated.financials = processFinancialData(financialData);
    validateColumns(financialData.headers, ['order-id', 'sku', 'asin', 'amount', 'type'], 'Financial');
  }
  
  // Process inventory data
  if (inventoryData.headers.length > 0) {
    consolidated.inventory = processInventoryData(inventoryData);
    validateColumns(inventoryData.headers, ['sku', 'asin', 'fnsku', 'quantity'], 'Inventory');
  }
  
  // Merge data
  consolidated.merged = mergeAllData(consolidated);
  
  // Calculate metrics
  consolidated.metrics = calculateAllMetrics(consolidated);
  
  return consolidated;
}

/**
 * Process orders data and normalize - DYNAMIC HEADER DETECTION
 */
function processOrdersData(ordersData) {
  const processed = [];
  const headers = ordersData.headers.map(h => h.toString().toLowerCase().trim());
  
  // Log detected columns for debugging
  Logger.log('Orders Sheet - Detected columns: ' + JSON.stringify(headers));
  
  // Dynamic column detection using mappings
  const colMap = getColumnMapping(headers, CONFIG.columnMappings.orders);
  
  // Report detected columns
  Logger.log('Orders Column Mapping: ' + JSON.stringify(colMap));
  
  for (let i = 0; i < ordersData.data.length; i++) {
    const row = ordersData.data[i];
    if (!row || row.length === 0) continue;
    
    processed.push({
      orderId: getRowValue(row, colMap['order-id']),
      sku: getRowValue(row, colMap['sku']),
      asin: getRowValue(row, colMap['asin']),
      orderDate: parseDate(getRowValue(row, colMap['purchase-date'])),
      amount: parseNumber(getRowValue(row, colMap['amount'])),
      quantity: parseNumber(getRowValue(row, colMap['quantity'])) || 1,
      status: getRowValue(row, colMap['status']),
      store: getRowValue(row, colMap['store'])
    });
  }
  
  Logger.log('Processed ' + processed.length + ' orders');
  return processed;
}

/**
 * Process financial data and normalize - DYNAMIC HEADER DETECTION
 */
function processFinancialData(financialData) {
  const processed = [];
  const headers = financialData.headers.map(h => h.toString().toLowerCase().trim());
  
  Logger.log('Financial Sheet - Detected columns: ' + JSON.stringify(headers));
  
  const colMap = getColumnMapping(headers, CONFIG.columnMappings.financial);
  Logger.log('Financial Column Mapping: ' + JSON.stringify(colMap));
  
  for (let i = 0; i < financialData.data.length; i++) {
    const row = financialData.data[i];
    if (!row || row.length === 0) continue;
    
    const type = getRowValue(row, colMap['type']).toString().toLowerCase();
    const isRefund = type.includes('refund') || type.includes('return');
    
    processed.push({
      orderId: getRowValue(row, colMap['order-id']),
      sku: getRowValue(row, colMap['sku']),
      asin: getRowValue(row, colMap['asin']),
      amount: parseNumber(getRowValue(row, colMap['amount'])),
      fees: parseNumber(getRowValue(row, colMap['fees'])),
      type: type,
      isRefund: isRefund,
      quantity: parseNumber(getRowValue(row, colMap['quantity'])) || 1
    });
  }
  
  Logger.log('Processed ' + processed.length + ' financial records');
  return processed;
}

/**
 * Process inventory data and normalize - DYNAMIC HEADER DETECTION
 */
function processInventoryData(inventoryData) {
  const processed = [];
  const headers = inventoryData.headers.map(h => h.toString().toLowerCase().trim());
  
  Logger.log('Inventory Sheet - Detected columns: ' + JSON.stringify(headers));
  
  const colMap = getColumnMapping(headers, CONFIG.columnMappings.inventory);
  Logger.log('Inventory Column Mapping: ' + JSON.stringify(colMap));
  
  for (let i = 0; i < inventoryData.data.length; i++) {
    const row = inventoryData.data[i];
    if (!row || row.length === 0) continue;
    
    processed.push({
      sku: getRowValue(row, colMap['sku']),
      asin: getRowValue(row, colMap['asin']),
      fnsku: getRowValue(row, colMap['fnsku']),
      quantity: parseNumber(getRowValue(row, colMap['quantity'])),
      inbound: parseNumber(getRowValue(row, colMap['inbound'])),
      reserved: parseNumber(getRowValue(row, colMap['reserved'])),
      fulfillable: parseNumber(getRowValue(row, colMap['fulfillable'])),
      age: parseNumber(getRowValue(row, colMap['age'])),
      store: getRowValue(row, colMap['store'])
    });
  }
  
  Logger.log('Processed ' + processed.length + ' inventory records');
  return processed;
}

/**
 * Merge all data sources by SKU/ASIN
 */
function mergeAllData(consolidated) {
  const merged = [];
  const ordersMap = new Map();
  const financialMap = new Map();
  
  // Create lookup maps
  consolidated.orders.forEach(o => {
    const key = o.sku + '_' + o.asin;
    if (!ordersMap.has(key)) {
      ordersMap.set(key, []);
    }
    ordersMap.get(key).push(o);
  });
  
  consolidated.financials.forEach(f => {
    const key = f.sku + '_' + f.asin;
    if (!financialMap.has(key)) {
      financialMap.set(key, []);
    }
    financialMap.get(key).push(f);
  });
  
  // Merge inventory with orders and financials
  consolidated.inventory.forEach(inv => {
    const key = inv.sku + '_' + inv.asin;
    const orders = ordersMap.get(key) || [];
    const financials = financialMap.get(key) || [];
    
    merged.push({
      sku: inv.sku,
      asin: inv.asin,
      fnsku: inv.fnsku,
      store: inv.store,
      quantity: inv.quantity,
      inbound: inv.inbound,
      reserved: inv.reserved,
      fulfillable: inv.fulfillable,
      age: inv.age,
      orders: orders,
      financials: financials
    });
  });
  
  return merged;
}

// ============================================
// METRICS CALCULATIONS
// ============================================

/**
 * Calculate all business metrics
 */
function calculateAllMetrics(consolidated) {
  const metrics = {
    sales: calculateSalesMetrics(consolidated.orders),
    financial: calculateFinancialMetrics(consolidated.financials),
    inventory: calculateInventoryMetrics(consolidated.inventory),
    performance: calculatePerformanceMetrics(consolidated),
    trends: calculateTrendMetrics(consolidated)
  };
  
  return metrics;
}

/**
 * Calculate sales metrics
 */
function calculateSalesMetrics(orders) {
  if (!orders || orders.length === 0) {
    return getDefaultMetrics('sales');
  }
  
  const totalRevenue = orders.reduce((sum, o) => sum + (o.amount || 0), 0);
  const totalUnits = orders.reduce((sum, o) => sum + (o.quantity || 0), 0);
  const uniqueOrders = new Set(orders.map(o => o.orderId)).size;
  const uniqueSKUs = new Set(orders.map(o => o.sku)).size;
  const uniqueASINs = new Set(orders.map(o => o.asin)).filter(a => a).length;
  
  // Calculate by store/marketplace
  const byStore = {};
  orders.forEach(o => {
    const store = o.store || 'Unknown';
    if (!byStore[store]) {
      byStore[store] = { revenue: 0, units: 0, orders: new Set() };
    }
    byStore[store].revenue += o.amount || 0;
    byStore[store].units += o.quantity || 0;
    byStore[store].orders.add(o.orderId);
  });
  
  // Calculate by date (daily)
  const byDate = {};
  orders.forEach(o => {
    if (o.orderDate) {
      const dateKey = formatDate(o.orderDate);
      if (!byDate[dateKey]) {
        byDate[dateKey] = { revenue: 0, units: 0 };
      }
      byDate[dateKey].revenue += o.amount || 0;
      byDate[dateKey].units += o.quantity || 0;
    }
  });
  
  return {
    totalRevenue: totalRevenue,
    totalUnits: totalUnits,
    uniqueOrders: uniqueOrders,
    uniqueSKUs: uniqueSKUs,
    uniqueASINs: uniqueASINs,
    aov: uniqueOrders > 0 ? totalRevenue / uniqueOrders : 0,
    revenuePerSKU: uniqueSKUs > 0 ? totalRevenue / uniqueSKUs : 0,
    unitsPerOrder: uniqueOrders > 0 ? totalUnits / uniqueOrders : 0,
    byStore: byStore,
    byDate: byDate
  };
}

/**
 * Calculate financial metrics
 */
function calculateFinancialMetrics(financials) {
  if (!financials || financials.length === 0) {
    return getDefaultMetrics('financial');
  }
  
  const totalRevenue = financials
    .filter(f => !f.isRefund)
    .reduce((sum, f) => sum + (f.amount || 0), 0);
  
  const totalRefunds = financials
    .filter(f => f.isRefund)
    .reduce((sum, f) => sum + Math.abs(f.amount || 0), 0);
  
  const totalFees = financials
    .filter(f => f.type.includes('fee') || f.type.includes('commission'))
    .reduce((sum, f) => sum + (f.amount || 0), 0);
  
  const totalCosts = financials
    .filter(f => f.type.includes('cost') || f.type.includes('purchase'))
    .reduce((sum, f) => sum + (f.amount || 0), 0);
  
  const netRevenue = totalRevenue - totalRefunds;
  const grossProfit = netRevenue - totalFees - totalCosts;
  
  return {
    totalRevenue: totalRevenue,
    totalRefunds: totalRefunds,
    refundRate: totalRevenue > 0 ? (totalRefunds / totalRevenue) * 100 : 0,
    totalFees: Math.abs(totalFees),
    totalCosts: Math.abs(totalCosts),
    netRevenue: netRevenue,
    grossProfit: grossProfit,
    grossMargin: netRevenue > 0 ? (grossProfit / netRevenue) * 100 : 0,
    feePercentage: netRevenue > 0 ? (Math.abs(totalFees) / netRevenue) * 100 : 0
  };
}

/**
 * Calculate inventory metrics
 */
function calculateInventoryMetrics(inventory) {
  if (!inventory || inventory.length === 0) {
    return getDefaultMetrics('inventory');
  }
  
  const totalQuantity = inventory.reduce((sum, i) => sum + (i.quantity || 0), 0);
  const totalInbound = inventory.reduce((sum, i) => sum + (i.inbound || 0), 0);
  const totalReserved = inventory.reduce((sum, i) => sum + (i.reserved || 0), 0);
  const totalFulfillable = inventory.reduce((sum, i) => sum + (i.fulfillable || 0), 0);
  
  // Aged inventory
  const aged30 = inventory.filter(i => i.age > 30).length;
  const aged60 = inventory.filter(i => i.age > 60).length;
  const aged90 = inventory.filter(i => i.age > 90).length;
  
  // Dead stock (no sales, assume from orders data)
  const deadStock = inventory.filter(i => i.quantity > 0 && i.age > 180).length;
  const overstock = inventory.filter(i => i.quantity > 100).length;
  const lowStock = inventory.filter(i => i.fulfillable > 0 && i.fulfillable < 10).length;
  
  // Estimated inventory value (would need cost data)
  const estimatedValue = totalQuantity * 25; // Placeholder - should use actual cost
  
  return {
    totalQuantity: totalQuantity,
    totalInbound: totalInbound,
    totalReserved: totalReserved,
    totalFulfillable: totalFulfillable,
    aged30: aged30,
    aged60: aged60,
    aged90: aged90,
    deadStock: deadStock,
    overstock: overstock,
    lowStock: lowStock,
    estimatedValue: estimatedValue,
    stockOutRisk: lowStock,
    excessInventory: overstock + aged60
  };
}

/**
 * Calculate performance metrics
 */
function calculatePerformanceMetrics(consolidated) {
  const sales = consolidated.metrics.sales;
  const financial = consolidated.metrics.financial;
  const inventory = consolidated.metrics.inventory;
  
  // Calculate sell-through rate (units sold / average inventory)
  const avgInventory = inventory.totalQuantity > 0 ? inventory.totalQuantity : 1;
  const sellThroughRate = sales.totalUnits > 0 ? 
    (sales.totalUnits / avgInventory) * 100 : 0;
  
  // Inventory turnover (annualized)
  const daysInPeriod = 30; // Assume 30 day period
  const inventoryTurnover = avgInventory > 0 ? 
    (sales.totalUnits / avgInventory) * (365 / daysInPeriod) : 0;
  
  return {
    sellThroughRate: sellThroughRate,
    inventoryTurnover: inventoryTurnover,
    aov: sales.aov,
    revenueGrowth: 0, // Would need historical data
    unitGrowth: 0,    // Would need historical data
    marginTrend: financial.grossMargin
  };
}

/**
 * Calculate trend metrics (requires historical data)
 */
function calculateTrendMetrics(consolidated) {
  // Placeholder for trend calculations
  // Would need to compare current period vs previous period
  
  const sales = consolidated.metrics.sales;
  const financial = consolidated.metrics.financial;
  
  return {
    revenueChange: 0,
    unitChange: 0,
    marginChange: 0,
    topSellers: getTopProducts(consolidated.merged, 'revenue', 10),
    topSellersByUnits: getTopProducts(consolidated.merged, 'units', 10),
    worstSellers: getTopProducts(consolidated.merged, 'lowest', 10)
  };
}

/**
 * Get top performing products
 */
function getTopProducts(merged, sortBy, limit) {
  const withMetrics = merged.map(item => {
    const totalRevenue = item.orders ? 
      item.orders.reduce((sum, o) => sum + (o.amount || 0), 0) : 0;
    const totalUnits = item.orders ? 
      item.orders.reduce((sum, o) => sum + (o.quantity || 0), 0) : 0;
    
    return {
      sku: item.sku,
      asin: item.asin,
      revenue: totalRevenue,
      units: totalUnits,
      quantity: item.quantity
    };
  });
  
  if (sortBy === 'revenue') {
    withMetrics.sort((a, b) => b.revenue - a.revenue);
  } else if (sortBy === 'units') {
    withMetrics.sort((a, b) => b.units - a.units);
  } else {
    withMetrics.sort((a, b) => a.revenue - b.revenue);
  }
  
  return withMetrics.slice(0, limit);
}

/**
 * Get default metrics structure
 */
function getDefaultMetrics(type) {
  switch (type) {
    case 'sales':
      return { totalRevenue: 0, totalUnits: 0, uniqueOrders: 0, aov: 0, byStore: {}, byDate: {} };
    case 'financial':
      return { totalRevenue: 0, totalRefunds: 0, refundRate: 0, grossProfit: 0, grossMargin: 0 };
    case 'inventory':
      return { totalQuantity: 0, aged30: 0, aged60: 0, aged90: 0, deadStock: 0 };
    default:
      return {};
  }
}

// ============================================
// DYNAMIC COLUMN DETECTION
// ============================================

/**
 * Get column index mapping for detected columns
 * @param {Array} headers - Array of header names from first row
 * @param {Object} mappings - Column name to possible variations mapping
 * @returns {Object} - Map of logical names to column indices
 */
function getColumnMapping(headers, mappings) {
  const result = {};
  
  for (const [logicalName, possibleNames] of Object.entries(mappings)) {
    let foundIndex = -1;
    let foundName = '';
    
    for (let i = 0; i < headers.length; i++) {
      const h = headers[i].toString().toLowerCase().trim();
      
      // Exact match first
      if (possibleNames.includes(h)) {
        foundIndex = i;
        foundName = headers[i];
        break;
      }
      
      // Partial match
      if (foundIndex === -1) {
        for (const name of possibleNames) {
          if (h.includes(name.toLowerCase()) || name.toLowerCase().includes(h)) {
            foundIndex = i;
            foundName = headers[i];
            break;
          }
        }
      }
    }
    
    result[logicalName] = {
      index: foundIndex,
      name: foundName || 'NOT FOUND',
      found: foundIndex >= 0
    };
  }
  
  return result;
}

/**
 * Get value from row using column mapping
 * @param {Array} row - Data row
 * @param {Object} colInfo - Column info from getColumnMapping
 * @returns {*} - Value or empty string
 */
function getRowValue(row, colInfo) {
  if (!colInfo || !colInfo.found || colInfo.index < 0) {
    return '';
  }
  return row[colInfo.index];
}

/**
 * Find index of column in headers (legacy support)
 */
function findIndex(headers, possibleNames) {
  for (let i = 0; i < headers.length; i++) {
    const h = headers[i].toString().toLowerCase().trim();
    if (possibleNames.some(name => h.includes(name.toLowerCase()))) {
      return i;
    }
  }
  return -1;
}

/**
 * Show detected columns for debugging
 */
function showDetectedColumns(sheetName, headers, colMapping) {
  const detected = [];
  const missing = [];
  
  for (const [logicalName, info] of Object.entries(colMapping)) {
    if (info.found) {
      detected.push(`${logicalName} → "${info.name}" (col ${info.index + 1})`);
    } else {
      missing.push(logicalName);
    }
  
  Logger.log(`\\n${sheetName} Sheet - Column Detection:`);
  Logger.log('Detected: ' + detected.join(', '));
  if (missing.length > 0) {
    Logger.log('Missing (will use defaults): ' + missing.join(', '));
  }
}

/**
 * Parse date from various formats
 */
function parseDate(value) {
  if (!value) return null;
  
  if (value instanceof Date) {
    return value;
  }
  
  // Try parsing string dates
  const parsed = new Date(value);
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }
  
  return null;
}

/**
 * Parse number from various formats
 */
function parseNumber(value) {
  if (value === null || value === undefined || value === '') {
    return 0;
  }
  
  if (typeof value === 'number') {
    return value;
  }
  
  // Handle string numbers (remove currency symbols, commas)
  const cleaned = value.toString().replace(/[$,£€¥\s]/g, '');
  const parsed = parseFloat(cleaned);
  
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Format date to string
 */
function formatDate(date) {
  if (!date) return '';
  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

/**
 * Format currency
 */
function formatCurrency(value, currency = 'USD') {
  return Utilities.formatString('%s %s', currency, value.toFixed(2));
}

/**
 * Format percentage
 */
function formatPercentage(value) {
  return (value * 100).toFixed(2) + '%';
}

// ============================================
// SHEET CREATION & MANAGEMENT
// ============================================

/**
 * Create or update dashboard sheet
 */
function createDashboardSheet(ss, consolidated) {
  let sheet = ss.getSheetByName(CONFIG.sheets.dashboard);
  
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.sheets.dashboard);
  }
  
  // Clear existing content
  sheet.clear();
  
  // Set up structure
  const metrics = consolidated.metrics;
  
  // Title
  sheet.getRange('A1').setValue('AMAZON BUSINESS DASHBOARD')
    .setFontSize(24)
    .setFontWeight('bold')
    .setFontColor(CONFIG.chartColors.primary);
  
  // Last updated
  sheet.getRange('A2').setValue('Last Updated: ' + new Date().toLocaleString())
    .setFontSize(10)
    .setFontColor(CONFIG.chartColors.neutral);
  
  // KPI Cards Row 1
  createKPICard(sheet, 'A4', 'Total Revenue', formatCurrency(metrics.sales.totalRevenue), CONFIG.chartColors.primary);
  createKPICard(sheet, 'D4', 'Gross Profit', formatCurrency(metrics.financial.grossProfit), CONFIG.chartColors.success);
  createKPICard(sheet, 'G4', 'Gross Margin', formatPercentage(metrics.financial.grossMargin / 100), CONFIG.chartColors.warning);
  createKPICard(sheet, 'J4', 'Units Sold', metrics.sales.totalUnits.toString(), CONFIG.chartColors.secondary);
  
  // KPI Cards Row 2
  createKPICard(sheet, 'A7', 'AOV', formatCurrency(metrics.sales.aov), CONFIG.chartColors.primary);
  createKPICard(sheet, 'D7', 'Refund Rate', formatPercentage(metrics.financial.refundRate / 100), CONFIG.chartColors.danger);
  createKPICard(sheet, 'G7', 'Total Fees', formatCurrency(metrics.financial.totalFees), CONFIG.chartColors.neutral);
  createKPICard(sheet, 'J7', 'Sell-Through', formatPercentage(metrics.performance.sellThroughRate / 100), CONFIG.chartColors.success);
  
  // KPI Cards Row 3
  createKPICard(sheet, 'A10', 'Total SKUs', metrics.sales.uniqueSKUs.toString(), CONFIG.chartColors.secondary);
  createKPICard(sheet, 'D10', 'Low Stock Items', metrics.inventory.lowStock.toString(), CONFIG.chartColors.danger);
  createKPICard(sheet, 'G10', 'Dead Stock', metrics.inventory.deadStock.toString(), CONFIG.chartColors.danger);
  createKPICard(sheet, 'J10', 'Aged 60+ Days', metrics.inventory.aged60.toString(), CONFIG.chartColors.warning);
  
  // Sales by Store Chart
  createSalesByStoreChart(sheet, 'A13', metrics.sales.byStore);
  
  // Daily Sales Trend Chart
  createDailySalesChart(sheet, 'J13', metrics.sales.byDate);
  
  // Inventory Status Chart
  createInventoryStatusChart(sheet, 'A27', metrics.inventory);
  
  // Top Products Table
  createTopProductsTable(sheet, 'J27', metrics.trends.topSellers);
  
  // Adjust column widths
  sheet.setColumnWidths(1, 10, 100);
  
  Logger.log('Dashboard sheet created successfully');
}

/**
 * Create a KPI card
 */
function createKPICard(sheet, cell, title, value, color) {
  sheet.getRange(cell).setValue(title)
    .setFontSize(10)
    .setFontColor(CONFIG.chartColors.neutral);
  sheet.getRange(cell.replace('4', '5').replace('7', '8').replace('10', '11'))
    .setValue(value)
    .setFontSize(18)
    .setFontWeight('bold')
    .setFontColor(color);
  
  // Add border
  const range = sheet.getRange(cell + ':' + cell.replace('4', '5').replace('7', '8').replace('10', '11'));
  range.setBorder(true, true, true, true, null, null, '#dddddd', SpreadsheetApp.BorderStyle.SOLID);
}

/**
 * Create sales by store chart
 */
function createSalesByStoreChart(sheet, startCell, byStore) {
  const stores = Object.keys(byStore);
  if (stores.length === 0) {
    sheet.getRange(startCell).setValue('No store data available');
    return;
  }
  
  // Prepare data for chart
  const endRow = stores.length + 1;
  const dataRange = sheet.getRange(startCell + ':C' + endRow);
  dataRange.clear();
  
  sheet.getRange(startCell).setValue('Store');
  sheet.getRange(startCell.replace('A', 'B')).setValue('Revenue');
  sheet.getRange(startCell.replace('A', 'C')).setValue('Units');
  
  for (let i = 0; i < stores.length; i++) {
    sheet.getRange(startCell + ':C').getCell(i + 2, 1).setValue(stores[i]);
    sheet.getRange(startCell + ':C').getCell(i + 2, 2).setValue(byStore[stores[i]].revenue);
    sheet.getRange(startCell + ':C').getCell(i + 2, 3).setValue(byStore[stores[i]].units);
  }
  
  // Create chart
  const chart = sheet.newChart()
    .setChartType(SpreadsheetApp.ChartType.COLUMN)
    .addRange(dataRange)
    .setPosition(stores.length + 3, 1, 0, 0)
    .setOption('title', 'Sales by Store')
    .setOption('colors', [CONFIG.chartColors.primary, CONFIG.chartColors.secondary])
    .build();
  
  sheet.insertChart(chart);
}

/**
 * Create daily sales chart
 */
function createDailySalesChart(sheet, startCell, byDate) {
  const dates = Object.keys(byDate).sort();
  if (dates.length === 0) {
    sheet.getRange(startCell).setValue('No date data available');
    return;
  }
  
  // Prepare data for chart
  const endRow = dates.length + 1;
  const dataRange = sheet.getRange(startCell + ':B' + endRow);
  dataRange.clear();
  
  sheet.getRange(startCell).setValue('Date');
  sheet.getRange(startCell.replace('J', 'K')).setValue('Revenue');
  
  for (let i = 0; i < dates.length; i++) {
    sheet.getRange(startCell + ':B').getCell(i + 2, 1).setValue(dates[i]);
    sheet.getRange(startCell + ':B').getCell(i + 2, 2).setValue(byDate[dates[i]].revenue);
  }
  
  // Create chart
  const chart = sheet.newChart()
    .setChartType(SpreadsheetApp.ChartType.LINE)
    .addRange(dataRange)
    .setPosition(dates.length + 3, 10, 0, 0)
    .setOption('title', 'Daily Sales Trend')
    .setOption('colors', [CONFIG.chartColors.primary])
    .setOption('curveType', 'smooth')
    .build();
  
  sheet.insertChart(chart);
}

/**
 * Create inventory status chart
 */
function createInventoryStatusChart(sheet, startCell, inventory) {
  const dataRange = sheet.getRange(startCell + ':D5');
  dataRange.clear();
  
  // Set headers
  sheet.getRange(startCell).setValue('Status');
  sheet.getRange(startCell.replace('A', 'B')).setValue('Count');
  
  // Data rows
  sheet.getRange(startCell + '2').setValue('Fulfillable');
  sheet.getRange(startCell.replace('A', 'B') + '2').setValue(inventory.totalFulfillable);
  
  sheet.getRange(startCell + '3').setValue('Reserved');
  sheet.getRange(startCell.replace('A', 'B') + '3').setValue(inventory.totalReserved);
  
  sheet.getRange(startCell + '4').setValue('Inbound');
  sheet.getRange(startCell.replace('A', 'B') + '4').setValue(inventory.totalInbound);
  
  sheet.getRange(startCell + '5').setValue('Aged 60+ Days');
  sheet.getRange(startCell.replace('A', 'B') + '5').setValue(inventory.aged60);
  
  // Create pie chart
  const chart = sheet.newChart()
    .setChartType(SpreadsheetApp.ChartType.PIE)
    .addRange(dataRange)
    .setPosition(15, 1, 0, 0)
    .setOption('title', 'Inventory Status')
    .setOption('colors', [CONFIG.chartColors.success, CONFIG.chartColors.warning, CONFIG.chartColors.primary, CONFIG.chartColors.danger])
    .build();
  
  sheet.insertChart(chart);
}

/**
 * Create top products table
 */
function createTopProductsTable(sheet, startCell, topProducts) {
  sheet.getRange(startCell).setValue('Top 10 Products by Revenue')
    .setFontSize(14)
    .setFontWeight('bold');
  
  if (!topProducts || topProducts.length === 0) {
    sheet.getRange(startCell + '2').setValue('No product data available');
    return;
  }
  
  // Headers
  sheet.getRange(startCell.replace('J', 'K')).setValue('SKU');
  sheet.getRange(startCell.replace('J', 'L')).setValue('Revenue');
  sheet.getRange(startCell.replace('J', 'M')).setValue('Units');
  
  // Data rows
  for (let i = 0; i < Math.min(topProducts.length, 10); i++) {
    const product = topProducts[i];
    sheet.getRange(startCell.replace('J', 'K') + (i + 2)).setValue(product.sku);
    sheet.getRange(startCell.replace('J', 'L') + (i + 2)).setValue(formatCurrency(product.revenue));
    sheet.getRange(startCell.replace('J', 'M') + (i + 2)).setValue(product.units.toString());
  }
}

/**
 * Create analytics sheet
 */
function createAnalyticsSheet(ss, consolidated) {
  let sheet = ss.getSheetByName(CONFIG.sheets.analytics);
  
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.sheets.analytics);
  }
  
  sheet.clear();
  
  // Title
  sheet.getRange('A1').setValue('DETAILED ANALYTICS')
    .setFontSize(20)
    .setFontWeight('bold')
    .setFontColor(CONFIG.chartColors.secondary);
  
  // Create consolidated inventory report
  createConsolidatedReport(sheet, consolidated);
  
  // Create sales breakdown
  createSalesBreakdown(sheet, consolidated);
}

/**
 * Create consolidated inventory report
 */
function createConsolidatedReport(sheet, consolidated) {
  const startRow = 5;
  
  sheet.getRange(startRow, 1).setValue('CONSOLIDATED INVENTORY')
    .setFontSize(14)
    .setFontWeight('bold');
  
  // Headers
  const headers = ['SKU', 'ASIN', 'Store', 'Quantity', 'Inbound', 'Reserved', 'Fulfillable'];
  sheet.getRange(startRow + 1, 1, 1, headers.length).setValues([headers])
    .setFontWeight('bold')
    .setBackground('#232F3E')
    .setFontColor('white');
  
  // Data
  const data = consolidated.inventory.map(inv => [
    inv.sku,
    inv.asin,
    inv.store || '',
    inv.quantity,
    inv.inbound,
    inv.reserved,
    inv.fulfillable
  ]);
  
  if (data.length > 0) {
    sheet.getRange(startRow + 2, 1, data.length, headers.length).setValues(data);
  }
  
  sheet.getRange(startRow + 2, 4, data.length, 3).setNumberFormat('#,##0');
}

/**
 * Create sales breakdown
 */
function createSalesBreakdown(sheet, consolidated) {
  const startRow = consolidated.inventory.length + 15;
  
  sheet.getRange(startRow, 1).setValue('SALES BREAKDOWN')
    .setFontSize(14)
    .setFontWeight('bold');
  
  // Calculate sales by store
  const salesByStore = {};
  consolidated.orders.forEach(order => {
    const store = order.store || 'Unknown';
    salesByStore[store] = (salesByStore[store] || 0) + order.amount;
  });
  
  // Headers
  const headers = ['Store', 'Revenue', '% of Total'];
  sheet.getRange(startRow + 1, 1, 1, headers.length).setValues([headers])
    .setFontWeight('bold')
    .setBackground('#232F3E')
    .setFontColor('white');
  
  // Calculate total
  const total = Object.values(salesByStore).reduce((a, b) => a + b, 0);
  
  // Data
  const data = Object.entries(salesByStore).map(([store, revenue]) => [
    store,
    revenue,
    total > 0 ? (revenue / total * 100) : 0
  ]);
  
  if (data.length > 0) {
    sheet.getRange(startRow + 2, 1, data.length, headers.length).setValues(data);
    sheet.getRange(startRow + 2, 2, data.length, 1).setNumberFormat('$#,##0.00');
    sheet.getRange(startRow + 2, 3, data.length, 1).setNumberFormat('0.00%');
  }
}

// ============================================
// DIAGNOSTIC FUNCTIONS
// ============================================

/**
 * Run this function to diagnose column detection issues
 * Check View > Logs to see detected columns
 */
function diagnoseColumns() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  Logger.log('\\n' + '='.repeat(60));
  Logger.log('AMAZON DASHBOARD - COLUMN DIAGNOSTIC');
  Logger.log('='.repeat(60));
  
  const sheets = ['Orders', 'Financial', 'Inventory'];
  
  sheets.forEach(sheetName => {
    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      Logger.log('\\n' + sheetName + ': Sheet not found!');
      return;
    }
    
    const lastCol = sheet.getLastColumn();
    const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    
    Logger.log('\\n--- ' + sheetName + ' ---');
    Logger.log('Columns found in row 1:');
    headers.forEach((h, i) => {
      Logger.log('  Col ' + (i + 1) + ': "' + h + '"');
    });
  });
  
  Logger.log('\\n' + '='.repeat(60));
  Logger.log('Check the column names above and ensure they match Amazon report columns.');
  Logger.log('='.repeat(60) + '\\n');
}

/**
 * Test data processing and show sample output
 */
function testProcessing() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  Logger.log('\\n========== TESTING DATA PROCESSING ==========');
  
  try {
    const ordersData = getOrdersData(ss);
    Logger.log('Orders: ' + ordersData.data.length + ' rows, ' + ordersData.headers.length + ' columns');
    
    const processedOrders = processOrdersData(ordersData);
    if (processedOrders.length > 0) {
      Logger.log('Sample order: ' + JSON.stringify(processedOrders[0]));
    }
    
    const financialData = getFinancialData(ss);
    Logger.log('Financial: ' + financialData.data.length + ' rows');
    
    const inventoryData = getInventoryData(ss);
    Logger.log('Inventory: ' + inventoryData.data.length + ' rows');
    
    Logger.log('\\nProcessing test completed successfully!');
  } catch (error) {
    Logger.log('Error: ' + error.toString());
  }
  
  Logger.log('===============================================\\n');
}

}
