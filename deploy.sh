#!/bin/bash
# Amazon Dashboard - Deploy to Apps Script

set -e

echo "📦 Amazon Dashboard Deployment"
echo "=============================="

# Check if logged in
if ! npx clasp login --status 2>/dev/null; then
  echo "🔐 Please login first:"
  echo "   npx clasp login"
  exit 1
fi

# Check for script ID
if [ ! -s .clasp.json ]; then
  echo "📝 Creating new Apps Script project..."
  npx clasp create --title "Amazon Dashboard" --type sheets --rootDir .
  echo ""
fi

# Update scriptId in .clasp.json if empty
SCRIPT_ID=$(grep -o '"scriptId": *"[^"]*"' .clasp.json | cut -d'"' -f4)
if [ -z "$SCRIPT_ID" ]; then
  echo "⚠️  No scriptId found. Please:"
  echo "   1. Go to https://script.google.com"
  echo "   2. Open your Amazon Dashboard project"
  echo "   3. Copy the script ID from the URL"
  echo "   4. Edit .clasp.json and add the scriptId"
  echo ""
  echo "📋 To push after adding scriptId:"
  echo "   npx clasp push"
  exit 1
fi

echo "🚀 Pushing to Apps Script..."
npx clasp push

echo ""
echo "✅ Deployed successfully!"
echo ""
echo "📋 Next steps:"
echo "   1. npx clasp open  (opens in browser)"
echo "   2. Click Deploy → New deployment"
echo "   3. Select 'Add-on' type"
echo "   4. Click Deploy"
echo ""
