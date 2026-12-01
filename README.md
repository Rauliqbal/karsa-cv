# Karsa CV

Pembuat CV dengan autentikasi Clerk, penyimpanan SQLite via Drizzle, enam template, dan ekspor **DOCX**, **PNG**, serta **PDF**. Tampilan memakai Nuxt UI dan bahasa visual Skylearn: biru langit, permukaan putih, teks mudah dibaca, dan kontrol yang nyaman dipakai.

## Isi proyek

- `apps/web` — Nuxt 4, Nuxt UI, Tailwind CSS 4, halaman landing, auth, dan dashboard.
- `apps/api` — Elysia, Drizzle ORM, SQLite, verifikasi token Clerk, dan mesin ekspor.

## Jalankan tanpa Clerk (mode demo)

Mode demo dipakai otomatis saat `NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY` belum diisi. Anda bisa mencoba seluruh alur tanpa akun sungguhan; data disimpan di SQLite lokal dan identitas demo dikirim lewat header `x-user-id`.

```bash
bun install
cp apps/web/.env.example apps/web/.env
cp apps/api/.env.example apps/api/.env
bun run db:seed
bun run dev
```

Buka `http://localhost:3000`, lalu masuk dengan tombol demo di halaman `/sign-in`. Data contoh `demo_user` sudah disiapkan oleh `db:seed`.

API berjalan di `http://localhost:3001`.

## Menyambungkan Clerk

1. Buat aplikasi di [Clerk Dashboard](https://dashboard.clerk.com).
2. Aktifkan **GitHub** sebagai social connection.
3. Aktifkan **Username** dan/atau **Email address** dengan password di pengaturan sign-in/sign-up.
4. Salin kunci publishable dan secret ke `.env` masing-masing:

```bash
# apps/web/.env
NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
NUXT_CLERK_SECRET_KEY=sk_test_...

# apps/api/.env
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
ALLOW_DEV_AUTH=false
```

Kunci web dan API harus berasal dari instance Clerk yang sama. Setelah kunci web diisi, `@clerk/nuxt` aktif dan halaman masuk/daftar memakai alur custom Clerk: GitHub OAuth, username/password, serta verifikasi email atau MFA bila diwajibkan.

> Jangan commit file `.env` atau kunci Clerk.

## Halaman

| Rute | Fungsi |
| --- | --- |
| `/` | Landing page dan ringkasan fitur. |
| `/sign-in`, `/sign-up` | Masuk/daftar Clerk atau demo. |
| `/dashboard` | Ringkasan, kelengkapan data, ekspor cepat. |
| `/dashboard/biodata` | Editor data diri, pengalaman, pendidikan, proyek, keahlian. |
| `/dashboard/templates` | Pilih salah satu dari enam template. |
| `/dashboard/preview` | Pratinjau CV dan unduhan. |
| `/dashboard/profile` | Nama tampilan dan foto profil akun. |

## Database

Skema Drizzle ada di `apps/api/src/db/schema.ts`. Migrasi bisa dibuat dengan Drizzle Kit:

```bash
bun run db:generate
bun run db:migrate
```

Untuk pengembangan cepat:

```bash
bun run db:push
bun run db:seed
```

Secara default database dibuat otomatis di `apps/api/src/data/karsacv.db`. Set `DATABASE_PATH` untuk memindahkannya.

## API

Endpoint utama:

- `GET /health`
- `GET /api/templates`
- `GET /api/state`
- `PUT /api/profile`
- `PUT /api/biodata`
- `POST /api/resumes`
- `PATCH /api/resumes/:id`
- `DELETE /api/resumes/:id`
- `GET /api/export/:resumeId/:format` dengan `pdf`, `docx`, atau `png`

Semua endpoint selain health dan templates membutuhkan token Clerk (`Authorization: Bearer ...`) atau, saat mode demo aktif, header `x-user-id`.

## Ekspor

- **PDF** dibuat dengan `pdf-lib`, dua kolom/header mengikuti template, dan tetap berbasis teks agar mudah dipetakan ATS.
- **DOCX** dibuat dengan `docx`, memakai heading, bullet, dan tabel sederhana sehingga mudah diedit di Word atau Google Docs.
- **PNG** dirender dengan `@napi-rs/canvas` memakai font Atkinson Hyperlegible yang dibundling di `apps/api/assets/fonts`.

## Gaya visual

Warna utama: `#3B82F6`, `#60A5FA`, `#1D4ED8`, `#DBEAFE`. Aksen: sun `#FBBF24`, leaf `#22C55E`, coral `#F87171`, berry `#A855F7`. Permukaan putih dengan cool surface `#F8FAFC`, ink `#0F172A`, outline `#E2E8F0`. Tipografi memakai Atkinson Hyperlegible untuk teks dan Nunito untuk display, dengan target minimal 16px dan area sentuh 56px pada aksi utama.

## Skrip

```bash
bun run dev          # API + web bersamaan
bun run typecheck    # typecheck semua workspace
bun run db:seed      # isi data demo
```
