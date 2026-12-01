"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, GraduationCap, MapPin, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatRupiah,
  KONDISI_LABELS,
  LOKASI_KAMPUS_LABELS,
} from "@/lib/utils";
import type { CatalogItem, KondisiType } from "@/types/marketplace";

export function getKondisiBadgeVariant(
  kondisi: KondisiType
): "emerald" | "sky" | "amber" {
  if (kondisi === "SEPERTI_BARU") return "emerald";
  if (kondisi === "BEKAS_BAIK") return "sky";
  return "amber";
}

interface ProductCardProps {
  item: CatalogItem;
  index?: number;
  onQuickView: (item: CatalogItem) => void;
}

export function ProductCard({ item, index = 0, onQuickView }: ProductCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.04, 0.24),
        ease: "easeOut",
      }}
      whileHover={{ y: -5 }}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-xl hover:border-emerald-500/40"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Link href={`/items/${item.id}`} className="block h-full w-full">
          <img
            src={item.foto}
            alt={item.nama_barang}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-sm backdrop-blur-sm">
            <Tag className="h-3 w-3 text-primary" />
            {item.category.nama_kategori}
          </span>
        </div>

        <div className="absolute bottom-3 right-3 opacity-95 sm:opacity-0 sm:translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => onQuickView(item)}
            className="gap-1.5 rounded-full bg-background/95 text-foreground shadow-md backdrop-blur-sm hover:bg-emerald-600 hover:text-white"
          >
            <Eye className="h-3.5 w-3.5" />
            Quick View
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
          <Badge variant={getKondisiBadgeVariant(item.kondisi)}>
            {KONDISI_LABELS[item.kondisi] ?? item.kondisi}
          </Badge>
          <Badge variant="outline" className="gap-1 font-medium text-muted-foreground">
            <MapPin className="h-3 w-3 text-primary" />
            {LOKASI_KAMPUS_LABELS[item.lokasi_kampus] ?? item.lokasi_kampus}
          </Badge>
        </div>

        <Link
          href={`/items/${item.id}`}
          className="line-clamp-2 text-base font-bold leading-snug tracking-tight transition-colors group-hover:text-primary"
        >
          {item.nama_barang}
        </Link>

        <p className="mt-2 text-lg font-extrabold text-primary">
          {formatRupiah(item.harga)}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-foreground/90">
                {item.user.nama}
              </p>
              <p className="inline-flex items-center gap-1 truncate text-[11px]">
                <GraduationCap className="h-3 w-3 shrink-0 text-primary" />
                <span className="truncate">{item.user.fakultas}</span>
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onQuickView(item)}
              className="h-8 shrink-0 px-2.5 text-xs sm:hidden"
            >
              Quick View
            </Button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border bg-card p-0 shadow-sm">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-6 w-28" />
        <div className="border-t pt-3 space-y-1.5">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
    </div>
  );
}
