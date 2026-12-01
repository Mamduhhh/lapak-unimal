"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  GraduationCap,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getKondisiBadgeVariant } from "@/components/catalog/product-card";
import {
  formatRupiah,
  formatWhatsAppUrl,
  KONDISI_LABELS,
  LOKASI_KAMPUS_LABELS,
} from "@/lib/utils";
import type { CatalogItem } from "@/types/marketplace";

export function ItemDetailClient({ item }: { item: CatalogItem }) {
  const waUrl = formatWhatsAppUrl(item.user.no_wa, item.nama_barang);
  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(item.created_at));

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Tautan barang berhasil disalin ke clipboard!");
    } catch {
      toast.info("Silakan salin URL dari bilah alamat browser.");
    }
  };

  return (
    <div className="container py-8 md:py-12">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog Beranda
        </Link>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleShare}
          className="gap-1.5"
        >
          <Share2 className="h-4 w-4" />
          Bagikan
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Foto Barang */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-3xl border bg-card shadow-sm">
            <div className="aspect-[4/3] w-full bg-muted">
              <img
                src={item.foto}
                alt={item.nama_barang}
                className="h-full w-full object-cover"
              />
            </div>

            {item.status === "TERJUAL" && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
                <span className="rounded-2xl border-2 border-white px-6 py-2 text-xl font-extrabold uppercase tracking-widest text-white">
                  Sudah Terjual
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Informasi Detail & Penjual */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Tag className="h-3 w-3 text-primary" />
                {item.category.nama_kategori}
              </Badge>
              <Badge variant={getKondisiBadgeVariant(item.kondisi)}>
                {KONDISI_LABELS[item.kondisi] ?? item.kondisi}
              </Badge>
              <Badge variant="outline" className="gap-1">
                <MapPin className="h-3 w-3 text-primary" />
                Kampus {LOKASI_KAMPUS_LABELS[item.lokasi_kampus] ?? item.lokasi_kampus}
              </Badge>
              <Badge
                variant={item.status === "TERSEDIA" ? "emerald" : "destructive"}
              >
                {item.status === "TERSEDIA" ? "Tersedia" : "Terjual"}
              </Badge>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {item.nama_barang}
            </h1>

            <p className="text-3xl font-black text-primary">
              {formatRupiah(item.harga)}
            </p>

            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              Ditayangkan pada {formattedDate}
            </p>
          </div>

          <Card>
            <CardContent className="p-5 space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Deskripsi Barang
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {item.deskripsi}
              </p>
            </CardContent>
          </Card>

          {/* Kartu Info Penjual */}
          <Card className="border-emerald-500/25 bg-emerald-500/[0.03]">
            <CardContent className="p-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Penjual Mahasiswa Unimal
              </p>
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-lg font-bold text-white shadow-sm">
                  {item.user.nama.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-base font-bold">
                    <span className="truncate">{item.user.nama}</span>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <GraduationCap className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{item.user.fakultas}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    NIM: {item.user.nim}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                {item.status === "TERSEDIA" ? (
                  <Button asChild size="lg" className="w-full gap-2 shadow-md">
                    <a href={waUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-5 w-5" />
                      Hubungi via WhatsApp
                    </a>
                  </Button>
                ) : (
                  <Button size="lg" disabled className="w-full">
                    Barang Ini Sudah Terjual
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex items-start gap-2.5 rounded-xl border bg-muted/40 p-3.5 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>
              <strong>Tips COD Aman:</strong> Utamakan bertemu langsung di area ramai
              sekitar kampus ({LOKASI_KAMPUS_LABELS[item.lokasi_kampus]}) dan cek kondisi
              fisik barang sebelum membayar.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
