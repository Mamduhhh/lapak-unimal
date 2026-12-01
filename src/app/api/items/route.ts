import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { StatusBarang } from "@prisma/client";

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
