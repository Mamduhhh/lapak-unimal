"use client";

import React from "react";
import Link from "next/link";
import {
  ExternalLink,
  GraduationCap,
  MapPin,
  MessageCircle,
  Tag,
  UserCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatRupiah,
  formatWhatsAppUrl,
  KONDISI_LABELS,
  LOKASI_KAMPUS_LABELS,
} from "@/lib/utils";
import { getKondisiBadgeVariant } from "@/components/catalog/product-card";
import type { CatalogItem } from "@/types/marketplace";

interface QuickViewModalProps {
  item: CatalogItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickViewModal({
  item,
  open,
  onOpenChange,
}: QuickViewModalProps) {
  if (!item) return null;

  const waUrl = formatWhatsAppUrl(item.user.no_wa, item.nama_barang);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[360px] bg-muted">
            <img
              src={item.foto}
              alt={item.nama_barang}
              className="h-full w-full object-cover"
            />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm">
              <Tag className="h-3.5 w-3.5 text-primary" />
              {item.category.nama_kategori}
            </span>
          </div>

          <div className="flex flex-col justify-between p-6">
            <div>
              <DialogHeader className="mb-3">
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <Badge variant={getKondisiBadgeVariant(item.kondisi)}>
                    {KONDISI_LABELS[item.kondisi] ?? item.kondisi}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <MapPin className="h-3 w-3 text-primary" />
                    Kampus {LOKASI_KAMPUS_LABELS[item.lokasi_kampus] ?? item.lokasi_kampus}
                  </Badge>
                </div>

                <DialogTitle className="text-xl leading-snug">
                  {item.nama_barang}
                </DialogTitle>
                <DialogDescription className="pt-1 text-2xl font-extrabold text-primary">
                  {formatRupiah(item.harga)}
                </DialogDescription>
              </DialogHeader>

              <p className="line-clamp-5 text-sm leading-relaxed text-muted-foreground">
                {item.deskripsi}
              </p>

              <div className="mt-5 rounded-xl border bg-muted/40 p-3.5">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Informasi Penjual
                </p>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
                    {item.user.nama.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-bold text-foreground">
                      {item.user.nama}
                      <UserCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
                    </p>
                    <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <GraduationCap className="h-3.5 w-3.5 shrink-0 text-primary" />
                      {item.user.fakultas}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <Button asChild size="lg" className="w-full gap-2">
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-5 w-5" />
                  Hubungi via WhatsApp
                </a>
              </Button>

              <Button
                asChild
                variant="outline"
                className="w-full gap-2"
                onClick={() => onOpenChange(false)}
              >
                <Link href={`/items/${item.id}`}>
                  <ExternalLink className="h-4 w-4" />
                  Buka Halaman Detail Penuh
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
