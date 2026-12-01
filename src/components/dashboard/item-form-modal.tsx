"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Save, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  cn,
  formatRupiah,
  KONDISI_LABELS,
  LOKASI_KAMPUS_LABELS,
} from "@/lib/utils";
import type {
  CatalogItem,
  CategoryOption,
  KondisiType,
  LokasiKampusType,
} from "@/types/marketplace";

interface ItemFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryOption[];
  initialItem?: CatalogItem | null;
  onSaved: (item: CatalogItem, isEdit: boolean) => void;
}

export function ItemFormModal({
  open,
  onOpenChange,
  categories,
  initialItem,
  onSaved,
}: ItemFormModalProps) {
  const isEdit = Boolean(initialItem);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [namaBarang, setNamaBarang] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [harga, setHarga] = useState<string>("");
  const [kondisi, setKondisi] = useState<KondisiType>("BEKAS_BAIK");
  const [lokasiKampus, setLokasiKampus] =
    useState<LokasiKampusType>("BUKIT_INDAH");
  const [deskripsi, setDeskripsi] = useState("");
  const [fotoUrl, setFotoUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  const [isDragging, setIsDragging] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (initialItem) {
        setNamaBarang(initialItem.nama_barang);
        setCategoryId(String(initialItem.category_id));
        setHarga(String(initialItem.harga));
        setKondisi(initialItem.kondisi);
        setLokasiKampus(initialItem.lokasi_kampus);
        setDeskripsi(initialItem.deskripsi);
        setFotoUrl(initialItem.foto);
        setPreviewUrl(initialItem.foto);
      } else {
        setNamaBarang("");
        setCategoryId(categories[0] ? String(categories[0].id) : "");
        setHarga("");
        setKondisi("BEKAS_BAIK");
        setLokasiKampus("BUKIT_INDAH");
        setDeskripsi("");
        setFotoUrl("");
        setPreviewUrl("");
      }
    }
  }, [open, initialItem, categories]);

  const handleFileUpload = async (file: File) => {
    const hasImageExt = /\.(jpe?g|jfif|png|webp|gif|svg|avif)$/i.test(file.name);
    if (!file.type.startsWith("image/") && !hasImageExt) {
      toast.error("Mohon pilih file berformat gambar (JPG, PNG, WEBP, SVG).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran gambar maksimal 5 MB.");
      return;
    }

    const localObjectUrl = URL.createObjectURL(file);
    setPreviewUrl(localObjectUrl);
    setUploadingImage(true);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
          "x-file-name": encodeURIComponent(file.name),
        },
        body: file,
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal mengunggah gambar.");
        setPreviewUrl(fotoUrl);
        return;
      }

      setFotoUrl(data.url);
      setPreviewUrl(data.url);
      toast.success("Foto barang berhasil diunggah!");
    } catch {
      toast.error("Gagal menghubungi server saat mengunggah foto.");
      setPreviewUrl(fotoUrl);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      handleFileUpload(droppedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fotoUrl) {
      toast.error("Silakan unggah foto barang terlebih dahulu.");
      return;
    }
    if (!categoryId) {
      toast.error("Silakan pilih kategori barang.");
      return;
    }

    const numericHarga = Number(harga);
    if (Number.isNaN(numericHarga) || numericHarga <= 0) {
      toast.error("Masukkan harga barang yang valid.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isEdit ? `/api/items/${initialItem!.id}` : "/api/items";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_barang: namaBarang,
          category_id: Number(categoryId),
          harga: numericHarga,
          kondisi,
          lokasi_kampus: lokasiKampus,
          deskripsi,
          foto: fotoUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal menyimpan data barang.");
        setSubmitting(false);
        return;
      }

      toast.success(
        isEdit
          ? " Perubahan data barang berhasil disimpan!"
          : "Barang baru berhasil ditayangkan di LapakUnimal!"
      );
      onSaved(data.item, isEdit);
      onOpenChange(false);
    } catch {
      toast.error("Terjadi gangguan koneksi ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Informasi Barang" : "Tambah Barang Jualan Baru"}
          </DialogTitle>
          <DialogDescription>
            Unggah foto terbaik dan isi detail kondisi barang agar cepat dilirik sesama mahasiswa Unimal.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Drag and Drop Upload Foto */}
          <div className="space-y-2">
            <Label>Foto Barang</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
            />

            {previewUrl ? (
              <div className="relative overflow-hidden rounded-2xl border bg-muted">
                <div className="aspect-[16/9] w-full">
                  <img
                    src={previewUrl}
                    alt="Pratinjau foto barang"
                    className="h-full w-full object-cover"
                  />
                </div>

                {uploadingImage && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/55 text-white backdrop-blur-sm">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span className="text-xs font-medium">Mengunggah foto...</span>
                  </div>
                )}

                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-1.5 bg-background/95 shadow-md backdrop-blur-sm"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Ganti Foto
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={uploadingImage}
                    onClick={() => {
                      setFotoUrl("");
                      setPreviewUrl("");
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="h-9 w-9 p-0 shadow-md"
                    aria-label="Hapus foto"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition-colors",
                  isDragging
                    ? "border-primary bg-emerald-500/10"
                    : "border-border bg-muted/35 hover:border-primary/60 hover:bg-emerald-500/5"
                )}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-primary">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-semibold text-foreground">
                  Seret & lepas foto barang di sini, atau{" "}
                  <span className="text-primary underline">pilih file</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Mendukung JPG, PNG, WEBP, GIF, atau SVG (Maks. 5 MB)
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="nama_barang">Nama Barang</Label>
            <Input
              id="nama_barang"
              placeholder="Contoh: Kipas Angin Cosmos 16 Inch Mulus"
              value={namaBarang}
              onChange={(e) => setNamaBarang(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Kategori" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={String(cat.id)}>
                      {cat.nama_kategori}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="harga">Harga Jual (Rp)</Label>
              <Input
                id="harga"
                type="number"
                min={1000}
                step={500}
                placeholder="Contoh: 85000"
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
                required
              />
              {harga && Number(harga) > 0 && (
                <p className="text-xs font-medium text-primary">
                  Format tampilan: {formatRupiah(Number(harga))}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Kondisi Fisik</Label>
              <Select
                value={kondisi}
                onValueChange={(val) => setKondisi(val as KondisiType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Kondisi" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(KONDISI_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Lokasi Kampus Terdekat (COD)</Label>
              <Select
                value={lokasiKampus}
                onValueChange={(val) =>
                  setLokasiKampus(val as LokasiKampusType)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Lokasi Kampus" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(LOKASI_KAMPUS_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      Kampus {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deskripsi">Deskripsi Lengkap Barang</Label>
            <Textarea
              id="deskripsi"
              placeholder="Jelaskan lama pemakaian, kelengkapan, alasan jual, dan titik COD yang disukai..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              rows={4}
              required
            />
          </div>

          <div className="flex flex-col-reverse justify-end gap-2 pt-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={submitting || uploadingImage}
              className="gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEdit ? "Simpan Perubahan" : "Tayangkan Barang"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
