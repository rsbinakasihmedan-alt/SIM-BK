# Panduan Kontribusi Tim IT

Dokumen ini menjelaskan cara bekerja bersama di repo ini agar development berjalan rapi dan konflik bisa diminimalkan.

---

## Setup Awal (Sekali saja)

```bash
# Clone repo
git clone https://github.com/rsbinakasihmedan-alt/SIM-BK.git
cd SIM-BK

# Install dependencies
npm install

# Buat file .env (minta isinya ke tech lead)
cp .env.example .env

# Setup database
npx prisma db push
npx prisma generate
npx prisma db seed

# Jalankan
npm run dev
```

---

## Aturan Branch

```
main      → PRODUCTION. Hanya merge dari develop via PR. JANGAN push langsung.
develop   → Staging/integrasi. Semua fitur masuk ke sini dulu.
feature/* → Fitur baru
fix/*     → Bug fix
hotfix/*  → Urgent fix di production
```

**Jangan pernah push langsung ke `main`.**

---

## Alur Kerja Harian

```bash
# Setiap pagi, update branch develop lokal
git checkout develop
git pull origin develop

# Buat branch baru
git checkout -b feature/nama-fitur-kamu

# ... kerjakan ...

# Commit
git add .
git commit -m "feat: deskripsi singkat perubahan"

# Push
git push origin feature/nama-fitur-kamu

# Buat Pull Request di GitHub ke branch develop
```

---

## Format Commit

Gunakan format ini supaya history mudah dibaca:

| Prefix | Kapan dipakai |
|--------|--------------|
| `feat:` | Fitur baru |
| `fix:` | Bug fix |
| `refactor:` | Refactoring tanpa ubah fungsionalitas |
| `style:` | Perubahan CSS/UI saja |
| `docs:` | Update dokumentasi |
| `chore:` | Update dependency, config, dll |
| `test:` | Tambah/ubah test |

Contoh:
```
feat: tambah export laporan BBM ke Excel
fix: perbaiki filter jenis BBM di tabel
refactor: pisahkan komponen dashboard admin dan driver
```

---

## Pull Request

1. Buat PR dari branch kamu ke `develop`
2. Isi deskripsi: apa yang berubah, kenapa, cara test
3. Minta minimal 1 anggota tim lain untuk review
4. Setelah approved, yang buat PR yang merge
5. Hapus branch setelah merge

**Template PR:**
```
## Apa yang berubah?
- 

## Kenapa?
- 

## Cara test?
1. 
2. 

## Screenshot (kalau ada perubahan UI)
```

---

## Yang TIDAK boleh di-commit

- File `.env`, `.env.production`, `.env.local`
- Folder `node_modules/`
- Folder `.next/`
- File credential/password apapun

Semua ini sudah ada di `.gitignore`. Kalau ragu, cek dulu dengan `git status`.

---

## Prisma / Database

Kalau ada perubahan schema (`prisma/schema.prisma`):

```bash
# Push perubahan ke database dev
npx prisma db push

# Generate ulang Prisma client
npx prisma generate

# Commit file schema.prisma
git add prisma/schema.prisma
git commit -m "chore: update prisma schema - tambah field fuelType"
```

**Koordinasikan perubahan schema dengan tech lead sebelum push ke develop.**

---

## Konvensi Kode

- Gunakan TypeScript — jangan `any` kalau bisa dihindari
- Komponen baru taruh di folder yang sesuai (`components/ui/`, `components/dashboard/`, dll)
- API routes ikuti pola yang sudah ada (validasi Zod, handle error, return format `{ success, data, error }`)
- Gunakan `getSession()` dari `lib/auth.ts` untuk cek autentikasi di server components
- Gunakan header `x-user-role` dan `x-user-id` untuk cek role di API routes (sudah di-inject middleware)
