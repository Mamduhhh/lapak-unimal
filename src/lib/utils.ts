import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function normalizeWhatsAppNumber(noWa: string): string {
  const digits = noWa.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return "62" + digits.slice(1);
  }
  if (digits.startsWith("8")) {
    return "62" + digits;
  }
  return digits;
}

export function formatWhatsAppUrl(noWa: string, namaBarang: string): string {
  const formattedNumber = normalizeWhatsAppNumber(noWa);
  const message = `Halo kak, apakah ${namaBarang} di LapakUnimal masih tersedia?`;
  return `https://wa.me/${formattedNumber}?text=${encodeURIComponent(message)}`;
}

export const KONDISI_LABELS: Record<string, string> = {
  SEPERTI_BARU: "Seperti Baru",
  BEKAS_BAIK: "Bekas Baik",
  LAYAK_PAKAI: "Layak Pakai",
};

export const LOKASI_KAMPUS_LABELS: Record<string, string> = {
  BUKIT_INDAH: "Bukit Indah",
  REULEUT: "Reuleut",
  CUNDA: "Cunda",
  UTEUNKOT: "Uteunkot",
};

export const FAKULTAS_UNIMAL = [
  "Fakultas Teknik",
  "Fakultas Ekonomi dan Bisnis",
  "Fakultas Hukum",
  "Fakultas Ilmu Sosial dan Ilmu Politik",
  "Fakultas Pertanian",
  "Fakultas Kedokteran",
  "Fakultas Keguruan dan Ilmu Pendidikan",
] as const;
