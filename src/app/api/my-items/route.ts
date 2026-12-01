import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: "Akses ditolak. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const items = await prisma.item.findMany({
      where: { user_id: session.userId },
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
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Fetch my items error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar barang Anda." },
      { status: 500 }
    );
  }
}
