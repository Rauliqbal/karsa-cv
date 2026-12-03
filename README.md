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

### Jika token ditolak karena jam sistem

Error `session-token-iat-in-the-future` muncul saat jam komputer lebih lambat dari jam server Clerk. API memberi toleransi 60 detik secara default. Ubah bila perlu:

```bash
# apps/api/.env
CLERK_CLOCK_SKEW_MS=60000
```

Tetap disarankan menyalakan sinkronisasi waktu otomatis di sistem operasi agar jam kembali akurat.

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
| `/studio/templates` | Studio canvas drag-and-drop untuk membuat template CV (role Creator/Admin). |
| `/admin/users` | Daftar pengguna dan pengaturan role (role Admin). |

## Role pengguna

Setiap pengguna punya satu role di kolom `users.role`. Pengguna baru otomatis menjadi **Guest**.

| Role | Bisa membuat CV | Studio template | Kelola pengguna |
| --- | :---: | :---: | :---: |
| `guest` | Ya | Tidak | Tidak |
| `creator` | Ya | Ya | Tidak |
| `admin` | Ya | Ya | Ya |

- **Guest** memakai template bawaan dan template custom yang sudah dipublikasikan.
- **Creator** bisa membuka `/studio/templates`, menyusun template di kanvas A4 dengan drag-and-drop, lalu mempublikasikannya agar bisa dipakai semua pengguna.
- **Admin** bisa mengubah role pengguna lain di `/admin/users`.

Untuk menetapkan admin pertama tanpa database seed, isi `ADMIN_USER_IDS` (Clerk user id) atau `ADMIN_EMAILS` di `apps/api/.env`. `bun run db:seed` juga menjadikan `demo_user` sebagai admin.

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
- `GET /api/templates` — template bawaan + template studio yang dipublikasikan
- `GET /api/state`
- `PUT /api/profile`
- `PUT /api/biodata`
- `POST /api/resumes`
- `PATCH /api/resumes/:id`
- `DELETE /api/resumes/:id`
- `GET /api/export/:resumeId/:format` dengan `pdf`, `docx`, atau `png`
- `GET /api/studio/templates` — daftar template milik Creator/Admin
- `POST /api/studio/templates` — buat template canvas
- `PUT /api/studio/templates/:id` — ubah template canvas
- `DELETE /api/studio/templates/:id` — hapus template canvas
- `GET /api/admin/users` — daftar pengguna (Admin)
- `PATCH /api/admin/users/:id/role` — ubah role pengguna (Admin)

Semua endpoint selain health dan templates membutuhkan token Clerk (`Authorization: Bearer ...`) atau, saat mode demo aktif, header `x-user-id`.

## Ekspor

- **PDF** dibuat dengan `pdf-lib`, dua kolom/header mengikuti template, dan tetap berbasis teks agar mudah dipetakan ATS.
- **DOCX** dibuat dengan `docx`, memakai heading, bullet, dan tabel sederhana sehingga mudah diedit di Word atau Google Docs.
- **PNG** dirender dengan `@napi-rs/canvas`.
- Semua format memakai font **Inter** yang dibundling di `apps/api/assets/fonts` (PDF menyematkan subset TTF, DOCX merujuk `Inter`, PNG memuat TTF yang sama), sehingga hasil unduhan identik dengan pratinjau.

Template studio memakai kanvas untuk pratinjau visual. Saat diunduh, mesin ekspor mengikuti **kanvas** tersebut: setiap blok dipetakan ke koordinat halaman A4 (`apps/api/src/export/canvas-layout.ts`), termasuk pembungkusan dan pemotongan teks sesuai tinggi blok. Template bawaan yang tidak punya kanvas tetap memakai layout dasarnya (classic/compact/sidebar/header).

## Tema terang & gelap

Tema mengikuti preferensi sistem saat pertama dibuka. Tombol tema di header menyimpan pilihan pengguna di `localStorage` (`karsa-color-mode`). Pratinjau dan unduhan CV selalu memakai kertas terang agar hasil ekspor tetap konsisten.

## Gaya visual

Warna utama forest `#173D32` dengan latar ivory `#F6F2E9`, aksen terracotta `#C47755`, dan gold `#D5B895`. Mode gelap memakai latar `#0C1210`/`#17201C`, teks `#E9EFEA`, dan aksen mint `#8FD3B3`. Tipografi memakai **Poppins** untuk seluruh antarmuka website, dan **Inter** khusus dokumen CV (pratinjau serta PDF/DOCX/PNG).

## Skrip

```bash
bun run dev          # API + web bersamaan
bun run typecheck    # typecheck semua workspace
bun run db:seed      # isi data demo
```
