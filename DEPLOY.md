# Panduan Deploy ke Hostinger

## Prerequisites

- Akun Hostinger (sudah ada) ✅
- Repo GitHub sudah ada (`rsbinakasihmedan-alt/SIM-BK`) ✅
- Database PostgreSQL di Neon.tech (gratis)

---

## Step 1 — Buat Database di Neon.tech

1. Buka https://neon.tech → Sign up (gratis)
2. Klik **New Project**
   - Name: `simbk-fleet`
   - Region: **AWS / Singapore** (ap-southeast-1)
3. Copy **Connection string**:
   ```
   postgresql://user:pass@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
4. Simpan — ini akan jadi `DATABASE_URL` di production

---

## Step 2 — Migrate Schema ke Neon

Jalankan di terminal lokal (ganti DATABASE_URL dengan Neon):

```bash
# Set DATABASE_URL sementara ke Neon
$env:DATABASE_URL="postgresql://user:pass@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"

# Push schema
npx prisma db push

# Seed data awal
npx prisma db seed
```

---

## Step 3 — Deploy di Hostinger

1. Login ke **hpanel.hostinger.com**
2. Klik **Website** → **Tambah website**
3. Pilih **"Deploy Aplikasi Web"**
4. Pilih **"GitHub"**
5. Connect ke repo: `rsbinakasihmedan-alt/SIM-BK`
6. Branch: `main`
7. Isi konfigurasi:
   - **Build command:** `npm run build`
   - **Start command:** `npm start`
   - **Node.js version:** `20.x` atau lebih tinggi

---

## Step 4 — Isi Environment Variables di Hostinger

Di panel Hostinger, tambahkan env variables berikut:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | Connection string dari Neon |
| `JWT_SECRET` | String random 32+ karakter |
| `NODE_ENV` | `production` |
| `NEXT_PUBLIC_APP_URL` | `https://domain-anda.com` |

### Generate JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Step 5 — Setup Domain

Di Hostinger, arahkan subdomain ke deployment:
- Contoh: `fleet.rsubinakasihmdn.com`

---

## Step 6 — Verifikasi

Setelah deploy selesai:
1. Buka URL deployment
2. Login dengan `admin@binakasih.co.id` / `password123`
3. **Segera ganti password admin!**

---

## Troubleshooting

**Build gagal?**
- Pastikan Node.js version ≥ 20
- Cek environment variables sudah terisi semua

**Database error?**
- Pastikan `DATABASE_URL` mengandung `?sslmode=require` untuk Neon
- Cek `npx prisma db push` berhasil sebelum deploy

**GPS tidak jalan?**
- GPS butuh HTTPS — pastikan domain pakai SSL (Hostinger sudah include SSL gratis)
