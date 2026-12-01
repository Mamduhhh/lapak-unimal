import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const AUTH_COOKIE_NAME = "lapakunimal_token";

export interface SessionUser {
  userId: number;
  nim: string;
  nama: string;
  email: string;
  no_wa: string;
  fakultas: string;
}

function getJwtSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "lapakunimal-secret-key-universitas-malikussaleh-2026";
  return new TextEncoder().encode(secret);
}

export async function signAuthToken(payload: SessionUser): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretKey());
}

export async function verifyAuthToken(
  token: string
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (
      typeof payload.userId === "number" &&
      typeof payload.email === "string" &&
      typeof payload.nama === "string"
    ) {
      return {
        userId: payload.userId,
        nim: String(payload.nim || ""),
        nama: payload.nama,
        email: payload.email,
        no_wa: String(payload.no_wa || ""),
        fakultas: String(payload.fakultas || ""),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAuthToken(token);
}
