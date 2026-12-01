import { NextRequest, NextResponse } from "next/server";
import { unlink } from "fs/promises";
import path from "path";
import { Kondisi, LokasiKampus, StatusBarang } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function removeLocalUploadIfUnused(fotoPath: string) {
  if (!fotoPath.startsWith("/uploads/")) return;
  const safeName = path.basename(fotoPath);
  const fullPath = path.join(process.cwd(), "public", "uploads", safeName);
  try {
    await unlink(fullPath);
  } catch {
    // Abaikan jika file sudah tidak ada
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const itemId = Number(params.id);
    if (Number.isNaN(itemId)) {
      return NextResponse.json(
        { error: "ID barang tidak valid." },
        { status: 400 }
      );
    }

    const item = await prisma.item.findUnique({
      where: { id: itemId },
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

    if (!item) {
      return NextResponse.json(
        { error: "Barang tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ item });
  } catch (error) {
    console.error("Get item detail error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail barang." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const itemId = Number(params.id);
    if (Number.isNaN(itemId)) {
      return NextResponse.json(
        { error: "ID barang tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.item.findUnique({ where: { id: itemId } });
    if (!existing) {
      return NextResponse.json(
        { error: "Barang tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.user_id !== session.userId) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin mengubah barang ini." },
        { status: 403 }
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
    const status = body.status
      ? (String(body.status) as StatusBarang)
      : existing.status;

    if (
      !nama_barang ||
      Number.isNaN(category_id) ||
      Number.isNaN(harga) ||
      harga < 0 ||
      !deskripsi ||
      !foto
    ) {
      return NextResponse.json(
        { error: "Mohon lengkapi semua kolom barang." },
        { status: 400 }
      );
    }

    if (
      !Object.values(Kondisi).includes(kondisi) ||
      !Object.values(LokasiKampus).includes(lokasi_kampus) ||
      !Object.values(StatusBarang).includes(status)
    ) {
      return NextResponse.json(
        { error: "Data enum kondisi, lokasi, atau status tidak valid." },
        { status: 400 }
      );
    }

    if (existing.foto !== foto && existing.foto.startsWith("/uploads/")) {
      await removeLocalUploadIfUnused(existing.foto);
    }

    const updatedItem = await prisma.item.update({
      where: { id: itemId },
      data: {
        nama_barang,
        category_id,
        harga: Math.round(harga),
        kondisi,
        lokasi_kampus,
        deskripsi,
        foto,
        status,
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

    return NextResponse.json({
      message: "Barang berhasil diperbarui!",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Update item error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui data barang." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const itemId = Number(params.id);
    if (Number.isNaN(itemId)) {
      return NextResponse.json(
        { error: "ID barang tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.item.findUnique({ where: { id: itemId } });
    if (!existing) {
      return NextResponse.json(
        { error: "Barang tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.user_id !== session.userId) {
      return NextResponse.json(
        { error: "Anda tidak berhak mengubah status barang ini." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const nextStatus = String(body.status || "") as StatusBarang;
    if (!Object.values(StatusBarang).includes(nextStatus)) {
      return NextResponse.json(
        { error: "Status barang tidak valid." },
        { status: 400 }
      );
    }

    const updatedItem = await prisma.item.update({
      where: { id: itemId },
      data: { status: nextStatus },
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

    return NextResponse.json({
      message: "Status barang berhasil diperbarui!",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Patch status error:", error);
    return NextResponse.json(
      { error: "Gagal mengubah status barang." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const itemId = Number(params.id);
    if (Number.isNaN(itemId)) {
      return NextResponse.json(
        { error: "ID barang tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.item.findUnique({ where: { id: itemId } });
    if (!existing) {
      return NextResponse.json(
        { error: "Barang tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.user_id !== session.userId) {
      return NextResponse.json(
        { error: "Anda tidak berhak menghapus barang ini." },
        { status: 403 }
      );
    }

    await prisma.item.delete({ where: { id: itemId } });
    await removeLocalUploadIfUnused(existing.foto);

    return NextResponse.json({ message: "Barang berhasil dihapus." });
  } catch (error) {
    console.error("Delete item error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus barang." },
      { status: 500 }
    );
  }
}
