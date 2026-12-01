import { PrismaClient, Kondisi, LokasiKampus, StatusBarang } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Memulai proses seeding database db_lapakunimal...");

  await prisma.item.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  // 1. Seed 3 Akun Mahasiswa Universitas Malikussaleh
  const rizki = await prisma.user.create({
    data: {
      nim: "210170142",
      nama: "Teuku Rizki Maulana",
      email: "rizki@mhs.unimal.ac.id",
      password: hashedPassword,
      no_wa: "085260112233",
      fakultas: "Fakultas Teknik",
    },
  });

  const nadia = await prisma.user.create({
    data: {
      nim: "220410088",
      nama: "Cut Nadia Putri",
      email: "nadia@mhs.unimal.ac.id",
      password: hashedPassword,
      no_wa: "082361445566",
      fakultas: "Fakultas Ekonomi dan Bisnis",
    },
  });

  const farhan = await prisma.user.create({
    data: {
      nim: "210210054",
      nama: "Muhammad Farhan Syahputra",
      email: "farhan@mhs.unimal.ac.id",
      password: hashedPassword,
      no_wa: "081269778899",
      fakultas: "Fakultas Hukum",
    },
  });

  // 2. Seed 5 Kategori Utama
  const kategoriData = [
    "Buku & Diktat",
    "Elektronik",
    "Perabot Kos",
    "Fashion",
    "Lainnya",
  ];

  const categories: Record<string, number> = {};
  for (const nama_kategori of kategoriData) {
    const created = await prisma.category.create({
      data: { nama_kategori },
    });
    categories[nama_kategori] = created.id;
  }

  // 3. Seed 8 Contoh Barang Bekas Mahasiswa Unimal
  await prisma.item.createMany({
    data: [
      {
        user_id: rizki.id,
        category_id: categories["Perabot Kos"],
        nama_barang: "Kipas Angin Berdiri Cosmos 16 Inch",
        harga: 135000,
        kondisi: Kondisi.BEKAS_BAIK,
        lokasi_kampus: LokasiKampus.BUKIT_INDAH,
        deskripsi:
          "Pemakaian pribadi 2 semester di kos Blang Pulo dekat Kampus Bukit Indah. Putaran baling-baling masih kencang di semua level 1-3, swing kiri-kanan lancar dan mesin halus tidak berisik. Dijual karena sudah selesai sidang dan mau pulang kampung.",
        foto: "/images/seed/kipas-angin.svg",
        status: StatusBarang.TERSEDIA,
      },
      {
        user_id: rizki.id,
        category_id: categories["Buku & Diktat"],
        nama_barang: "Buku Kalkulus Purcell Edisi 9 Jilid 1 & 2",
        harga: 85000,
        kondisi: Kondisi.SEPERTI_BARU,
        lokasi_kampus: LokasiKampus.BUKIT_INDAH,
        deskripsi:
          "Paket 2 buku pegangan wajib mahasiswa Fakultas Teknik semester awal. Halaman lengkap tidak ada yang sobek, sudah disampul plastik rapi sejak beli, dan minim coretan. Siap COD di sekitar Kantin Teknik Bukit Indah.",
        foto: "/images/seed/buku-kalkulus.svg",
        status: StatusBarang.TERSEDIA,
      },
      {
        user_id: nadia.id,
        category_id: categories["Perabot Kos"],
        nama_barang: "Meja Belajar Lipat Kayu Minimalis + Slot Laptop",
        harga: 55000,
        kondisi: Kondisi.BEKAS_BAIK,
        lokasi_kampus: LokasiKampus.CUNDA,
        deskripsi:
          "Meja belajar lipat lesehan berbahan MDF tebal dengan motif serat kayu terang. Dilengkapi slot penyangga tablet/HP dan lubang gelas. Engsel kaki besi masih kokoh dan stabil untuk mengetik laptop 15 inch.",
        foto: "/images/seed/meja-lipat.svg",
        status: StatusBarang.TERSEDIA,
      },
      {
        user_id: rizki.id,
        category_id: categories["Elektronik"],
        nama_barang: "Kalkulator Scientific Casio fx-991EX ClassWiz",
        harga: 195000,
        kondisi: Kondisi.SEPERTI_BARU,
        lokasi_kampus: LokasiKampus.REULEUT,
        deskripsi:
          "Kalkulator Casio ClassWiz original dengan layar resolusi tinggi yang bisa menampilkan matriks, integral, dan tabel statistik dengan cepat. Lengkap dengan penutup hardcase pelindung, semua tombol empuk dan responsif.",
        foto: "/images/seed/kalkulator-casio.svg",
        status: StatusBarang.TERSEDIA,
      },
      {
        user_id: farhan.id,
        category_id: categories["Fashion"],
        nama_barang: "Setelan Kemeja Putih & Celana Hitam Sidang (Size L)",
        harga: 75000,
        kondisi: Kondisi.SEPERTI_BARU,
        lokasi_kampus: LokasiKampus.UTEUNKOT,
        deskripsi:
          "Satu set kemeja putih lengan panjang bahan katun oxford adem dan celana kain hitam slim-fit ukuran L. Baru dipakai 2 kali saat seminar proposal dan sidang akhir. Sudah di-laundry bersih dan wangi.",
        foto: "/images/seed/pakaian-sidang.svg",
        status: StatusBarang.TERSEDIA,
      },
      {
        user_id: farhan.id,
        category_id: categories["Elektronik"],
        nama_barang: "Dispenser Air Minum Meja Miyako Panas & Normal",
        harga: 95000,
        kondisi: Kondisi.LAYAK_PAKAI,
        lokasi_kampus: LokasiKampus.REULEUT,
        deskripsi:
          "Dispenser galon atas hemat listrik cocok untuk anak kos. Kran air panas berfungsi sangat baik untuk menyeduh kopi atau mie instan saat lembur tugas. Tangki stainless bersih dan tidak bocor.",
        foto: "/images/seed/dispenser-miyako.svg",
        status: StatusBarang.TERSEDIA,
      },
      {
        user_id: farhan.id,
        category_id: categories["Buku & Diktat"],
        nama_barang: "Paket Buku Pengantar Ilmu Hukum & KUHP Terbaru",
        harga: 60000,
        kondisi: Kondisi.BEKAS_BAIK,
        lokasi_kampus: LokasiKampus.BUKIT_INDAH,
        deskripsi:
          "Bundling hemat 2 buku wajib mahasiswa baru Fakultas Hukum Unimal (Pengantar Ilmu Hukum Prof. Satjipto Rahardjo + Kitab Undang-Undang Hukum Pidana). Kertas masih bersih dan jilid lem sangat kuat.",
        foto: "/images/seed/buku-hukum.svg",
        status: StatusBarang.TERSEDIA,
      },
      {
        user_id: nadia.id,
        category_id: categories["Lainnya"],
        nama_barang: "Rak Sepatu & Helm Susun 4 Portable Rangka Besi",
        harga: 45000,
        kondisi: Kondisi.BEKAS_BAIK,
        lokasi_kampus: LokasiKampus.CUNDA,
        deskripsi:
          "Rak sepatu 4 tingkat ringan dan mudah dibongkar-pasang untuk pindahan kos. Muat hingga 8-10 pasang sepatu kuliah/sandal serta bagian atas bisa untuk menaruh helm dan jas hujan.",
        foto: "/images/seed/rak-sepatu.svg",
        status: StatusBarang.TERSEDIA,
      },
    ],
  });

  console.log("✅ Seeding selesai: 3 mahasiswa, 5 kategori, dan 8 barang berhasil ditambahkan!");
}

main()
  .catch((error) => {
    console.error("❌ Gagal melakukan seeding:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
