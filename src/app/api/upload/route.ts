import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { getSessionUser } from "@/lib/auth";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/pjpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "image/avif": ".avif",
};

const ALLOWED_EXTENSIONS: Record<string, string> = {
  ".jpg": ".jpg",
  ".jpeg": ".jpg",
  ".jfif": ".jpg",
  ".png": ".png",
  ".webp": ".webp",
  ".gif": ".gif",
  ".svg": ".svg",
  ".avif": ".avif",
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function resolveExtension(mimeType: string, fileName: string): string | null {
  const normalizedMime = mimeType.split(";")[0].trim().toLowerCase();
  if (ALLOWED_MIME_TYPES[normalizedMime]) {
    return ALLOWED_MIME_TYPES[normalizedMime];
  }
  const rawExt = path.extname(fileName).toLowerCase();
  return ALLOWED_EXTENSIONS[rawExt] ?? null;
}

function extractMultipartFile(
  rawBuffer: Buffer,
  contentTypeHeader: string
): { fileBuffer: Buffer; mimeType: string; fileName: string } | null {
  const boundaryMatch = contentTypeHeader.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  const boundary = boundaryMatch?.[1] || boundaryMatch?.[2];
  if (!boundary) return null;

  const delimiter = Buffer.from(`--${boundary}`);
  const headerSeparator = Buffer.from("\r\n\r\n");

  let start = rawBuffer.indexOf(delimiter);
  while (start !== -1) {
    const partStart = start + delimiter.length;
    if (
      rawBuffer[partStart] === 0x2d &&
      rawBuffer[partStart + 1] === 0x2d
    ) {
      break;
    }

    const headerStart =
      rawBuffer[partStart] === 0x0d && rawBuffer[partStart + 1] === 0x0a
        ? partStart + 2
        : partStart;
    const headerEnd = rawBuffer.indexOf(headerSeparator, headerStart);
    if (headerEnd === -1) break;

    const headersText = rawBuffer.subarray(headerStart, headerEnd).toString("utf8");
    const nextBoundary = rawBuffer.indexOf(delimiter, headerEnd + 4);
    if (nextBoundary === -1) break;

    // Strip trailing \r\n before next boundary
    let bodyEnd = nextBoundary;
    if (
      rawBuffer[bodyEnd - 2] === 0x0d &&
      rawBuffer[bodyEnd - 1] === 0x0a
    ) {
      bodyEnd -= 2;
    }

    if (/name="file"/i.test(headersText) || /filename="/i.test(headersText)) {
      const fileNameMatch = headersText.match(/filename="([^"]*)"/i);
      const partMimeMatch = headersText.match(/Content-Type:\s*([^\r\n]+)/i);
      return {
        fileBuffer: rawBuffer.subarray(headerEnd + 4, bodyEnd),
        fileName: fileNameMatch?.[1] || "upload.jpg",
        mimeType: partMimeMatch?.[1]?.trim() || "",
      };
    }

    start = nextBoundary;
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu untuk mengunggah foto." },
        { status: 401 }
      );
    }

    const contentType = request.headers.get("content-type") || "";
    let buffer: Buffer;
    let ext: string | null = null;

    if (contentType.toLowerCase().startsWith("multipart/form-data")) {
      const rawArrayBuffer = await request.arrayBuffer();
      const rawBuffer = Buffer.from(rawArrayBuffer);
      const parsed = extractMultipartFile(rawBuffer, contentType);

      if (!parsed || parsed.fileBuffer.length === 0) {
        return NextResponse.json(
          { error: "File gambar tidak ditemukan pada form upload." },
          { status: 400 }
        );
      }

      buffer = parsed.fileBuffer;
      ext = resolveExtension(parsed.mimeType, parsed.fileName);
    } else {
      const fileNameHeader = decodeURIComponent(
        request.headers.get("x-file-name") || ""
      );
      const rawArrayBuffer = await request.arrayBuffer();
      buffer = Buffer.from(rawArrayBuffer);
      ext = resolveExtension(contentType, fileNameHeader);
    }

    if (!buffer || buffer.length === 0) {
      return NextResponse.json(
        { error: "File gambar kosong atau tidak ditemukan." },
        { status: 400 }
      );
    }

    if (!ext) {
      return NextResponse.json(
        { error: "Format gambar harus berupa JPG, PNG, WEBP, AVIF, GIF, atau SVG." },
        { status: 400 }
      );
    }

    if (buffer.length > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 5 MB." },
        { status: 400 }
      );
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const randomSuffix = Math.random().toString(36).substring(2, 9);
    const filename = `item-${session.userId}-${Date.now()}-${randomSuffix}${ext}`;
    const filePath = path.join(uploadsDir, filename);

    await writeFile(filePath, buffer);

    return NextResponse.json({
      url: `/uploads/${filename}`,
      message: "Foto berhasil diunggah.",
    });
  } catch (error) {
    console.error("Image upload error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah foto barang." },
      { status: 500 }
    );
  }
}
