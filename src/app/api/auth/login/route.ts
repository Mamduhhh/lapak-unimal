import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, signAuthToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { nim: email }],
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Email atau password yang dimasukkan salah." },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Email atau password yang dimasukkan salah." },
        { status: 401 }
      );
    }

    const sessionPayload = {
      userId: user.id,
      nim: user.nim,
      nama: user.nama,
      email: user.email,
      no_wa: user.no_wa,
      fakultas: user.fakultas,
    };

    const token = await signAuthToken(sessionPayload);

    const response = NextResponse.json({
      message: "Login berhasil!",
      user: sessionPayload,
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server saat proses login." },
      { status: 500 }
    );
  }
}
