import { NextRequest, NextResponse } from "next/server";
import { Kondisi, LokasiKampus, StatusBarang } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "true";

    const items = await prisma.item.findMany({
      where: includeAll ? undefined : { status: StatusBarang.TERSEDIA },
      include: {
        category: {
          select: {
            id: true,
            nama_kategori: true,
          },
        },
        user: {
          select: {
            id: true,
            nim: true,
            nama: true,
            fakultas: true,
            no_wa: true,
          },
        },
      },
      orderBy: {
        created_at: "desc",
      },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Fetch items error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data katalog barang." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu untuk menambah barang." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const nama_barang = String(body.nama_barang || "").trim();
    const category_id = Number(body.category_id);
    const harga = Number(body.harga);
    const kondisi = String(body.kondisi || "") as Kondisi;
    const lokasi_kampus = String(body.lokasi_kampus || "") as LokasiKampus;
    const deskripsi = String(body.deskripsi || "").trim();
    const foto = String(body.foto || "").trim();

    if (
      !nama_barang ||
      Number.isNaN(category_id) ||
      Number.isNaN(harga) ||
      harga < 0 ||
      !deskripsi ||
      !foto
    ) {
      return NextResponse.json(
        { error: "Mohon lengkapi seluruh informasi barang dan foto." },
        { status: 400 }
      );
    }

    if (!Object.values(Kondisi).includes(kondisi)) {
      return NextResponse.json(
        { error: "Pilihan kondisi barang tidak valid." },
        { status: 400 }
      );
    }

    if (!Object.values(LokasiKampus).includes(lokasi_kampus)) {
      return NextResponse.json(
        { error: "Pilihan lokasi kampus tidak valid." },
        { status: 400 }
      );
    }

    const createdItem = await prisma.item.create({
      data: {
        user_id: session.userId,
        category_id,
        nama_barang,
        harga: Math.round(harga),
        kondisi,
        lokasi_kampus,
        deskripsi,
        foto,
        status: StatusBarang.TERSEDIA,
      },
      include: {
        category: {
          select: { id: true, nama_kategori: true },
        },
        user: {
          select: {
            id: true,
            nim: true,
            nama: true,
            fakultas: true,
            no_wa: true,
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Barang berhasil ditambahkan!", item: createdItem },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create item error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan barang baru." },
      { status: 500 }
    );
  }
}
