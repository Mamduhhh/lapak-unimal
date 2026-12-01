import { ShoppingBag } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg">
        <ShoppingBag className="h-7 w-7" />
      </div>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">LapakUnimal</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Marketplace barang bekas antar mahasiswa Universitas Malikussaleh.
      </p>
    </main>
  );
}
