# LapakUnimal 🎓🛍️

Marketplace barang bekas anak kos & perlengkapan kuliah antar mahasiswa **Universitas Malikussaleh (Unimal)**.

## Tech Stack
- **Framework**: Next.js (App Router) + TypeScript + Tailwind CSS
- **Database & ORM**: MySQL (Laragon) + Prisma ORM (`db_lapakunimal`)
- **UI & Interaktivitas**: Radix UI, Lucide React, Framer Motion, Sonner Toast, `next-themes` (Light/Dark Mode)
- **Autentikasi**: JWT di HTTP-Only Cookie (`jose`) + Hash Password (`bcryptjs`)

## Cara Menjalankan Proyek
1. Pastikan service **MySQL** pada **Laragon** sudah aktif (`127.0.0.1:3306`).
2. Salin konfigurasi `.env.example` menjadi `.env` bila belum ada:
   ```bash
   cp .env.example .env
   ```
3. Sinkronkan skema Prisma & jalankan seed data dummy (jika diperlukan):
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000` di browser.

## Akun Dummy Mahasiswa untuk Tes Login
| Nama Mahasiswa | NIM | Fakultas | Email | Password |
| :--- | :--- | :--- | :--- | :--- |
| Teuku Rizki Maulana | `210170142` | Fakultas Teknik | `rizki@mhs.unimal.ac.id` | `password123` |
| Cut Nadia Putri | `220410088` | Fakultas Ekonomi dan Bisnis | `nadia@mhs.unimal.ac.id` | `password123` |
| Muhammad Farhan Syahputra | `210210054` | Fakultas Hukum | `farhan@mhs.unimal.ac.id` | `password123` |
