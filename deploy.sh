#!/bin/bash
# ─────────────────────────────────────────────────────
# RS. BINA KASIH Fleet Management — Deploy Script
# Usage: chmod +x deploy.sh && ./deploy.sh
# ─────────────────────────────────────────────────────

set -e

echo "🚀 RS. BINA KASIH Fleet Management — Deployment"
echo "================================================="

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log_ok()   { echo -e "${GREEN}✅ $1${NC}"; }
log_info() { echo -e "${YELLOW}ℹ️  $1${NC}"; }
log_err()  { echo -e "${RED}❌ $1${NC}"; exit 1; }

# 1. Check .env
if [ ! -f .env ]; then
  log_info "File .env tidak ditemukan. Menyalin dari .env.production..."
  cp .env.production .env
  log_err "Harap edit .env dengan kredensial production sebelum deploy!"
fi

# 2. Install dependencies
log_info "Menginstall dependencies..."
npm ci --legacy-peer-deps
log_ok "Dependencies terinstall"

# 3. Generate Prisma client
log_info "Generate Prisma client..."
npx prisma generate
log_ok "Prisma client generated"

# 4. Run migrations
log_info "Menjalankan database migrations..."
npx prisma migrate deploy
log_ok "Migrations selesai"

# 5. Seed database (only if empty)
SEED_CHECK=$(npx prisma db execute --stdin <<< "SELECT COUNT(*) FROM users;" 2>/dev/null || echo "0")
if [[ "$SEED_CHECK" == *"0"* ]]; then
  log_info "Database kosong. Menjalankan seed data..."
  npx tsx prisma/seed.ts
  log_ok "Seed selesai"
else
  log_info "Database sudah berisi data, skip seed"
fi

# 6. Build Next.js
log_info "Building Next.js application..."
npm run build
log_ok "Build selesai"

# 7. Restart via PM2 (jika tersedia)
if command -v pm2 &> /dev/null; then
  log_info "Restarting dengan PM2..."
  pm2 delete simbk-fleet 2>/dev/null || true
  pm2 start npm --name "simbk-fleet" -- start
  pm2 save
  log_ok "PM2 restart selesai"
else
  log_info "PM2 tidak ditemukan. Start manual: npm start"
fi

echo ""
echo "================================================="
log_ok "Deployment selesai!"
echo ""
echo "📱 Akses aplikasi:"
echo "   http://localhost:3000"
echo ""
echo "👤 Demo Login:"
echo "   admin@binakasih.co.id / password123 (Super Admin)"
echo "   kaops@binakasih.co.id / password123 (Kepala Ops)"
echo "   budi@binakasih.co.id  / password123 (Driver)"
echo ""
