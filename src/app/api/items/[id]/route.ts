import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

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
