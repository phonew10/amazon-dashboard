/**
 * AMAZON DASHBOARD - Advanced UI & Charts
 * ========================================
 * Professional dashboard layout with advanced features
 * 
 * Version: 1.0.0
 * Last Updated: 2026-02-08
 */

// ============================================
// DASHBOARD THEME CONFIGURATION
// ============================================

const THEME = {
  colors: {
    primary: '#2196F3',      // Blue
    secondary: '#FF9800',    // Orange
    success: '#4CAF50',      // Green
    danger: '#F44336',       // Red
    warning: '#FFC107',      // Amber
    info: '#00BCD4',         // Cyan
    dark: '#333333',         // Dark gray
    light: '#F5F5F5',        // Light gray
    white: '#FFFFFF'
  },
  
  kpiCards: {
    height: 80,
    spacing: 10,
    borderRadius: 8
  },
  
  charts: {
    defaultSize: { width: 400, height: 250 },
    colors: ['#2196F3', '#4CAF50', '#FF9800', '#F44336', '#9C27B0', '#00BCD4']
  },
  
  fonts: {
    title: { size: 24, weight: 'bold' },
    subtitle: { size: 14, weight: 'normal' },
    kpiLabel: { size: 11, weight: 'normal' },
    kpiValue: { size: 20, weight: 'bold' }
  }
};

// ============================================
// ADVANCED DASHBOARD BUILDER
// ============================================

class DashboardUI {
  constructor(ss = null) {
    this.ss = ss || SpreadsheetApp.getActiveSpreadsheet();
    this.dashboardSheet = null;
  }
  
  /**
   * Create complete professional dashboard
   */
  createProfessionalDashboard() {
    this.dashboardSheet = this.ss.getSheetByName('Dashboard');
    
    if (!this.dashboardSheet) {
      this.dashboardSheet = this.ss.insertSheet('Dashboard');
    }
    
    this.dashboardSheet.clear();
    
    // Build sections in order
    this.addHeader();
    this.addControlPanel();
    this.addKPIGrid();
    this.addChartsSection();
    this.addDataTables();
    this.addInventoryAlerts();
    this.addFooter();
    
    this.formatDashboard();
    
    return this.dashboardSheet;
  }
  
  /**
   * Add header section
   */
  addHeader() {
    const sheet = this.dashboardSheet;
    
    // Main title
    sheet.getRange('A1:L1').merge();
    sheet.getRange('A1')
      .setValue('📊 AMAZON SELLER DASHBOARD')
      .setFontSize(THEME.fonts.title.size)
      .setFontWeight(THEME.fonts.title.weight)
      .setFontFamily('Arial')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');
    
    // Subtitle with refresh time
    sheet.getRange('A2:L2').merge();
    sheet.getRange('A2')
      .setFormula('="Last Updated: " & TEXT(NOW(), "yyyy-mm-dd hh:mm")')
      .setFontSize(THEME.fonts.subtitle.size)
      .setFontColor(THEME.colors.dark)
      .setHorizontalAlignment('center');
  }
  
  /**
   * Add control panel with filters
   */
  addControlPanel() {
    const sheet = this.dashboardSheet;
    const row = 4;
    
    // Section title
    sheet.getRange(`A${row}`).setValue('🔧 CONTROLS');
    sheet.getRange(`A${row}`).setFontSize(14).setFontWeight('bold');
    
    // Date Range
    sheet.getRange(`A${row + 1}`).setValue('📅 Date Range:');
    sheet.getRange(`B${row + 1}`)
      .setValue('=TODAY()-30')
      .setBackground(THEME.colors.light)
      .setNumberFormat('yyyy-mm-dd');
    
    sheet.getRange(`C${row + 1}`).setValue('to');
    sheet.getRange(`D${row + 1}`)
      .setValue('=TODAY()')
      .setBackground(THEME.colors.light)
      .setNumberFormat('yyyy-mm-dd');
    
    // Store Filter
    sheet.getRange(`E${row + 1}`).setValue('🏪 Store:');
    sheet.getRange(`F${row + 1}`)
      .setValue('All')
      .setDataValidation(
        SpreadsheetApp.newDataValidation()
          .setAllowInvalid(true)
          .setFormula('=INDIRECT("Stores!A:A")')
          .build()
      );
    
    // Country Filter
    sheet.getRange(`G${row + 1}`).setValue('🌍 Country:');
    const countries = ['All', 'US', 'CA', 'UK', 'DE', 'FR', 'IT', 'ES', 'JP', 'AU'];
    sheet.getRange(`H${row + 1}`)
      .setValue('All')
      .setDataValidation(
        SpreadsheetApp.newDataValidation()
          .setAllowInvalid(true)
          .setCriteria(
            SpreadsheetApp.DataValidationCriteria.VALUE_IN_LIST,
            countries
          )
          .build()
      );
    
    // SKU/ASIN Search
    sheet.getRange(`I${row + 1}`).setValue('🔍 SKU/ASIN:');
    sheet.getRange(`J${row + 1}`)
      .setValue('')
      .setBackground(THEME.colors.white);
    
    // Refresh Button
    sheet.getRange(`L${row + 1}`)
      .setValue('🔄 REFRESH')
      .setBackground(THEME.colors.success)
      .setFontColor(THEME.colors.white)
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle')
      .setBorder(true, true, true, true, null, null, THEME.colors.success);
    
    // Create named ranges
    this.ss.setNamedRange('StartDate', sheet.getRange(`B${row + 1}`));
    this.ss.setNamedRange('EndDate', sheet.getRange(`D${row + 1}`));
    this.ss.setNamedRange('StoreFilter', sheet.getRange(`F${row + 1}`));
    this.ss.setNamedRange('CountryFilter', sheet.getRange(`H${row + 1}`));
    this.ss.setNamedRange('SkuSearch', sheet.getRange(`J${row + 1}`));
  }
  
  /**
   * Add KPI Grid with 8 metrics
   */
  addKPIGrid() {
    const sheet = this.dashboardSheet;
    const startRow = 7;
    const cols = 8;
    
    // Section title
    sheet.getRange(`A${startRow}`).setValue('📈 KEY METRICS');
    sheet.getRange(`A${startRow}`).setFontSize(14).setFontWeight('bold');
    
    // KPI Configuration
    const kpis = [
      { name: '💰 Revenue', formula: '=getTotalRevenue(StartDate, EndDate)', format: '$#,##0.00', color: THEME.colors.primary },
      { name: '📦 Units Sold', formula: '=getUnitsSold(StartDate, EndDate)', format: '#,##0', color: THEME.colors.secondary },
      { name: '💵 AOV', formula: '=getAOV(StartDate, EndDate)', format: '$#,##0.00', color: THEME.colors.success },
      { name: '💳 Gross Profit', formula: '=getGrossProfit(StartDate, EndDate)', format: '$#,##0.00', color: THEME.colors.info },
      { name: '📊 Profit Margin', formula: '=getProfitMargin(StartDate, EndDate)', format: '0.0%', color: THEME.colors.primary },
      { name: '🏷️ Refunds', formula: '=getRefunds(StartDate, EndDate)', format: '$#,##0.00', color: THEME.colors.danger },
      { name: '📦 Inventory Value', formula: '=getInventoryValue()', format: '$#,##0.00', color: THEME.colors.warning },
      { name: '⚠️ Low Stock Items', formula: '=countLowStockItems()', format: '#,##0', color: THEME.colors.danger }
    ];
    
    // Create KPI cards
    kpis.forEach((kpi, index) => {
      const col = index + 1;
      const cell = `${String.fromCharCode(64 + col)}${startRow + 1}`;
      const valueCell = `${String.fromCharCode(64 + col)}${startRow + 2}`;
      const trendCell = `${String.fromCharCode(64 + col)}${startRow + 3}`;
      
      // Card background
      sheet.getRange(cell).setBackground(kpi.color);
      sheet.getRange(`${String.fromCharCode(64 + col)}${startRow + 1}:${String.fromCharCode(64 + col)}${startRow + 3}`)
        .merge()
        .setBorder(true, true, true, true, null, null, kpi.color);
      
      // Label
      sheet.getRange(cell)
        .setValue(kpi.name)
        .setFontSize(THEME.fonts.kpiLabel.size)
        .setFontColor(THEME.colors.white)
        .setHorizontalAlignment('center');
      
      // Value
      sheet.getRange(valueCell)
        .setFormula(kpi.formula)
        .setFontSize(THEME.fonts.kpiValue.size)
        .setFontWeight(THEME.fonts.kpiValue.weight)
        .setFontColor(THEME.colors.dark)
        .setHorizontalAlignment('center')
        .setNumberFormat(kpi.format);
      
      // Trend indicator
      sheet.getRange(trendCell)
        .setFontSize(9)
        .setHorizontalAlignment('center');
    });
    
    // Secondary KPIs (below main grid)
    this.addSecondaryKPIs(startRow + 5);
  }
  
  /**
   * Add secondary KPIs
   */
  addSecondaryKPIs(startRow) {
    const sheet = this.dashboardSheet;
    
    const secondaryKPIs = [
      { name: 'Orders', formula: '=getOrderCount(StartDate, EndDate)', format: '#,##0' },
      { name: 'Returns Rate', formula: '=getReturnRate(StartDate, EndDate)', format: '0.0%' },
      { name: 'Ad Spend', formula: '=getAdSpend(StartDate, EndDate)', format: '$#,##0.00' },
      { name: 'ACoS', formula: '=getACOS(StartDate, EndDate)', format: '0.0%' },
      { name: 'ROAS', formula: '=getROAS(StartDate, EndDate)', format: '0.00x' },
      { name: 'Sell-Through', formula: '=getSellThroughRate()', format: '0.0%' },
      { name: 'Days Supply', formula: '=getAvgDaysOfSupply()', format: '#,##0' },
      { name: 'Reviews', formula: '=getNewReviews(StartDate, EndDate)', format: '#,##0' }
    ];
    
    sheet.getRange(`A${startRow}`).setValue('📊 SECONDARY METRICS');
    sheet.getRange(`A${startRow}`).setFontSize(14).setFontWeight('bold');
    
    secondaryKPIs.forEach((kpi, index) => {
      const col = index + 1;
      const labelCell = `${String.fromCharCode(64 + col)}${startRow + 1}`;
      const valueCell = `${String.fromCharCode(64 + col)}${startRow + 2}`;
      
      sheet.getRange(labelCell)
        .setValue(kpi.name)
        .setFontSize(10)
        .setHorizontalAlignment('center')
        .setBackground(THEME.colors.light);
      
      sheet.getRange(valueCell)
        .setFormula(kpi.formula)
        .setFontSize(12)
        .setFontWeight('bold')
        .setHorizontalAlignment('center')
        .setNumberFormat(kpi.format);
    });
  }
  
  /**
   * Add charts section
   */
  addChartsSection() {
    const sheet = this.dashboardSheet;
    const startRow = 25;
    
    // Section title
    sheet.getRange(`A${startRow}`).setValue('📊 PERFORMANCE CHARTS');
    sheet.getRange(`A${startRow}`).setFontSize(14).setFontWeight('bold');
    
    // Chart 1: Sales Trend (Line Chart)
    this.createSalesTrendChart(startRow + 1, 1, 6);
    
    // Chart 2: Revenue by Store (Pie Chart)
    this.createRevenueByStoreChart(startRow + 1, 8, 4);
    
    // Chart 3: Product Performance (Bar Chart)
    this.createProductPerformanceChart(startRow + 1, 13, 4);
    
    // Chart 4: Profit Analysis (Combo Chart)
    this.createProfitAnalysisChart(startRow + 18, 1, 6);
    
    // Chart 5: Inventory Status (Stacked Bar)
    this.createInventoryStatusChart(startRow + 18, 8, 4);
    
    // Chart 6: Ad Performance (Horizontal Bar)
    this.createAdPerformanceChart(startRow + 18, 13, 4);
  }
  
  /**
   * Create sales trend line chart
   */
  createSalesTrendChart(row, col, width) {
    const sheet = this.dashboardSheet;
    
    // Create hidden data sheet for chart
    let dataSheet = this.ss.getSheetByName('ChartData');
    if (!dataSheet) {
      dataSheet = this.ss.insertSheet('ChartData');
      dataSheet.hideSheet();
    }
    
    // Set up data for chart
    dataSheet.getRange('A1:C31').clear();
    dataSheet.getRange('A1:C1').setValues([['Date', 'Revenue', 'Units']]);
    dataSheet.getRange('A2:A31').setFormula('=ROW()-1');
    dataSheet.getRange('B2:B31').setFormula('=IF(ROW()=2,getTotalRevenue(Today()-30,Today()-29),IF(B1="",,getTotalRevenue(Today()-(32-ROW()),Today()-(31-ROW()))))');
    dataSheet.getRange('C2:C31').setFormula('=IF(ROW()=2,getUnitsSold(Today()-30,Today()-29),IF(C1="",,getUnitsSold(Today()-(32-ROW()),Today()-(31-ROW()))))');
    
    const chart = sheet.newChart()
      .setChartType(SpreadsheetApp.ChartType.LINE)
      .addRange(dataSheet.getRange('A1:C31'))
      .setPosition(row, col, 0, 0)
      .setOption('title', '📈 Sales Trend (30 Days)')
      .setOption('subtitle', 'Revenue & Units Over Time')
      .setOption('legend', { position: 'bottom' })
      .setOption('colors', [THEME.colors.primary, THEME.colors.secondary])
      .setOption('lineWidth', 2)
      .setOption('pointSize', 4)
      .setOption('chartArea', { left: 50, top: 50, width: '80%', height: '70%' })
      .setOption('hAxis', { format: 'M/d', gridlines: { count: 10 } })
      .setOption('vAxes', {
        0: { title: 'Revenue ($)', format: '$#,##0' },
        1: { title: 'Units', format: '#,##0' }
      })
      .setOption('series', {
        0: { targetAxisIndex: 0 },
        1: { targetAxisIndex: 1 }
      })
      .build();
    
    sheet.insertChart(chart);
  }
  
  /**
   * Create revenue by store pie chart
   */
  createRevenueByStoreChart(row, col, width) {
    const sheet = this.ss.getSheetByName('ChartData');
    
    const chart = sheet.newChart()
      .setChartType(SpreadsheetApp.ChartType.PIE)
      .addRange(sheet.getRange('D1:E10'))
      .setPosition(row, col, 0, 0)
      .setOption('title', '🏪 Revenue by Store')
      .setOption('legend', { position: 'right' })
      .setOption('colors', THEME.charts.colors)
      .setOption('pieSliceText', 'percentage')
      .setOption('pieSliceTextStyle', { fontSize: 10 })
      .setOption('chartArea', { left: 20, top: 20, width: '70%', height: '80%' })
      .build();
    
    sheet.insertChart(chart);
  }
  
  /**
   * Create product performance bar chart
   */
  createProductPerformanceChart(row, col, width) {
    const sheet = this.ss.getSheetByName('ChartData');
    
    const chart = sheet.newChart()
      .setChartType(SpreadsheetApp.ChartType.COLUMN)
      .addRange(sheet.getRange('G1:H10'))
      .setPosition(row, col, 0, 0)
      .setOption('title', '🏷️ Top 10 Products by Revenue')
      .setOption('legend', { position: 'none' })
      .setOption('colors', [THEME.colors.primary])
      .setOption('bars', 'horizontal')
      .setOption('chartArea', { left: 150, top: 30, width: '70%', height: '80%' })
      .setOption('hAxis', { format: '$#,##0' })
      .build();
    
    sheet.insertChart(chart);
  }
  
  /**
   * Create profit analysis combo chart
   */
  createProfitAnalysisChart(row, col, width) {
    const sheet = this.ss.getSheetByName('ChartData');
    
    const chart = sheet.newChart()
      .setChartType(SpreadsheetApp.ChartType.COMBO)
      .addRange(sheet.getRange('J1:L31'))
      .setPosition(row, col, 0, 0)
      .setOption('title', '💰 Profit Analysis')
      .setOption('legend', { position: 'bottom' })
      .setOption('colors', [THEME.colors.success, THEME.colors.danger, THEME.colors.warning])
      .setOption('series', {
        0: { type: 'line', targetAxisIndex: 0 },
        1: { type: 'bars', targetAxisIndex: 0 },
        2: { type: 'line', targetAxisIndex: 1 }
      })
      .setOption('vAxes', {
        0: { title: 'Amount ($)', format: '$#,##0' },
        1: { title: 'Margin (%)', format: '#,##0%' }
      })
      .build();
    
    sheet.insertChart(chart);
  }
  
  /**
   * Create inventory status stacked bar
   */
  createInventoryStatusChart(row, col, width) {
    const sheet = this.ss.getSheetByName('ChartData');
    
    const chart = sheet.newChart()
      .setChartType(SpreadsheetApp.ChartType.BAR)
      .addRange(sheet.getRange('N1:P15'))
      .setPosition(row, col, 0, 0)
      .setOption('title', '📦 Inventory Status by SKU')
      .setOption('legend', { position: 'bottom' })
      .setOption('colors', [THEME.colors.success, THEME.colors.warning, THEME.colors.danger])
      .setOption('isStacked', true)
      .setOption('bars', 'horizontal')
      .setOption('chartArea', { left: 80, top: 30, width: '75%', height: '80%' })
      .build();
    
    sheet.insertChart(chart);
  }
  
  /**
   * Create ad performance chart
   */
  createAdPerformanceChart(row, col, width) {
    const sheet = this.ss.getSheetByName('ChartData');
    
    const chart = sheet.newChart()
      .setChartType(SpreadsheetApp.ChartType.BAR)
      .addRange(sheet.getRange('R1:T10'))
      .setPosition(row, col, 0, 0)
      .setOption('title', '📢 Ad Campaign Performance')
      .setOption('legend', { position: 'bottom' })
      .setOption('colors', [THEME.colors.primary, THEME.colors.success, THEME.colors.warning])
      .setOption('bars', 'vertical')
      .setOption('chartArea', { left: 50, top: 30, width: '80%', height: '80%' })
      .build();
    
    sheet.insertChart(chart);
  }
  
  /**
   * Add data tables section
   */
  addDataTables() {
    const sheet = this.dashboardSheet;
    const startRow = 55;
    
    // Section title
    sheet.getRange(`A${startRow}`).setValue('📋 DETAILED DATA');
    sheet.getRange(`A${startRow}`).setFontSize(14).setFontWeight('bold');
    
    // Product Performance Table
    this.addProductTable(startRow + 1);
    
    // Orders Table
    this.addOrdersTable(startRow + 28);
  }
  
  /**
   * Add product performance table
   */
  addProductTable(startRow) {
    const sheet = this.dashboardSheet;
    
    const headers = ['Product', 'SKU', 'ASIN', 'Units', 'Revenue', 'Cost', 'Profit', 'Margin', 'Orders', 'AOV', 'Status'];
    
    sheet.getRange(startRow, 1, 1, headers.length)
      .setValues([headers])
      .setBackground(THEME.colors.primary)
      .setFontColor(THEME.colors.white)
      .setFontWeight('bold')
      .setHorizontalAlignment('center');
    
    // Data range
    sheet.getRange(startRow + 1, 1, 50, headers.length)
      .setFormulaR1C1('=getProductPerformanceTable(StartDate, EndDate, StoreFilter, CountryFilter, SkuSearch)')
      .setNumberFormat('@');
    
    // Conditional formatting for margin
    sheet.getRange(startRow + 1, 8, 50, 1)
      .setNumberFormat('0.0%');
    
    // Status column conditional formatting
    const statusRange = sheet.getRange(startRow + 1, 11, 50, 1);
    const ruleGreen = SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('✅')
      .setBackground(THEME.colors.success)
      .setRanges([statusRange])
      .build();
    const ruleYellow = SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('🟡')
      .setBackground(THEME.colors.warning)
      .setRanges([statusRange])
      .build();
    const ruleRed = SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('🔴')
      .setBackground(THEME.colors.danger)
      .setRanges([statusRange])
      .build();
    
    sheet.setConditionalFormatRules([ruleGreen, ruleYellow, ruleRed]);
    
    // Set column widths
    sheet.setColumnWidth(1, 200); // Product
    sheet.setColumnWidth(2, 100); // SKU
    sheet.setColumnWidth(3, 100); // ASIN
    sheet.setColumnWidth(4, 60);  // Units
    sheet.setColumnWidth(5, 90);  // Revenue
    sheet.setColumnWidth(6, 80);  // Cost
    sheet.setColumnWidth(7, 80);  // Profit
    sheet.setColumnWidth(8, 70);  // Margin
    sheet.setColumnWidth(9, 60);  // Orders
    sheet.setColumnWidth(10, 70); // AOV
    sheet.setColumnWidth(11, 80); // Status
  }
  
  /**
   * Add orders table
   */
  addOrdersTable(startRow) {
    const sheet = this.dashboardSheet;
    
    const headers = ['Order ID', 'Date', 'SKU', 'ASIN', 'Qty', 'Revenue', 'Store', 'Country', 'Status'];
    
    sheet.getRange(startRow, 1, 1, headers.length)
      .setValues([headers])
      .setBackground(THEME.colors.secondary)
      .setFontColor(THEME.colors.white)
      .setFontWeight('bold')
      .setHorizontalAlignment('center');
    
    // Data range
    sheet.getRange(startRow + 1, 1, 30, headers.length)
      .setFormulaR1C1('=getOrdersTable(StartDate, EndDate, StoreFilter, CountryFilter, SkuSearch)')
      .setNumberFormat('@');
    
    // Status column conditional formatting
    const statusRange = sheet.getRange(startRow + 1, 9, 30, 1);
    const ruleShipped = SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('Shipped')
      .setBackground(THEME.colors.success)
      .setFontColor(THEME.colors.white)
      .setRanges([statusRange])
      .build();
    const rulePending = SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('Pending')
      .setBackground(THEME.colors.warning)
      .setRanges([statusRange])
      .build();
    
    sheet.setConditionalFormatRules([ruleShipped, rulePending]);
  }
  
  /**
   * Add inventory alerts section
   */
  addInventoryAlerts() {
    const sheet = this.dashboardSheet;
    const startRow = 90;
    
    // Section title
    sheet.getRange(`A${startRow}`).setValue('⚠️ INVENTORY ALERTS');
    sheet.getRange(`A${startRow}`).setFontSize(14).setFontWeight('bold');
    
    // Alert headers
    const alertHeaders = ['SKU', 'ASIN', 'Available', 'Days Supply', 'Status', 'Action Required'];
    sheet.getRange(startRow + 1, 1, 1, alertHeaders.length)
      .setValues([alertHeaders])
      .setBackground(THEME.colors.danger)
      .setFontColor(THEME.colors.white)
      .setFontWeight('bold');
    
    // Alert data
    sheet.getRange(startRow + 2, 1, 20, alertHeaders.length)
      .setFormulaR1C1('=getInventoryAlerts()')
      .setNumberFormat('@');
  }
  
  /**
   * Add footer
   */
  addFooter() {
    const sheet = this.dashboardSheet;
    const lastRow = sheet.getLastRow() + 2;
    
    sheet.getRange(`A${lastRow}:L${lastRow}`).merge();
    sheet.getRange(`A${lastRow}`)
      .setFormula('="Generated by Amazon Dashboard | Data refreshes automatically every ' & RefreshInterval & ' minutes"')
      .setFontSize(9)
      .setFontColor(THEME.colors.dark)
      .setHorizontalAlignment('center');
  }
  
  /**
   * Format entire dashboard
   */
  formatDashboard() {
    const sheet = this.dashboardSheet;
    
    // Freeze header rows
    sheet.setFrozenRows(4);
  }
}

// ============================================
// ADDITIONAL CUSTOM FUNCTIONS
// ============================================

/**
 * Get inventory value
 */
function getInventoryValue() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const inventorySheet = ss.getSheetByName('Inventory');
  
  if (!inventorySheet) return 0;
  
  const data = inventorySheet.getDataRange().getValues();
  const qtyCol = getColumnIndex(data, 'quantity-available');
  const costCol = getColumnIndex(data, 'unit-cost');
  
  let totalValue = 0;
  
  for (let i = 1; i < data.length; i++) {
    const qty = parseFloat(data[i][qtyCol - 1] || 0);
    const cost = parseFloat(data[i][costCol - 1] || 0);
    totalValue += qty * cost;
  }
  
  return totalValue;
}

/**
 * Count low stock items
 */
function countLowStockItems() {
  const result = getInventoryAlerts();
  return result.filter(row => row[4].includes('🔴')).length;
}

/**
 * Get return rate
 */
function getReturnRate(startDate, endDate) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const financialSheet = ss.getSheetByName('Financial');
  
  if (!financialSheet) return 0;
  
  const data = financialSheet.getDataRange().getValues();
  const typeCol = getColumnIndex(data, 'type');
  const amountCol = getColumnIndex(data, 'amount');
  
  let returns = 0;
  let totalSales = 0;
  
  for (let i = 1; i < data.length; i++) {
    const type = data[i][typeCol - 1] || '';
    const amount = parseFloat(data[i][amountCol - 1] || 0);
    
    if (type.toLowerCase().includes('return') || type.toLowerCase().includes('refund')) {
      returns += Math.abs(amount);
    } else if (type.toLowerCase().includes('sale') || type.toLowerCase().includes('product')) {
      totalSales += Math.abs(amount);
    }
  }
  
  return totalSales > 0 ? returns / totalSales : 0;
}

/**
 * Get ad spend
 */
function getAdSpend(startDate, endDate) {
  return 0;
}

/**
 * Get ACoS
 */
function getACOS(startDate, endDate) {
  const spend = getAdSpend(startDate, endDate);
  const sales = getTotalRevenue(startDate, endDate);
  return sales > 0 ? spend / sales : 0;
}

/**
 * Get ROAS
 */
function getROAS(startDate, endDate) {
  const acos = getACOS(startDate, endDate);
  return acos > 0 ? 1 / acos : 0;
}

/**
 * Get sell-through rate
 */
function getSellThroughRate() {
  const unitsSold = getUnitsSold(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    new Date()
  );
  
  const avgInventory = getInventoryValue();
  
  return avgInventory > 0 ? (unitsSold / 30) / (avgInventory / 30) : 0;
}

/**
 * Get average days of supply
 */
function getAvgDaysOfSupply() {
  const result = getInventoryStatus();
  
  if (result.length === 0) return 0;
  
  let totalSupply = 0;
  result.forEach(row => {
    totalSupply += parseFloat(row[6] || 0);
  });
  
  return Math.round(totalSupply / result.length);
}

/**
 * Get new reviews
 */
function getNewReviews(startDate, endDate) {
  return 0;
}

/**
 * Get inventory alerts
 */
function getInventoryAlerts() {
  const inventory = getInventoryStatus();
  const alerts = [];
  
  inventory.forEach(item => {
    const daysSupply = parseFloat(item[6] || 0);
    
    if (daysSupply < 7) {
      alerts.push([...item.slice(0, 5), '🔴 CRITICAL - Reorder Now!']);
    } else if (daysSupply < 14) {
      alerts.push([...item.slice(0, 5), '🟡 Low Stock - Reorder Soon']);
    } else if (daysSupply > 180) {
      alerts.push([...item.slice(0, 5), '⚠️ Aged Inventory - Take Action']);
    }
  });
  
  return alerts;
}

/**
 * Get product performance table
 */
function getProductPerformanceTable(startDate, endDate, store, country, skuSearch) {
  const metrics = getProductMetrics(startDate, endDate);
  
  return metrics.map(p => {
    const margin = p[7] || 0;
    let status = '✅';
    if (margin < 0.1) status = '🔴';
    else if (margin < 0.2) status = '🟡';
    
    return [
      p[0] || '',
      p[1] || '',
      p[2] || '',
      p[3] || 0,
      p[4] || 0,
      p[5] || 0,
      p[6] || 0,
      margin,
      p[8] || 0,
      p[9] || 0,
      status
    ];
  });
}

/**
 * Get orders table
 */
function getOrdersTable(startDate, endDate, store, country, skuSearch) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ordersSheet = ss.getSheetByName('Orders');
  
  if (!ordersSheet) return [];
  
  const data = ordersSheet.getDataRange().getValues();
  const orderCol = getColumnIndex(data, 'order-id');
  const dateCol = getColumnIndex(data, 'purchase-date');
  const skuCol = getColumnIndex(data, 'sku');
  const asinCol = getColumnIndex(data, 'asin1');
  const qtyCol = getColumnIndex(data, 'quantity-ordered');
  const priceCol = getColumnIndex(data, 'item-price');
  const storeCol = getColumnIndex(data, 'store');
  const countryCol = getColumnIndex(data, 'ship-country');
  const statusCol = getColumnIndex(data, 'order-status');
  
  const orders = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  for (let i = 1; i < data.length && orders.length < 30; i++) {
    const rowDate = new Date(data[i][dateCol - 1]);
    
    if (rowDate >= start && rowDate <= end) {
      if (store !== 'All' && data[i][storeCol - 1] !== store) continue;
      if (country !== 'All' && data[i][countryCol - 1] !== country) continue;
      
      orders.push([
        data[i][orderCol - 1] || '',
        rowDate,
        data[i][skuCol - 1] || '',
        data[i][asinCol - 1] || '',
        data[i][qtyCol - 1] || 0,
        (data[i][priceCol - 1] || 0) * (data[i][qtyCol - 1] || 0),
        data[i][storeCol - 1] || '',
        data[i][countryCol - 1] || '',
        data[i][statusCol - 1] || ''
      ]);
    }
  }
  
  return orders;
}

// ============================================
// CREATE DASHBOARD FUNCTION
// ============================================

function createAdvancedDashboard() {
  const ui = new DashboardUI();
  ui.createProfessionalDashboard();
  
  installDashboardTriggers();
  
  SpreadsheetApp.getUi().alert('✅ Professional Dashboard created successfully!');
}

function installDashboardTriggers() {
  ScriptApp.newTrigger('autoRefreshDashboard')
    .timeBased()
    .everyMinutes(30)
    .create();
}

function autoRefreshDashboard() {
  const ui = new DashboardUI();
  const sheet = ui.dashboardSheet;
  
  if (sheet) {
    sheet.getRange('L5')
      .setValue('🔄 REFRESHING...')
      .setBackground('#FF9800');
    
    SpreadsheetApp.flush();
    
    sheet.getRange('L5')
      .setValue('🔄 REFRESH')
      .setBackground('#4CAF50');
  }
}
