# Amazon Business Dashboard

A comprehensive Amazon seller dashboard for Google Sheets with clasp sync support.

## Quick Start

```bash
cd amazon-dashboard

# Install dependencies
npm install

# Login to Google (one-time)
npx clasp login

# Create Apps Script project
npx clasp create --title "Amazon Dashboard" --type sheets --rootDir .

# Push to Apps Script
npx clasp push

# Open in browser
npx clasp open
```

## Daily Workflow

```bash
# Pull latest (if edited online)
npm run pull   # or: npx clasp pull

# Make edits locally...

# Push changes
npm run push   # or: npx clasp push
```

## Files

| File | Purpose |
|------|---------|
| `appsscript.json` | Manifest (required for clasp) |
| `Amazon_Dashboard.js` | Main dashboard logic |
| `Metrics_Calculations.js` | All metric definitions |
| `Dashboard_UI.js` | Charts & visualizations |
| `SETUP.md` | Full setup guide |

## NPM Scripts

```bash
npm run login   # Authenticate with Google
npm run push    # Upload to Apps Script
npm run pull    # Download from Apps Script
npm run open    # Open in browser
npm run status  # Show pending changes
npm run list    # List deployments
npm run deploy  # Create new deployment
```

## Requirements

- Node.js 18+
- Google Account (for Apps Script)
- Google Sheet with Amazon report data

## See Also

- [SETUP.md](./SETUP.md) - Complete installation guide
- [Amazon Seller Central](https://sellercentral.amazon.com) - Download reports
- [clasp docs](https://github.com/google/clasp)
