#!/bin/bash
# LUXURIA Commerce — Quick Setup Script
set -e

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║        LUXURIA COMMERCE SETUP            ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# Check node
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Install from https://nodejs.org (v20+)"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "❌ Node.js v18+ required. Current: $(node -v)"
  exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Install deps
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Copy env
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "✅ Created .env.local from .env.example"
  echo ""
  echo "⚠️  IMPORTANT: Edit .env.local with your credentials:"
  echo "   - NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME"
  echo "   (Supabase keys are pre-filled)"
  echo ""
else
  echo "✅ .env.local already exists"
fi

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║         NEXT STEPS                       ║"
echo "╠══════════════════════════════════════════╣"
echo "║                                          ║"
echo "║  1. Enable Phone Auth in Supabase:       ║"
echo "║     Dashboard → Auth → Providers → Phone ║"
echo "║                                          ║"
echo "║  2. Setup Cloudinary:                    ║"
echo "║     Create upload preset: luxuria_products║"
echo "║     Mode: Unsigned                       ║"
echo "║                                          ║"
echo "║  3. Make yourself admin (Supabase SQL):  ║"
echo "║     UPDATE public.profiles               ║"
echo "║     SET is_admin = true                  ║"
echo "║     WHERE phone = '+91XXXXXXXXXX';       ║"
echo "║                                          ║"
echo "║  4. Start dev server:                    ║"
echo "║     npm run dev                          ║"
echo "║                                          ║"
echo "╚══════════════════════════════════════════╝"
echo ""
echo "🚀 Starting dev server..."
npm run dev
