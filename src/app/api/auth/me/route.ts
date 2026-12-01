import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        nim: true,
        nama: true,
        email: true,
        no_wa: true,
        fakultas: true,
      },
    });

    if (!dbUser) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        userId: dbUser.id,
        nim: dbUser.nim,
        nama: dbUser.nama,
        email: dbUser.email,
        no_wa: dbUser.no_wa,
        fakultas: dbUser.fakultas,
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
