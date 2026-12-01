# LapakUnimal

Marketplace barang bekas anak kos & perlengkapan kuliah antar mahasiswa **Universitas Malikussaleh (Unimal)**.

## Tech Stack
- **Framework**: Next.js (App Router) + TypeScript + Tailwind CSS
- **Database & ORM**: MySQL (Laragon) + Prisma ORM (`db_lapakunimal`)
- **UI & Interaktivitas**: Radix UI, Lucide React, Framer Motion, Sonner Toast, `next-themes` (Light/Dark Mode)
- **Autentikasi**: JWT di HTTP-Only Cookie (`jose`) + Hash Password (`bcryptjs`)

---

## Fitur Utama
- **Beranda & Katalog Interaktif**: *Live Search* dan filter instan berdasarkan **Kategori** serta **Lokasi Kampus** (`Bukit Indah`, `Reuleut`, `Cunda`, `Uteunkot`) tanpa *reload* halaman, dilengkapi *Skeleton Loading* dan animasi *Framer Motion*.
- **Quick View & Integrasi WhatsApp**: Pratinjau cepat barang lewat modal maupun halaman detail penuh, lengkap dengan tombol **Hubungi via WhatsApp** yang otomatis memformat nomor `08...` menjadi `628...` beserta pesan pembuka otomatis.
- **Autentikasi Mahasiswa**: Registrasi (NIM, Nama, Email, Password, No. WA, Fakultas Unimal) dan Login aman menggunakan *hash* `bcryptjs` serta sesi JWT pada *HTTP-Only Cookie*.
- **Dashboard "Barang Saya"**: Tambah barang dengan *upload* gambar *drag-and-drop* + *live preview* (tersimpan ke `public/uploads`), edit barang, hapus barang dengan dialog konfirmasi, ubah status cepat (`TERSEDIA` / `TERJUAL`), serta fitur *Light/Dark Mode*.

---

## Prasyarat Sistem (Prerequisites)
Sebelum melakukan *clone* dan menjalankan proyek di komputer lokal, pastikan sudah terinstal:
1. **Node.js** (versi `18.x` atau lebih baru) dan **npm**
2. **Git**
3. **Laragon** (direkomendasikan) atau XAMPP dengan service **MySQL** berjalan di port `3306`

---

## Panduan Lengkap Clone & Menjalankan Proyek

Ikuti langkah-langkah berikut secara berurutan dari awal hingga website berjalan di browser:

### 1. Clone Repositori dari GitHub
Buka terminal (**Terminal Laragon**, **Git Bash**, atau **PowerShell**), arahkan ke folder tempat menyimpan proyek, lalu jalankan:

```bash
git clone https://github.com/Mamduhhh/lapak-unimal.git
cd lapak-unimal
```

### 2. Instalasi Dependensi Proyek
Unduh seluruh paket/library yang dibutuhkan (`node_modules`):

```bash
npm install
```

### 3. Konfigurasi File Environment (`.env`)
Salin file contoh `.env.example` menjadi file `.env`:

- **Pengguna Windows (PowerShell / CMD):**
  ```powershell
  copy .env.example .env
  ```
- **Pengguna Git Bash / macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

Pastikan isi file `.env` sesuai dengan konfigurasi MySQL lokal Anda (berikut adalah *default* bawaan Laragon dengan user `root` tanpa password):

```env
DATABASE_URL="mysql://root:@127.0.0.1:3306/db_lapakunimal"
JWT_SECRET="lapakunimal-secret-key-universitas-malikussaleh-2026"
```
*(Catatan: Jika MySQL Anda menggunakan password, ubah menjadi `mysql://root:PASSWORD_ANDA@127.0.0.1:3306/db_lapakunimal`).*

### 4. Nyalakan MySQL & Siapkan Database
1. Buka aplikasi **Laragon** lalu klik **Start All** agar service **MySQL** aktif pada `127.0.0.1:3306`.
2. *(Opsional)* Anda dapat membuat database bernama **`db_lapakunimal`** terlebih dahulu melalui **phpMyAdmin** (`http://localhost/phpmyadmin` → **New** → ketik `db_lapakunimal` → **Create**), atau biarkan Prisma membuatnya secara otomatis pada langkah berikutnya.

### 5. Sinkronisasi Tabel & Isi Data Dummy (Seeding)
Jalankan perintah Prisma berikut untuk membuat struktur 3 tabel (`users`, `categories`, `items`), men-*generate* Prisma Client, sekaligus mengisi data awal contoh:

```bash
npx prisma db push
npx prisma db seed
```

Setelah kedua perintah sukses, Anda bisa membuka `http://localhost/phpmyadmin` pada database `db_lapakunimal` untuk memastikan ketiga tabel beserta data dummy sudah masuk.

### 6. Jalankan Server Pengembangan
Nyalakan aplikasi Next.js di mode pengembangan:

```bash
npm run dev
```

Buka browser dan kunjungi alamat:
**http://localhost:3000**

---

## Akun Dummy Mahasiswa untuk Tes Login

Setelah menjalankan `npx prisma db seed`, gunakan salah satu akun berikut untuk mencoba fitur Login dan Dashboard **Barang Saya**:

| Nama Mahasiswa | NIM | Fakultas | Email | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Teuku Rizki Maulana** | `210170142` | Fakultas Teknik | `rizki@mhs.unimal.ac.id` | `password123` |
| **Cut Nadia Putri** | `220410088` | Fakultas Ekonomi dan Bisnis | `nadia@mhs.unimal.ac.id` | `password123` |
| **Muhammad Farhan Syahputra** | `210210054` | Fakultas Hukum | `farhan@mhs.unimal.ac.id` | `password123` |

---

## Perintah Berguna Lainnya

| Perintah | Kegunaan |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan di `http://localhost:3000` |
| `npm run build` | Membangun versi produksi (*production build*) |
| `npm run start` | Menjalankan server hasil *build* produksi |
| `npx prisma db push` | Menyinkronkan perubahan `prisma/schema.prisma` ke MySQL |
| `npx prisma db seed` | Mereset & mengisi ulang data dummy ke database |
| `npx prisma studio` | Membuka antarmuka visual Prisma Studio di browser |

---

## Troubleshooting Umum

- **Perintah `git`, `node`, atau `npm` tidak dikenali di PowerShell Windows:**
  Jika Anda menginstal Node.js dan Git melalui paket bundel Laragon, jalankan aplikasi lewat **Terminal Laragon**, atau tambahkan Laragon ke *PATH* Windows melalui menu **Laragon → Klik Kanan → Tools → Path → Add Laragon to Path**.
- **Error `Can't reach database server at 127.0.0.1:3306`:**
  Pastikan service **MySQL** di Laragon/XAMPP sudah berstatus *Running* dan port yang digunakan sesuai dengan `DATABASE_URL` di file `.env`.
