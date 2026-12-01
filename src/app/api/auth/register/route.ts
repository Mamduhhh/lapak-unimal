import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, signAuthToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const nim = String(body.nim || "").trim();
    const nama = String(body.nama || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const no_wa = String(body.no_wa || "").trim();
    const fakultas = String(body.fakultas || "").trim();

    if (!nim || !nama || !email || !password || !no_wa || !fakultas) {
      return NextResponse.json(
        { error: "Semua kolom pendaftaran wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal terdiri dari 6 karakter." },
        { status: 400 }
      );
    }

    const existingNim = await prisma.user.findUnique({ where: { nim } });
    if (existingNim) {
      return NextResponse.json(
        { error: "NIM tersebut sudah terdaftar di LapakUnimal." },
        { status: 409 }
      );
    }

    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) {
      return NextResponse.json(
        { error: "Email tersebut sudah digunakan akun lain." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        nim,
        nama,
        email,
        password: hashedPassword,
        no_wa,
        fakultas,
      },
    });

    const sessionPayload = {
      userId: newUser.id,
      nim: newUser.nim,
      nama: newUser.nama,
      email: newUser.email,
      no_wa: newUser.no_wa,
      fakultas: newUser.fakultas,
    };

    const token = await signAuthToken(sessionPayload);

    const response = NextResponse.json(
      {
        message: "Registrasi berhasil!",
        user: sessionPayload,
      },
      { status: 201 }
    );

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server saat mendaftarkan akun." },
      { status: 500 }
    );
  }
}
