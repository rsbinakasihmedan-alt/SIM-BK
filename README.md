# SIM-BK Fleet Management System

Sistem Informasi Manajemen Armada Kendaraan RS. Bina Kasih — Medan.

Built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, dan **PostgreSQL**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router), React 19, Tailwind CSS |
| Backend | Next.js API Routes (Edge + Node) |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (jose) + httpOnly Cookie |
| Map | Leaflet.js (OpenStreetMap) |
| UI Components | Custom (Radix-free) |

---

## Cara Setup Lokal (Dev)

### 1. Clone repo

```bash
git clone https://github.com/rsbinakasihmedan-alt/SIM-BK.git
cd SIM-BK
```

### 2. Install dependencies

```bash
npm install
```

### 3. Buat file `.env`

Buat file `.env` di root folder (jangan commit file ini):

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/simbk_fleet"
JWT_SECRET="ganti-dengan-string-random-minimal-32-karakter"
NODE_ENV="development"
```

> Minta `DATABASE_URL` dan `JWT_SECRET` yang aktif ke tech lead / admin.

### 4. Setup database

```bash
# Push schema ke database
npx prisma db push

# Generate Prisma client
npx prisma generate

# Seed data awal (akun, kendaraan, driver demo)
npx prisma db seed
```

### 5. Jalankan dev server

```bash
npm run dev
```

Buka `http://localhost:3000`

---

## Akun Login (Development)

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `admin@binakasih.co.id` | `password123` |
| Kepala Operasional | `kaops@binakasih.co.id` | `password123` |
| Driver | `budi@binakasih.co.id` | `password123` |
| Driver | `ahmad@binakasih.co.id` | `password123` |

> **Ganti semua password ini sebelum deploy ke production!**

---

## Struktur Folder

```
sim-bk-fleet/
├── app/
│   ├── (dashboard)/          # Semua halaman setelah login
│   │   ├── dashboard/        # Halaman utama (berbeda untuk admin vs driver)
│   │   ├── trip/             # Trip & Tracking + live map
│   │   ├── kendaraan/        # Manajemen kendaraan
│   │   ├── pengemudi/        # Manajemen driver
│   │   ├── bbm/              # Konsumsi BBM
│   │   ├── perawatan/        # Jadwal perawatan
│   │   ├── laporan/          # Evaluasi & laporan
│   │   ├── notifikasi/       # Notifikasi per-user
│   │   └── pengaturan/       # Settings
│   ├── api/                  # REST API endpoints
│   │   ├── auth/             # Login, logout, me
│   │   ├── vehicles/         # CRUD kendaraan
│   │   ├── drivers/          # CRUD driver
│   │   ├── trips/            # CRUD trip
│   │   ├── fuel/             # CRUD BBM
│   │   ├── maintenance/      # CRUD perawatan
│   │   ├── gps/              # GPS tracking + live + simulate
│   │   └── notifications/    # Notifikasi
│   └── login/                # Halaman login
├── components/
│   ├── dashboard/            # Komponen khusus dashboard (map, chart, KPI)
│   ├── gps/                  # GPS tracker (kirim lokasi dari HP driver)
│   ├── layout/               # Sidebar, Topbar
│   └── ui/                   # Komponen UI reusable (Button, Modal, Card, dll)
├── lib/
│   ├── auth.ts               # JWT sign/verify (Edge-compatible)
│   ├── auth-node.ts          # bcrypt hash/verify (Node.js only)
│   ├── driver-context.ts     # Helper resolve driverId dari session
│   ├── prisma.ts             # Prisma client singleton
│   └── utils.ts              # Format currency, date, number, dll
├── middleware.ts             # RBAC route guard
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Data awal untuk development
└── types/
    └── index.ts              # TypeScript global types
```

---

## Role & Akses

| Role | Akses |
|------|-------|
| `SUPER_ADMIN` | Semua fitur |
| `KEPALA_OPERASIONAL` | Semua fitur kecuali pengaturan sistem |
| `ADMIN_KENDARAAN` | Kendaraan, BBM, Perawatan, Trip |
| `DRIVER` | Dashboard personal, Trip sendiri, Notifikasi sendiri |
| `DIREKSI` | Read-only semua fitur |

---

## Git Workflow untuk Tim

### Branch naming convention

```
main          → production-ready, protected
develop       → integrasi semua fitur
feature/xxx   → fitur baru (dari develop)
fix/xxx       → bugfix (dari develop)
hotfix/xxx    → bugfix urgent (dari main)
```

### Alur kerja

```bash
# 1. Selalu mulai dari develop
git checkout develop
git pull origin develop

# 2. Buat branch baru untuk fitur/fix
git checkout -b feature/nama-fitur

# 3. Kerjakan, commit dengan pesan yang jelas
git add .
git commit -m "feat: tambah fitur export laporan PDF"

# 4. Push branch
git push origin feature/nama-fitur

# 5. Buat Pull Request ke develop di GitHub
# 6. Minta review dari 1 anggota tim lain
# 7. Merge setelah approved
```

### Format commit message

```
feat: tambah fitur baru
fix: perbaiki bug login driver
refactor: simplifikasi komponen sidebar  
style: perbaiki padding dashboard
docs: update README
chore: update dependencies
```

---

## Environment Variables

File `.env` **tidak boleh di-commit**. Minta ke tech lead:

| Variable | Keterangan |
|----------|-----------|
| `DATABASE_URL` | Connection string PostgreSQL |
| `JWT_SECRET` | Secret key JWT minimal 32 karakter |
| `NODE_ENV` | `development` atau `production` |

---

## Deploy

Lihat `Dockerfile` dan `docker-compose.yml` untuk deployment dengan Docker.

```bash
# Build image
docker compose build

# Jalankan
docker compose up -d
```

Atau bisa deploy ke **Vercel** (frontend) + **Supabase/Neon** (database).

---

## Kontak Tim

| Peran | Nama | Kontak |
|-------|------|--------|
| Tech Lead | - | - |
| Backend | - | - |
| Frontend | - | - |

---

*RS. Bina Kasih Fleet Management System v2.0 — 2026*
