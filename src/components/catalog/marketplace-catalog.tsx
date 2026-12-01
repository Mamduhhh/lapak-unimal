"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Filter,
  MapPin,
  PackageSearch,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  ProductCard,
  ProductCardSkeleton,
} from "@/components/catalog/product-card";
import { QuickViewModal } from "@/components/catalog/quick-view-modal";
import { LOKASI_KAMPUS_LABELS, cn } from "@/lib/utils";
import type {
  CatalogItem,
  CategoryOption,
  LokasiKampusType,
} from "@/types/marketplace";

const CAMPUS_LOCATIONS: { value: "ALL" | LokasiKampusType; label: string }[] = [
  { value: "ALL", label: "Semua Lokasi" },
  { value: "BUKIT_INDAH", label: "Bukit Indah" },
  { value: "REULEUT", label: "Reuleut" },
  { value: "CUNDA", label: "Cunda" },
  { value: "UTEUNKOT", label: "Uteunkot" },
];

export function MarketplaceCatalog() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | "ALL">("ALL");
  const [selectedCampus, setSelectedCampus] = useState<"ALL" | LokasiKampusType>(
    "ALL"
  );

  const [quickViewItem, setQuickViewItem] = useState<CatalogItem | null>(null);

  useEffect(() => {
    let active = true;

    async function loadCatalog() {
      setLoading(true);
      try {
        const [itemsRes, catRes] = await Promise.all([
          fetch("/api/items", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);

        if (active && itemsRes.ok) {
          const itemsData = await itemsRes.json();
          setItems(itemsData.items ?? []);
        }

        if (active && catRes.ok) {
          const catData = await catRes.json();
          setCategories(catData.categories ?? []);
        }
      } catch (err) {
        console.error("Failed to fetch catalog:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (item.status !== "TERSEDIA") return false;

      if (selectedCategory !== "ALL" && item.category_id !== selectedCategory) {
        return false;
      }

      if (selectedCampus !== "ALL" && item.lokasi_kampus !== selectedCampus) {
        return false;
      }

      if (q) {
        const matchTitle = item.nama_barang.toLowerCase().includes(q);
        const matchDesc = item.deskripsi.toLowerCase().includes(q);
        const matchCat = item.category.nama_kategori.toLowerCase().includes(q);
        const matchSeller = item.user.nama.toLowerCase().includes(q);
        return matchTitle || matchDesc || matchCat || matchSeller;
      }

      return true;
    });
  }, [items, searchQuery, selectedCategory, selectedCampus]);

  const hasActiveFilter =
    searchQuery.trim() !== "" ||
    selectedCategory !== "ALL" ||
    selectedCampus !== "ALL";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setSelectedCampus("ALL");
  };

  return (
    <>
      {/* Hero Section Ringkas */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-emerald-600/10 via-emerald-500/5 to-background py-10 md:py-14">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[680px] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="container relative">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mx-auto max-w-2xl text-center"
          >
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Jual Beli Hemat Sesama Mahasiswa Unimal
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Temukan Barang Kos & Kuliah{" "}
              <span className="text-primary">Siap Pakai</span>
            </h1>

            <p className="mt-2.5 text-sm text-muted-foreground sm:text-base">
              Dari buku diktat, kalkulator, kipas angin, hingga meja belajar.
              Langsung COD aman di Bukit Indah, Reuleut, Cunda, atau Uteunkot.
            </p>

            {/* Search Bar Utama */}
            <div className="relative mx-auto mt-6 max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kipas angin, buku kalkulus, meja belajar..."
                className="h-12 rounded-2xl border-emerald-600/25 bg-card pl-12 pr-11 text-sm shadow-lg focus-visible:ring-primary sm:text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Bersihkan pencarian"
                  className="absolute right-3.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Filter Bar & Katalog */}
      <section className="container py-8 md:py-10">
        <div className="mb-6 space-y-4 rounded-2xl border bg-card p-4 shadow-sm">
          {/* Baris Filter Kategori */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Tag className="h-3.5 w-3.5 text-primary" />
              Kategori
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                  selectedCategory === "ALL"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                Semua Kategori
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                    selectedCategory === cat.id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  {cat.nama_kategori}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-border" />

          {/* Baris Filter Lokasi Kampus */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              Lokasi Kampus
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CAMPUS_LOCATIONS.map((loc) => (
                <button
                  key={loc.value}
                  type="button"
                  onClick={() => setSelectedCampus(loc.value)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all",
                    selectedCampus === loc.value
                      ? "bg-emerald-700 text-white dark:bg-emerald-500 dark:text-emerald-950 shadow-sm"
                      : "border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  {loc.value !== "ALL" && <MapPin className="h-3 w-3" />}
                  {loc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Status Bar Hasil Pencarian */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Filter className="h-4 w-4 text-primary" />
            {loading ? (
              <span>Memuat daftar barang tersedia...</span>
            ) : (
              <span>
                Menampilkan{" "}
                <strong className="font-bold text-foreground">
                  {filteredItems.length}
                </strong>{" "}
                barang tersedia
                {selectedCampus !== "ALL" &&
                  ` di sekitar Kampus ${LOKASI_KAMPUS_LABELS[selectedCampus]}`}
              </span>
            )}
          </p>

          {hasActiveFilter && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-8 gap-1.5 text-xs text-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filter
            </Button>
          )}
        </div>

        {/* Grid Katalog atau Skeleton Loading */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card/60 px-6 py-16 text-center"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-primary">
              <PackageSearch className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold">
              Barang tidak ditemukan
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Belum ada barang berstatus tersedia yang cocok dengan kata kunci atau filter lokasi kampus yang dipilih.
            </p>
            {hasActiveFilter && (
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="mt-5 gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Tampilkan Semua Barang
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, idx) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  index={idx}
                  onQuickView={(chosen) => setQuickViewItem(chosen)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* Modal Quick View */}
      <QuickViewModal
        item={quickViewItem}
        open={Boolean(quickViewItem)}
        onOpenChange={(open) => {
          if (!open) setQuickViewItem(null);
        }}
      />
    </>
  );
}
