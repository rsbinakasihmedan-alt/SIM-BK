# 🏥 RS. BINA KASIH — Fleet Management System v2.0

> Sistem Enterprise Fleet Management untuk rumah sakit, dibangun dengan **Next.js 15**, **TypeScript**, **Prisma**, **PostgreSQL**, dan **Tailwind CSS v4**.

---

## 🚀 Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | Next.js 15 (App Router) + React 19  |
| Styling    | Tailwind CSS v4 + Radix UI          |
| Backend    | Next.js API Routes (Edge-ready)     |
| Database   | PostgreSQL + Prisma ORM             |
| Auth       | JWT (jose) + HTTP-only cookies      |
| Charts     | Recharts                            |
| Maps       | Leaflet.js (dynamic import)         |
| Realtime   | Socket.io (prepared)                |
| Deployment | Docker + Nginx + PM2                |

---

## ✨ Fitur Utama

- 📊 **Dashboard Realtime** — KPI cards, live map, tren BBM, notifikasi
- 🚗 **Manajemen Kendaraan** — CRUD armada dengan filter & status live
- 🗺️ **Trip Tracking** — Input trip, tracking rute, complete trip
- ⛽ **Konsumsi BBM** — Input BBM, deteksi anomali otomatis, analisis km/L
- 🔧 **Perawatan** — Jadwal servis, reminder, riwayat maintenance
- 👤 **Pengemudi** — Data driver, rating, statistik perjalanan
- 🔔 **Notifikasi** — Alert BBM, geofence, dokumen expired, emergency
- 📈 **Laporan** — Generate PDF/Excel, AI insights, top driver
- ⚙️ **Pengaturan** — Profil RS, akun, notifikasi, keamanan
- 🔐 **Multi-Role Auth** — Super Admin, Kepala Ops, Driver, Direksi

---

## 🛠️ Setup Development

### 1. Prerequisites
```bash
node >= 18
npm >= 9
PostgreSQL >= 14
```

### 2. Clone & Install
```bash
cd sim-bk-fleet
npm install
```

### 3. Environment
```bash
cp .env.production .env
# Edit .env sesuaikan DATABASE_URL & secrets
```

### 4. Database
```bash
npx prisma generate        # Generate Prisma Client
npx prisma migrate dev     # Run migrations
npx tsx prisma/seed.ts     # Seed demo data
```

### 5. Run
```bash
npm run dev
```

Buka **http://localhost:3000**

---

## 🐳 Deploy dengan Docker

```bash
# Development
docker-compose up -d postgres redis
npm run dev

# Production (full stack)
docker-compose --profile production up -d --build

# Check logs
docker-compose logs -f app
```

---

## 🖥️ Deploy ke VPS

### Requirements
- Ubuntu 22.04 / Debian 12
- Node.js 20
- PostgreSQL 16
- Nginx
- PM2

### Steps
```bash
# 1. Clone repository ke VPS
git clone <repo> /var/www/simbk-fleet
cd /var/www/simbk-fleet

# 2. Setup environment
cp .env.production .env
nano .env   # Edit dengan kredensial production

# 3. Run deploy script
chmod +x deploy.sh
./deploy.sh

# 4. Setup Nginx
sudo cp nginx/nginx.conf /etc/nginx/sites-available/simbk
sudo ln -s /etc/nginx/sites-available/simbk /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

---

## 👤 Demo Credentials

| Role              | Email                          | Password     |
|-------------------|--------------------------------|--------------|
| Super Admin       | admin@binakasih.co.id          | password123  |
| Kepala Operasional| kaops@binakasih.co.id          | password123  |
| Driver            | budi@binakasih.co.id           | password123  |

---

## 📁 Project Structure

```
sim-bk-fleet/
├── app/
│   ├── (dashboard)/          # Protected dashboard routes
│   │   ├── dashboard/        # Main dashboard
│   │   ├── kendaraan/        # Vehicle management
│   │   ├── trip/             # Trip tracking
│   │   ├── bbm/              # Fuel management
│   │   ├── perawatan/        # Maintenance
│   │   ├── pengemudi/        # Driver management
│   │   ├── notifikasi/       # Notifications
│   │   ├── laporan/          # Reports & analytics
│   │   └── pengaturan/       # Settings
│   ├── api/                  # API routes
│   │   ├── auth/             # Login, logout, me
│   │   ├── vehicles/         # CRUD vehicles
│   │   ├── trips/            # Trip management
│   │   ├── fuel/             # Fuel logs
│   │   ├── maintenance/      # Maintenance logs
│   │   ├── drivers/          # Driver management
│   │   ├── notifications/    # Notifications
│   │   ├── gps/              # GPS tracking
│   │   └── dashboard/        # Dashboard stats
│   ├── login/                # Login page
│   └── layout.tsx
├── components/
│   ├── dashboard/            # Dashboard-specific
│   ├── layout/               # Sidebar, Topbar
│   └── ui/                   # Reusable UI components
├── lib/
│   ├── auth.ts               # JWT auth logic
│   ├── prisma.ts             # Prisma client
│   └── utils.ts              # Utility functions
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Demo data seeder
├── types/index.ts            # TypeScript types
├── middleware.ts             # Auth middleware
├── Dockerfile                # Docker config
├── docker-compose.yml        # Docker Compose
└── deploy.sh                 # Deployment script
```

---

## 🔌 API Endpoints

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| POST   | /api/auth/login                 | Login                    |
| POST   | /api/auth/logout                | Logout                   |
| GET    | /api/auth/me                    | Current user             |
| GET    | /api/dashboard                  | Dashboard stats          |
| GET    | /api/vehicles                   | List vehicles            |
| POST   | /api/vehicles                   | Add vehicle              |
| PATCH  | /api/vehicles/:id               | Update vehicle           |
| GET    | /api/trips                      | List trips               |
| POST   | /api/trips                      | Start trip               |
| POST   | /api/trips/:id/complete         | Complete trip            |
| GET    | /api/fuel                       | Fuel logs                |
| POST   | /api/fuel                       | Add fuel log             |
| GET    | /api/maintenance                | Maintenance logs         |
| POST   | /api/maintenance                | Schedule maintenance     |
| GET    | /api/drivers                    | List drivers             |
| POST   | /api/drivers                    | Add driver               |
| GET    | /api/notifications              | Notifications            |
| POST   | /api/notifications/mark-read    | Mark all as read         |
| POST   | /api/gps                        | Update GPS position      |

---

*Built with ❤️ for RS. Bina Kasih — Melayani dengan Kasih*
