"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  PackagePlus,
  Pencil,
  RefreshCw,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ItemFormModal } from "@/components/dashboard/item-form-modal";
import { getKondisiBadgeVariant } from "@/components/catalog/product-card";
import { useAuth } from "@/components/providers/auth-provider";
import {
  cn,
  formatRupiah,
  KONDISI_LABELS,
  LOKASI_KAMPUS_LABELS,
} from "@/lib/utils";
import type {
  CatalogItem,
  CategoryOption,
  StatusBarangType,
} from "@/types/marketplace";

export default function DashboardPage() {
  const { user } = useAuth();

  const [items, setItems] = useState<CatalogItem[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"ALL" | StatusBarangType>(
    "ALL"
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<CatalogItem | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchDashboardData() {
      setLoading(true);
      try {
        const [myRes, catRes] = await Promise.all([
          fetch("/api/my-items", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);

        if (active && myRes.ok) {
          const myData = await myRes.json();
          setItems(myData.items ?? []);
        }
        if (active && catRes.ok) {
          const catData = await catRes.json();
          setCategories(catData.categories ?? []);
        }
      } catch {
        toast.error("Gagal memuat data barang di dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDashboardData();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const tersedia = items.filter((i) => i.status === "TERSEDIA").length;
    const terjual = items.filter((i) => i.status === "TERJUAL").length;
    return {
      total: items.length,
      tersedia,
      terjual,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (statusFilter === "ALL") return items;
    return items.filter((i) => i.status === statusFilter);
  }, [items, statusFilter]);

  const handleItemSaved = (savedItem: CatalogItem, isEdit: boolean) => {
    if (isEdit) {
      setItems((prev) =>
        prev.map((item) => (item.id === savedItem.id ? savedItem : item))
      );
    } else {
      setItems((prev) => [savedItem, ...prev]);
    }
  };

  const handleToggleStatus = async (item: CatalogItem) => {
    const nextStatus: StatusBarangType =
      item.status === "TERSEDIA" ? "TERJUAL" : "TERSEDIA";
    setTogglingId(item.id);

    try {
      const res = await fetch(`/api/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal mengubah status barang.");
        return;
      }

      setItems((prev) =>
        prev.map((curr) => (curr.id === item.id ? data.item : curr))
      );

      if (nextStatus === "TERJUAL") {
        toast.success(
          `"${item.nama_barang}" ditandai TERJUAL dan disembunyikan dari katalog beranda.`
        );
      } else {
        toast.success(
          `"${item.nama_barang}" kembali aktif berstatus TERSEDIA di beranda!`
        );
      }
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeletingLoading(true);

    try {
      const res = await fetch(`/api/items/${deletingItem.id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Gagal menghapus barang.");
        return;
      }

      setItems((prev) => prev.filter((curr) => curr.id !== deletingItem.id));
      toast.success(`"${deletingItem.nama_barang}" berhasil dihapus.`);
      setDeletingItem(null);
    } catch {
      toast.error("Terjadi kesalahan saat menghapus barang.");
    } finally {
      setDeletingLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="container flex-1 py-8 md:py-10">
        {/* Header Dashboard */}
        <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border bg-gradient-to-r from-emerald-600/10 via-emerald-500/5 to-card p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <GraduationCap className="h-3.5 w-3.5" />
              {user ? `${user.fakultas} • NIM ${user.nim}` : "Dashboard Penjual"}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Barang Saya
            </h1>
            <p className="text-sm text-muted-foreground">
              Kelola daftar barang bekas, unggah foto produk baru, dan perbarui status ketersediaan secara instan.
            </p>
          </div>

          <Button
            size="lg"
            onClick={() => {
              setEditingItem(null);
              setFormOpen(true);
            }}
            className="shrink-0 gap-2 shadow-md"
          >
            <PackagePlus className="h-5 w-5" />
            Tambah Barang Baru
          </Button>
        </div>

        {/* Kartu Statistik Ringkas */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Package className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Total Barang Saya
                </p>
                <p className="text-2xl font-extrabold">{stats.total}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Masih Tersedia
                </p>
                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {stats.tersedia}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <PackageCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Sudah Terjual
                </p>
                <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                  {stats.terjual}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tab Status */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {(
            [
              { value: "ALL", label: `Semua (${stats.total})` },
              { value: "TERSEDIA", label: `Tersedia (${stats.tersedia})` },
              { value: "TERJUAL", label: `Terjual (${stats.terjual})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                statusFilter === tab.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Daftar Barang Saya */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="flex gap-4 rounded-2xl border bg-card p-4 shadow-sm"
              >
                <Skeleton className="h-28 w-36 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-6 w-28" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed bg-card/50 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-primary">
              <PackagePlus className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold">
              {statusFilter === "ALL"
                ? "Belum ada barang yang kamu jual"
                : `Tidak ada barang berstatus ${statusFilter.toLowerCase()}`}
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Yuk foto barang bekas kos atau buku kuliahmu yang masih bagus dan tayangkan di LapakUnimal!
            </p>
            {statusFilter === "ALL" && (
              <Button
                className="mt-5 gap-2"
                onClick={() => {
                  setEditingItem(null);
                  setFormOpen(true);
                }}
              >
                <PackagePlus className="h-4 w-4" />
                Jual Barang Pertama
              </Button>
            )}
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row"
                >
                  <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-44">
                    <img
                      src={item.foto}
                      alt={item.nama_barang}
                      className={cn(
                        "h-full w-full object-cover transition",
                        item.status === "TERJUAL" && "grayscale opacity-75"
                      )}
                    />
                    <span
                      className={cn(
                        "absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm",
                        item.status === "TERSEDIA"
                          ? "bg-emerald-600"
                          : "bg-rose-600"
                      )}
                    >
                      {item.status === "TERSEDIA" ? "TERSEDIA" : "TERJUAL"}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary" className="gap-1 text-[11px]">
                          <Tag className="h-3 w-3 text-primary" />
                          {item.category.nama_kategori}
                        </Badge>
                        <Badge
                          variant={getKondisiBadgeVariant(item.kondisi)}
                          className="text-[11px]"
                        >
                          {KONDISI_LABELS[item.kondisi]}
                        </Badge>
                        <Badge variant="outline" className="gap-1 text-[11px]">
                          <MapPin className="h-3 w-3 text-primary" />
                          {LOKASI_KAMPUS_LABELS[item.lokasi_kampus]}
                        </Badge>
                      </div>

                      <Link
                        href={`/items/${item.id}`}
                        className="inline-flex items-center gap-1.5 text-base font-bold leading-snug hover:text-primary"
                      >
                        <span className="line-clamp-1">{item.nama_barang}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      </Link>

                      <p className="mt-1 text-lg font-extrabold text-primary">
                        {formatRupiah(item.harga)}
                      </p>
                    </div>

                    {/* Baris Aksi Cepat */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          item.status === "TERSEDIA" ? "secondary" : "default"
                        }
                        disabled={togglingId === item.id}
                        onClick={() => handleToggleStatus(item)}
                        className="gap-1.5 text-xs"
                      >
                        {togglingId === item.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : item.status === "TERSEDIA" ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" />
                        )}
                        {item.status === "TERSEDIA"
                          ? "Tandai Terjual"
                          : "Aktifkan Tersedia"}
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingItem(item);
                          setFormOpen(true);
                        }}
                        className="gap-1.5 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setDeletingItem(item)}
                        className="ml-auto gap-1.5 border-destructive/30 text-xs text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      <Footer />

      {/* Modal Tambah / Edit Barang */}
      <ItemFormModal
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingItem(null);
        }}
        categories={categories}
        initialItem={editingItem}
        onSaved={handleItemSaved}
      />

      {/* Dialog Konfirmasi Hapus */}
      <AlertDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!open && !deletingLoading) setDeletingItem(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogTitle>Hapus Barang dari LapakUnimal?</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah kamu yakin ingin menghapus{" "}
            <strong className="text-foreground">
              {deletingItem?.nama_barang}
            </strong>
            ? Tindakan ini bersifat permanen dan tidak dapat dibatalkan.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingLoading}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deletingLoading}
              onClick={(e) => {
                e.preventDefault();
                handleConfirmDelete();
              }}
              className="gap-2"
            >
              {deletingLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                "Ya, Hapus Barang"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
