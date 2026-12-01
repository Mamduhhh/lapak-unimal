import Link from "next/link";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-primary">
        <PackageSearch className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
        Halaman atau Barang Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Barang yang kamu cari mungkin sudah dihapus oleh penjual atau alamat tautan tidak tersedia.
      </p>
      <Button asChild className="mt-6 gap-2">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda LapakUnimal
        </Link>
      </Button>
    </div>
  );
}
