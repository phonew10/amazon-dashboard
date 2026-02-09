# 🚀 Amazon Business Dashboard - Setup Guide

## 📋 Table of Contents
1. [Overview](#overview)
2. [Required Amazon Reports](#required-amazon-reports)
3. [Recommended Additional Reports](#recommended-additional-reports)
4. [Google Sheets Setup](#google-sheets-setup)
5. [Apps Script Installation](#apps-script-installation)
6. [Column Mapping](#column-mapping)
7. [Features Guide](#features-guide)
8. [Troubleshooting](#troubleshooting)

---

## 📊 Overview

This comprehensive Amazon Business Dashboard consolidates data from multiple Amazon reports into a single, dynamic Google Sheet with:
- **Real-time KPI tracking** (Revenue, Profit, AOV, Margins)
- **Interactive filtering** (Date, SKU, Store, Country)
- **Visual charts** (Trends, Performance, Inventory)
- **Inventory alerts** (Low stock, Aged items)
- **Auto-refresh** capabilities

---

## 📦 Required Amazon Reports

### 1. Orders Report
- **Report Name:** `GET_FLAT_FILE_ALL_ORDERS_DATA_BY_LAST_UPDATE_GENERAL`
- **Required Columns:**
  | Column | Amazon Header |
  |--------|---------------|
  | Order ID | `order-id` |
  | Order Date | `purchase-date` |
  | Status | `order-status` |
  | SKU | `sku` |
  | ASIN | `asin1` |
  | Product Name | `product-name` |
  | Quantity | `quantity-ordered` |
  | Item Price | `item-price` |
  | Item Tax | `item-tax` |
  | Ship Date | `ship-date` |
  | Country | `ship-country` |
  | **Custom** | `store` (Your store name) |

### 2. Financial Report
- **Report Name:** `GET_V2_SETTLEMENT_REPORT_DATA_FLAT_FILE_V2`
- **Required Columns:**
  | Column | Amazon Header |
  |--------|---------------|
  | Order ID | `order-id` |
  | SKU | `sku` |
  | ASIN | `asin` |
  | Product Name | `product-name` |
  | Type | `type` |
  | Type Description | `type-description` |
  | Amount | `amount` |
  | Quantity | `quantity-purchased` |
  | Order Date | `order-date` |
  | Payment Method | `payment-method` |

### 3. Inventory Report
- **Report Name:** `GET_AFN_INVENTORY_DATA`
- **Required Columns:**
  | Column | Amazon Header |
  |--------|---------------|
  | SKU | `sku` |
  | ASIN | `asin` |
  | Product Name | `product-name` |
  | FNSKU | `fnsku` |
  | Quantity Available | `quantity-available` |
  | Quantity Reserved | `quantity-reserved` |
  | Quantity Inbound | `quantity-inbound` |
  | Fulfillment Channel | `fulfillment-channel` |
  | Condition | `condition` |
  | Last Updated | `last-updated-date` |

---

## 🎯 Recommended Additional Reports

### For Complete Analytics, Also Import:

| Report Name | Use Case | Metrics Added |
|-------------|----------|---------------|
| `GET_MY_MEDIA_REPORT_DATA` | Media/Book sales | Media-specific tracking |
| `GET_SALES_AND_TRAFFIC_REPORT` | Traffic & conversion | Sessions, Page Views, CVR |
| `GET_BRAND_ANALYTICS_REPORT` | Search terms | Keyword rankings, ASIN shares |
| `GET_V2_SAME_DAY_REPORT` | Same-day delivery | Delivery performance |
| `GET_V2_FIRST_DAY_REPORT` | First-day delivery | Delivery speed |
| Returns Report | Returns analysis | Return rate, reasons |
| Inventory Health Report | Inventory health | Stranded inventory, aged stock |

### For Advertising (Sponsored Products/Brands/Display):

| Campaign Type | Data Source | Key Metrics |
|--------------|-------------|-------------|
| Sponsored Products | Amazon Ads API | ACOS, ROAS, CTR, CPC |
| Sponsored Brands | Amazon Ads API | Impressions, Clicks, Sales |
| Sponsored Display | Amazon Ads API | Reach, Frequency, Conversions |
| Sponsored Video | Amazon Ads API | Video views, VTR |

---

## 📑 Google Sheets Setup

### Step 1: Create New Google Sheet

1. Go to [sheets.new](https://sheets.new) or open Google Sheets
2. Create a new blank spreadsheet
3. Rename to: `Amazon Business Dashboard`

### Step 2: Create Required Sheets

Create the following sheets in order:

```
Sheet Name: Orders
├── Column A: order-id
├── Column B: purchase-date
├── Column C: order-status
├── Column D: sku
├── Column E: asin1
├── Column F: product-name
├── Column G: quantity-ordered
├── Column H: item-price
├── Column I: item-tax
├── Column J: ship-date
├── Column K: ship-country
└── Column L: store (custom)

Sheet Name: Financial
├── Column A: order-id
├── Column B: sku
├── Column C: asin
├── Column D: product-name
├── Column E: type
├── Column F: type-description
├── Column G: amount
├── Column H: quantity-purchased
├── Column I: order-date
└── Column J: payment-method

Sheet Name: Inventory
├── Column A: sku
├── Column B: asin
├── Column C: product-name
├── Column D: fnsku
├── Column E: quantity-available
├── Column F: quantity-reserved
├── Column G: quantity-inbound
├── Column H: fulfillment-channel
├── Column I: condition
└── Column J: last-updated-date

Sheet Name: Dashboard (created automatically)
Sheet Name: Settings (created automatically)

---

## 🔄 Dynamic Column Detection

The dashboard **automatically detects columns** from the first row of your data! It doesn't require exact column names.

### How It Works

The script reads headers from **Row 1** and matches them to known Amazon column names:

| Logical Field | Amazon Column Variations |
|---------------|------------------------|
| **Order ID** | `order-id`, `order id`, `amazon-order-id`, `orderid` |
| **SKU** | `sku`, `seller sku`, `product sku`, `item sku` |
| **ASIN** | `asin`, `asin1` |
| **Purchase Date** | `purchase-date`, `order-date`, `date`, `order date` |
| **Amount** | `amount`, `total`, `order-total`, `price-amount`, `item-price`, `price` |
| **Quantity** | `quantity`, `quantity-ordered`, `item-quantity`, `qty` |
| **Status** | `order-status`, `status`, `fulfillment-channel` |
| **Fees** | `fees`, `amazon-fees`, `fee-amount`, `commission` |
| **Inventory** | `quantity`, `afn-fulfillable-quantity`, `available` |

### Flexible Formatting

The dashboard handles:
- ✅ Different column name formats
- ✅ Missing columns (uses defaults)
- ✅ Various date formats
- ✅ Currency symbols in numbers
- ✅ Your custom `Store` column

### Diagnostic Tool

Run this function to check what columns are detected:

```javascript
// In Apps Script editor, run:
diagnoseColumns();
```

Check **View > Logs** to see detected columns.

### Troubleshooting Columns

If columns aren't detected:

1. Run `diagnoseColumns()` and check the logs
2. Ensure Row 1 contains your headers (not blank)
3. Column names should be in Row 1
4. Data should start from Row 2

### Adding Custom Columns

Your custom columns (like `Store`) will be preserved:
- Add `Store` column anywhere in Row 1
- Dashboard will detect and use it automatically
- No code changes needed!
```

### Step 3: Import Amazon Data

**Option A: Direct Import (Seller Central)**
1. Log into Amazon Seller Central
2. Go to Reports → Fulfillment
3. Download each report as CSV
4. Open CSV and copy to respective sheets
5. Add `store` column manually

**Option B: Use Amazon Data Fetcher**
1. Install Amazon Data Fetcher addon
2. Configure with your Amazon credentials
3. Schedule automatic imports

**Option C: Use Keepa API**
1. Sign up for Keepa API
2. Use to import historical data

---

## ⚙️ Apps Script Installation

### Step 1: Open Apps Script

1. In your Google Sheet, go to **Extensions** → **Apps Script**
2. This opens the Apps Script editor in a new tab

### Step 2: Create Script Files

Create the following files in the Apps Script editor:

#### File 1: `Amazon_Dashboard.js`
Copy the content from `amazon-dashboard/Amazon_Dashboard.js`

#### File 2: `Metrics_Calculations.js`
Copy the content from `amazon-dashboard/Metrics_Calculations.js`

#### File 3: `Dashboard_UI.js`
Copy the content from `amazon-dashboard/Dashboard_UI.js`

### Step 3: Save and Run

1. Click **Save** (disk icon)
2. Name the project: `Amazon Dashboard`
3. Run `init()` function from the select function dropdown
4. Authorize the script when prompted
5. Grant necessary permissions

### Step 4: Install Triggers

Run the following function once:
```javascript
installTriggers();
```

This sets up:
- Auto-refresh every 30 minutes
- Menu creation on sheet open

---

## 🔗 Column Mapping

### Automatic Column Detection

The dashboard automatically detects columns by matching headers:

```javascript
const COLUMNS = {
  ORDERS: {
    ORDER_ID: 'order-id',
    ORDER_DATE: 'purchase-date',
    STATUS: 'order-status',
    SKU: 'sku',
    ASIN: 'asin1',
    PRODUCT_NAME: 'product-name',
    QUANTITY: 'quantity-ordered',
    ITEM_PRICE: 'item-price',
    ITEM_TAX: 'item-tax',
    SHIP_DATE: 'ship-date',
    COUNTRY: 'ship-country',
    STORE: 'store'
  },
  FINANCIAL: {
    ORDER_ID: 'order-id',
    SKU: 'sku',
    ASIN: 'asin',
    PRODUCT_NAME: 'product-name',
    TYPE: 'type',
    TYPE_DESCRIPTION: 'type-description',
    AMOUNT: 'amount',
    QUANTITY: 'quantity-purchased',
    ORDER_DATE: 'order-date',
    PAYMENT_METHOD: 'payment-method'
  },
  INVENTORY: {
    SKU: 'sku',
    ASIN: 'asin',
    PRODUCT_NAME: 'product-name',
    FNSKU: 'fnsku',
    QUANTITY: 'quantity-available',
    RESERVED: 'quantity-reserved',
    INBOUND: 'quantity-inbound',
    FULFILLMENT_CHANNEL: 'fulfillment-channel',
    CONDITION: 'condition',
    LAST_UPDATED: 'last-updated-date'
  }
};
```

### Custom Column Mapping

To map custom column names, edit the `Settings` sheet:

| Setting | Default Value | Your Custom Header |
|---------|--------------|-------------------|
| Orders SKU Column | `sku` | Your column name |
| Orders ASIN Column | `asin1` | Your column name |
| Financial Amount Column | `amount` | Your column name |
| Inventory Qty Column | `quantity-available` | Your column name |

---

## 🎮 Features Guide

### Dashboard Controls

1. **Date Range**
   - Click the date cells to select custom range
   - Or use the menu: Amazon Dashboard → Set Date Range

2. **Filters**
   - **Store**: Select specific store or "All"
   - **Country**: Filter by marketplace (US, CA, UK, etc.)
   - **SKU/ASIN Search**: Type to filter products

3. **Refresh**
   - Click "🔄 REFRESH" button
   - Or use menu: Amazon Dashboard → Refresh Dashboard

### Generated Reports

Access via the menu: **Amazon Dashboard**

| Report | Description | Output |
|--------|-------------|--------|
| Sales Report | Detailed sales by product | New sheet "Sales_Report_YYYY-MM-DD" |
| Inventory Report | Full inventory with status | New sheet "Inventory_Report" |
| Auto-Refresh | Updates every 30 minutes | Automatic |

### Understanding Metrics

#### Sales Metrics
| Metric | Formula | Interpretation |
|--------|---------|----------------|
| Revenue | SUM(Item Price × Qty) | Total sales |
| AOV | Revenue / Orders | Avg order value |
| Units Sold | SUM(Qty) | Total units |
| Orders | COUNT(DISTINCT Order IDs) | Total transactions |

#### Profit Metrics
| Metric | Formula | Interpretation |
|--------|---------|----------------|
| Gross Profit | Revenue - COGS | Profit before fees |
| Profit Margin | Gross Profit / Revenue × 100 | Profitability % |
| Refunds | SUM(Refund Amounts) | Returns cost |

#### Inventory Metrics
| Metric | Formula | Interpretation |
|--------|---------|----------------|
| Days Supply | Available / Avg Daily Sales | Stock longevity |
| Sell-Through | Sold / (Beginning + Received) | Sales velocity |
| Low Stock | Days Supply < 7 | Reorder needed |
| Aged Stock | Days Supply > 180 | Consider promotion |

---

## 🛠️ Troubleshooting

### Common Issues

#### 1. "Missing required sheets" Error
```
Problem: Dashboard can't find Orders, Financial, or Inventory sheets
Solution: 
- Ensure sheets are named exactly: "Orders", "Financial", "Inventory"
- Check for extra spaces in sheet names
- Re-create sheets if needed
```

#### 2. Metrics Showing 0 or Errors
```
Problem: KPIs show 0, #ERROR, or blank
Solutions:
- Check column headers match expected names
- Verify dates are in valid format (yyyy-mm-dd)
- Run refresh to recalculate
- Check Apps Script logs (View → Logs)
```

#### 3. Charts Not Updating
```
Problem: Charts show outdated data
Solutions:
- Click "Refresh" button
- Clear ChartData sheet manually
- Delete and recreate charts
- Check auto-refresh trigger is active
```

#### 4. Slow Performance
```
Problem: Dashboard takes long to load
Solutions:
- Reduce data range (use date filters)
- Limit visible rows in data sheets
- Disable auto-refresh (Settings sheet)
- Archive old data to separate sheets
```

#### 5. Permission Errors
```
Problem: "Authorization required" or permission errors
Solution:
- Re-run init() function
- Re-authorize when prompted
- Check Apps Script dashboard for errors
```

### Enable Debug Mode

To see detailed logs:

1. Open Apps Script editor
2. Go to **View** → **Logs**
3. Run any function
4. Check logs for errors

---

## 📈 Performance Optimization

### For Large Datasets (>10,000 rows)

1. **Use Data Validation Filters**
   ```
   Instead of: Load all data
   Use: Date range + SKU filter
   ```

2. **Archive Old Data**
   - Move data older than 12 months to archive sheets
   - Keep only active inventory

3. **Reduce Auto-Rfresh Frequency**
   - Change from 30 min to 1 hour or manual only
   - Edit Settings sheet

4. **Use Array Formulas**
   - Replace VLOOKUP with INDEX/MATCH
   - Use FILTER function for dynamic ranges

---

## 🔒 Security Notes

1. **Data Privacy**
   - Dashboard data stays in your Google Sheet
   - No external servers access your data

2. **Script Permissions**
   - Only requests permissions you approve
   - Review before authorizing

3. **Sharing**
   - Don't share dashboard link publicly
   - Use "View only" for sensitive data

---

## ☁️ Sync with clasp (Optional)

This project is configured for **clasp** (Google Apps Script CLI) for easy syncing between your local files and Google Apps Script.

### Quick Setup with clasp

```bash
# 1. Login to Google
cd amazon-dashboard
npx clasp login

# 2. Create a new Apps Script project
npx clasp create --title "Amazon Dashboard" --type sheets --rootDir .

# 3. Push local files to Apps Script
npx clasp push

# 4. Open in browser
npx clasp open
```

### Daily Workflow

```bash
# Pull latest from Apps Script (if edited online)
npx clasp pull

# Push local changes to Apps Script
npx clasp push

# Open in browser
npx clasp open
```

### Useful Commands

| Command | Description |
|---------|-------------|
| `npm run login` | Authenticate with Google |
| `npm run push` | Upload local files to Apps Script |
| `npm run pull` | Download from Apps Script |
| `npm run open` | Open script in browser |
| `npm run status` | Show pending changes |
| `npm run list` | List deployments |

### File Structure (clasp-ready)

```
amazon-dashboard/
├── appsscript.json      # Manifest (synced)
├── Amazon_Dashboard.js  # Main logic
├── Metrics_Calculations.js
├── Dashboard_UI.js
├── SETUP.md
├── package.json
└── .gitignore
```

---

**Made with ❤️ by OpenClaw AI Assistant**
