# 📋 Amazon Business Dashboard - Complete Reports & Metrics Guide

## 🎯 Overview

This document provides a comprehensive guide to all Amazon reports, metrics, and KPIs that should be tracked for a complete Amazon business intelligence system.

---

## 📊 SECTION 1: ESSENTIAL REPORTS

### 1. Orders Report
**File:** `GET_FLAT_FILE_ALL_ORDERS_DATA_BY_LAST_UPDATE_GENERAL`

**Purpose:** Core sales data - every order transaction

**Key Fields:**
| Field | Description | Metric Use |
|-------|-------------|------------|
| order-id | Unique order identifier | Order count |
| purchase-date | When order was placed | Time analysis |
| order-status | Shipped/Pending/Canceled | Fulfillment rate |
| sku | Your product SKU | Product aggregation |
| asin1 | Amazon product ID | Product tracking |
| product-name | Product title | Product name |
| quantity-ordered | Items ordered | Units sold |
| item-price | Price per item | Revenue |
| item-tax | Tax collected | Tax analysis |
| ship-date | When shipped | Shipping time |
| ship-country | Destination country | Geographic analysis |

**Derived Metrics:**
- Daily/Monthly Revenue
- Order Volume Trends
- Geographic Distribution
- Product Performance

---

### 2. Financial Report
**File:** `GET_V2_SETTLEMENT_REPORT_DATA_FLAT_FILE_V2`

**Purpose:** Complete financial breakdown including fees and adjustments

**Key Fields:**
| Field | Description | Metric Use |
|-------|-------------|------------|
| order-id | Link to orders | Transaction matching |
| sku | Product SKU | Product costs |
| type | Transaction type | Category analysis |
| type-description | Detailed type | Fee breakdown |
| amount | Transaction amount | Financial totals |
| quantity-purchased | Items in transaction | Volume |
| order-date | Order timestamp | Timing |

**Transaction Types to Track:**
```
SALES:
├── Product Sales          → Revenue
├── Shipping Revenue       → Revenue
└── Gift Wrap Revenue      → Revenue

FEES:
├── FBA Fees               → Cost of sales
├── Commission             → Cost of sales
├── Selling Commission     → Cost of sales
├── FBA Pick and Pack      → Cost of sales
├── FBA Storage Fees       → Operating cost
├── ADS                    → Advertising cost
├── Marketplace Fee        → Cost of sales

ADJUSTMENTS:
├── Refund                 → Negative revenue
├── Return                 → Negative revenue
├── Claim                  → Negative revenue
├── Reimbursement          → Cost recovery
└── Adjustment             → Miscellaneous
```

**Derived Metrics:**
- Net Revenue
- Gross Profit
- Fee Breakdown
- Refund Rate
- Cost of Sales

---

### 3. Inventory Report
**File:** `GET_AFN_INVENTORY_DATA`

**Purpose:** Real-time inventory levels and health

**Key Fields:**
| Field | Description | Metric Use |
|-------|-------------|------------|
| sku | Product SKU | Inventory tracking |
| asin | Product ID | Amazon matching |
| fnsku | Amazon's SKU | Fulfillment tracking |
| product-name | Product title | Display name |
| quantity-available | Ready to ship | Current stock |
| quantity-reserved | Pending orders | Committed stock |
| quantity-inbound | In transit | Future stock |
| fulfillment-channel | FBA/MFN | Fulfillment type |
| condition | New/Used | Product state |
| last-updated | Last refresh | Data freshness |

**Derived Metrics:**
- Days of Supply
- Inventory Turnover
- Stock-out Risk
- Inbound Coverage
- Aged Inventory Ratio

---

## 🚀 SECTION 2: ADVANCED REPORTS (RECOMMENDED)

### 4. Sales & Traffic Report
**File:** `GET_SALES_AND_TRAFFIC_REPORT`

**Purpose:** Session data, conversion rates, page views

**Key Fields:**
| Field | Description | Metric Use |
|-------|-------------|------------|
| parent-asin | Product parent | Category grouping |
| child-asin | Specific variant | SKU-level |
| product-name | Display name | Identification |
| traffic-by-date | Sessions | Traffic volume |
| sales-by-date | Units sold | Conversion |
| session-percentage | % of total | Share of traffic |
| conversion-rate | % sessions → orders | Listing quality |

**Derived Metrics:**
- Session Count
- Page View Rate
- Conversion Rate (CVR)
- Traffic Share by ASIN
- Best Sellers Rank correlation

---

### 5. Returns Report
**File:** `GET_RETURNS_REPORT_DATA`

**Purpose:** Track returns by reason and product

**Key Fields:**
| Field | Description | Metric Use |
|-------|-------------|------------|
| order-id | Original order | Order matching |
| sku | Product SKU | Product analysis |
| asin | Product ID | ASIN analysis |
| product-name | Product title | Display |
| return-date | When returned | Timing |
| return-reason | Customer reason | Improvement areas |
| resolution | Refund/Replacement | Resolution type |
| returned-quantity | Items returned | Volume |

**Return Reasons to Track:**
- Defective
- Wrong Item
- Not as Described
- Changed Mind
- Better Price Elsewhere
- Received Late
- Missing Parts
- Other

**Derived Metrics:**
- Return Rate (Target: <10%)
- Return Reason Distribution
- Product Return Leaders
- Resolution Mix

---

### 6. Buy Box Report
**File:** `GET_BUY_BOX_PERCENTAGE_DATA`

**Purpose:** Track Buy Box win rate by product

**Key Fields:**
| Field | Description | Metric Use |
|-------|-------------|------------|
| sku | Product SKU | Product tracking |
| asin | Product ID | ASIN matching |
| buy-box-percentage | % of time in BB | Competitive position |
| price | Current price | Pricing analysis |

**Derived Metrics:**
- Buy Box Win Rate (Target: >80%)
- Price vs Buy Box correlation
- Competitor analysis

---

### 7. Advertising Reports

#### A. Sponsored Products
**Source:** Amazon Advertising API / Console

**Key Metrics:**
| Metric | Description | Target |
|--------|-------------|--------|
| Impressions | Ad views | Higher = awareness |
| Clicks | Ad clicks | Higher = interest |
| CTR | Clicks/Impressions | >0.3% |
| CPC | Cost per click | Industry avg |
| Spend | Total ad spend | Budget tracking |
| Sales | Attributed sales | Revenue |
| ACOS | Ad spend / Sales | <25% ideal |
| ROAS | Sales / Ad spend | >3x ideal |
| Conversions | Orders from ads | Efficiency |

#### B. Sponsored Brands
**Source:** Amazon Advertising API

**Key Metrics:**
| Metric | Description |
|--------|------------|
| Impressions | Brand exposure |
| Clicks | Traffic to store/landing |
| New-to-Brand | First-time customers |
| Detail Page Views | Landing page traffic |
| ACOS | Ad efficiency |
| ROAS | Return on spend |

#### C. Sponsored Display
**Source:** Amazon Advertising API

**Key Metrics:**
| Metric | Description |
|--------|------------|
| Reach | Unique viewers |
| Frequency | Avg views per person |
| VTR | View-through rate |
| Engagement | Ad interactions |
| ACOS | Cost efficiency |

---

### 8. Brand Analytics (Brand Registry Only)

**Source:** Amazon Brand Store → Brand Analytics

**Key Reports:**

#### A. Search Terms Report
| Field | Description | Use |
|-------|-------------|-----|
| Search Term | What customers search | Keyword discovery |
| Search Frequency Rank | Popularity | Trend analysis |
| Click Share | % clicks on your ASINs | Share of voice |
| Conversion Share | % conversions on your ASINs | Competitive edge |

#### B. ASIN Search Query Report
| Field | Description | Use |
|-------|-------------|-----|
| ASIN | Product searched | Query mapping |
| Search Term | Keywords used | Keyword-ASIN correlation |
| Rank | Position in results | Ranking tracking |

#### C. Item Comparison Report
| Field | Description | Use |
|-------|-------------|-----|
| Compared ASINs | Products compared | Competitor analysis |
| Comparison Rate | How often compared | Competitive position |

---

## 📈 SECTION 3: CUSTOM METRICS DASHBOARD

### Complete Metrics Framework

#### SALES METRICS
```
├── Gross Revenue
│   └── SUM(Item Price × Quantity)
├── Net Revenue
│   └── Gross - Refunds - Returns
├── Average Order Value (AOV)
│   └── Revenue / Orders
├── Units Per Order
│   └── Units / Orders
├── Order Count
│   └── COUNT(DISTINCT Order IDs)
├── Average Selling Price
│   └── Revenue / Units Sold
└── Revenue by Channel
    └── Marketplace breakdown
```

#### PROFIT METRICS
```
├── Gross Profit
│   └── Revenue - COGS
├── Gross Margin
│   └── Gross Profit / Revenue × 100
├── Net Profit
│   └── Gross Profit - All Fees
├── Net Margin
│   └── Net Profit / Revenue × 100
├── Cost Per Unit
│   └── Total Costs / Units Sold
├── Break-Even Point
│   └── Fixed Costs / Contribution Margin
└── Fee Percentage
    └── Total Fees / Revenue × 100
```

#### ADVERTISING METRICS
```
├── ACOS (Advertising Cost of Sales)
│   └── Ad Spend / Attributed Sales × 100
├── ROAS (Return on Ad Spend)
│   └── Attributed Sales / Ad Spend
├── TACOS (Total ACOS)
│   └── Ad Spend / Total Sales × 100
├── CTR (Click-Through Rate)
│   └── Clicks / Impressions × 100
├── CPC (Cost Per Click)
│   └── Ad Spend / Clicks
├── Conversion Rate (from Ads)
│   └── Orders / Clicks × 100
├── New-to-Brand %
│   └── New Customers / Total × 100
└── Advertising % of Revenue
    └── Ad Spend / Revenue × 100
```

#### INVENTORY METRICS
```
├── Days of Supply
│   └── Available / Avg Daily Sales
├── Inventory Turnover
│   └── COGS / Avg Inventory Value
├── Sell-Through Rate
│   └── Units Sold / Units Received × 100
├── In-Stock Rate
│   └── SKUs In Stock / Total SKUs × 100
├── Out-of-Stock Rate
│   └── Days OOS / Total Days × 100
├── Aged Inventory %
│   └── Units 90+ Days Old / Total × 100
├── Inventory Carrying Cost
│   └── Storage + Capital Cost + Risk
├── Stock-Out Loss
│   └── Estimated Lost Sales from OOS
└── Reorder Point
    └── Lead Time Demand + Safety Stock
```

#### CUSTOMER METRICS
```
├── Review Metrics
│   ├── Average Rating
│   ├── Review Count
│   ├── Review Velocity (new reviews/week)
│   └── Review Rating Distribution
├── Return Metrics
│   ├── Return Rate
│   ├── Return by Reason
│   ├── Return Cost
│   └── Return by Product
├── Feedback Metrics
│   ├── Feedback Score
│   ├── Feedback Count
│   └── Order Defect Rate (ODR)
└── Customer Metrics
    ├── Repeat Purchase Rate
    ├── Customer Lifetime Value
    └── New vs Returning Customers
```

#### OPERATIONAL METRICS
```
├── Fulfillment Metrics
│   ├── Ship Time (Order to Ship)
│   ├── Delivery Time (Order to Delivery)
│   ├── FBA Fee Per Unit
│   └── Storage Cost Per Unit
├── Buy Box Metrics
│   ├── Buy Box Win Rate
│   ├── Price Competitiveness
│   └── Competitor Analysis
└── Account Health
    ├── Order Defect Rate (<1%)
    ├── Cancellation Rate (<2.5%)
    ├── Late Delivery Rate (<4%)
    └── Policy Violation Count
```

#### GROWTH METRICS
```
├── Revenue Growth
│   ├── MoM Growth %
│   ├── YoY Growth %
│   └── CAGR (3-Year)
├── Unit Growth
│   ├── MoM Unit Growth %
│   └── YoY Unit Growth %
├── Category Growth
│   ├── Category Revenue Growth
│   ├── Category Rank Change
│   └── Market Share Estimate
├── Product Growth
│   ├── New Product Revenue
│   ├── Product Line Expansion
    └── Portfolio Diversification
└── Keyword Ranking
    ├── Top Keyword Rank
    ├── Keyword Visibility
    └── Search Term Share of Voice
```

---

## 🎯 SECTION 4: KEY PERFORMANCE INDICATORS (KPIS)

### Primary KPIs (Daily Tracking)

| KPI | Formula | Target | Frequency |
|-----|---------|--------|-----------|
| Revenue | SUM(Sales) | +10% MoM | Daily |
| Orders | COUNT(Orders) | +5% MoM | Daily |
| AOV | Revenue/Orders | Stable | Daily |
| Gross Margin | (Rev-COGS)/Rev | >40% | Daily |
| ACOS | Ad Spend/Sales | <25% | Daily |
| ODR | Defects/Orders | <1% | Daily |
| Inventory Turns | COGS/Avg Inv | >6/year | Weekly |

### Secondary KPIs (Weekly Review)

| KPI | Formula | Target |
|-----|---------|--------|
| Return Rate | Returns/Sold | <10% |
| Sell-Through | Sold/Received | >8%/mo |
| Days Supply | Available/Daily Sales | 30-60 |
| Review Rate | Reviews/Orders | >5% |
| New-to-Brand % | New/Total | >50% |
| Buy Box % | BB Time/Total | >80% |

### Strategic KPIs (Monthly Review)

| KPI | Formula | Target |
|-----|---------|--------|
| Net Margin | Net Profit/Rev | >15% |
| Revenue Growth | (Curr-Prev)/Prev | >10%/mo |
| YoY Growth | (Curr-Year-LY)/LY | >50%/yr |
| CAC | Acq Cost/New Cust | <CLV/3 |
| Inventory Health | Good Stock % | >95% |
| Product Mix | Top 20%/80% Rev | Optimized |

---

## 🔗 SECTION 5: REPORT INTEGRATION MATRIX

### How Reports Connect

```
┌─────────────────────────────────────────────────────────────┐
│                    AMAZON DATA SOURCES                      │
├──────────────┬──────────────┬──────────────┬───────────────┤
│   ORDERS     │  FINANCIAL   │  INVENTORY   │   ADVERTISING │
└──────┬───────┴──────┬───────┴──────┬───────┴──────┬────────┘
       │              │              │              │
       ▼              ▼              ▼              ▼
┌─────────────────────────────────────────────────────────────┐
│                  UNIFIED DASHBOARD                          │
├─────────────────┬─────────────────┬─────────────────────────┤
│   SALES VIEW    │   PROFIT VIEW   │     INVENTORY VIEW     │
│                 │                 │                         │
│ • Daily Revenue │ • Gross Margin  │ • Days Supply           │
│ • Orders        │ • Net Margin    │ • Turnover             │
│ • AOV           │ • ACOS          │ • Aged Stock           │
│ • Units         │ • Fee Analysis  │ • Reorder Alerts       │
└─────────────────┴─────────────────┴─────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                 ACTIONABLE INSIGHTS                         │
├─────────────────────────────────────────────────────────────┤
│ • Low stock alerts      • Unprofitable products            │
│ • Pricing optimization  • Advertising spend efficiency     │
│ • Return analysis       • Growth opportunities             │
│ • Cash flow forecasting • Competitor positioning           │
└─────────────────────────────────────────────────────────────┘
```

---

## 📅 SECTION 6: REPORTING SCHEDULE

### Daily Reports
- [ ] Revenue dashboard review
- [ ] Advertising performance check
- [ ] Inventory alerts review
- [ ] Order anomaly detection

### Weekly Reports
- [ ] Sales trend analysis
- [ ] Advertising ACOS/ROAS review
- [ ] Inventory health check
- [ ] Return reason analysis
- [ ] Competitor pricing scan

### Monthly Reports
- [ ] Complete P&L review
- [ ] YoY growth analysis
- [ ] Product portfolio analysis
- [ ] Advertising campaign optimization
- [ ] Forecast revision

### Quarterly Reports
- [ ] Strategic review
- [ ] Category performance
- [ ] Margin decomposition
- [ ] New product assessment
- [ ] Annual goal progress

---

## 🛠️ SECTION 7: DATA SOURCES & TOOLS

### Amazon Native
| Source | Access | Data Type |
|--------|--------|-----------|
| Seller Central | Dashboard | Real-time |
| Reports → Fulfillment | Downloads | Historical |
| Reports → Business Reports | Analytics | Traffic/Sales |
| Advertising Console | API/Console | Ads data |
| Brand Analytics | Brand Registry | Search/Research |

### Third-Party Tools
| Tool | Purpose | Key Features |
|------|---------|--------------|
| Helium 10 | Research & Tracking | Keyword tracking, ASIN research |
| Jungle Scout | Product Research | Opportunity finder |
| Keepa | Price Tracking | Historical data, price alerts |
| Data Miner | Data Extraction | Report automation |
| Zapier | Automation | App integrations |

### Custom Solutions
| Solution | Use Case |
|----------|----------|
| Google Apps Script | Custom dashboards |
| Google Data Studio | Visual analytics |
| BigQuery | Large dataset analysis |
| Python/Tableau | Advanced analytics |

---

## 📊 Quick Reference Card

### Essential Formulas
```javascript
// Revenue
SUM(Item Price × Quantity)

// Gross Profit
SUM(Amount where type='Product Sales') - SUM(Cost of Goods)

// AOV
SUM(Item Price × Qty) / COUNT(DISTINCT Order ID)

// Days of Supply
SUM(quantity-available) / (SUM(Units Sold Last 30d) / 30)

// ACOS
SUM(Ad Spend) / SUM(Attributed Sales) × 100

// ROAS
SUM(Attributed Sales) / SUM(Ad Spend)

// Inventory Turnover
SUM(COGS) / AVG(Inventory Value)

// Sell-Through Rate
SUM(Units Sold) / (Beginning Inventory + Received) × 100
```

---

## ✅ Checklist: Complete Dashboard Setup

- [ ] Orders report imported with all required columns
- [ ] Financial report imported with fee breakdown
- [ ] Inventory report with quantity tracking
- [ ] Custom columns (Store, Image) added
- [ ] Apps Script installed and configured
- [ ] Dashboard sheet created with KPIs
- [ ] Charts configured (Sales trend, Product performance)
- [ ] Filters working (Date, SKU, Store, Country)
- [ ] Auto-refresh triggers installed
- [ ] Inventory alerts configured (<7 days supply)
- [ ] Setup instructions documented

---

*Document Version: 1.0.0*
*Last Updated: 2026-02-08*
*Author: OpenClaw AI Assistant*
