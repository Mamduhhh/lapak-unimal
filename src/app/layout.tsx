import type { Metadata } from "next";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "LapakUnimal — Marketplace Barang Bekas Mahasiswa Universitas Malikussaleh",
  description:
    "Platform jual beli barang bekas anak kos dan perlengkapan kuliah antar mahasiswa Universitas Malikussaleh.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans">
        <AuthProvider>
          {children}
          <Toaster richColors position="top-right" closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
