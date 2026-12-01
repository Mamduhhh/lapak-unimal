import Link from "next/link";
import { MapPin, ShoppingBag } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-card/60">
      <div className="container py-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight">
                Lapak<span className="text-primary">Unimal</span>
              </span>
            </div>
            <p className="max-w-md text-xs text-muted-foreground">
              Marketplace barang bekas anak kos & buku kuliah antar mahasiswa Universitas Malikussaleh, Lhokseumawe & Aceh Utara.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border bg-background px-3 py-1">
              <MapPin className="h-3 w-3 text-primary" /> Bukit Indah
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border bg-background px-3 py-1">
              <MapPin className="h-3 w-3 text-primary" /> Reuleut
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border bg-background px-3 py-1">
              <MapPin className="h-3 w-3 text-primary" /> Cunda
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border bg-background px-3 py-1">
              <MapPin className="h-3 w-3 text-primary" /> Uteunkot
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t pt-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} LapakUnimal — Komunitas Mahasiswa Universitas Malikussaleh.</p>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-foreground">
              Beranda
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Masuk
            </Link>
            <Link href="/register" className="hover:text-foreground">
              Daftar Mahasiswa
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
