export type KondisiType = "SEPERTI_BARU" | "BEKAS_BAIK" | "LAYAK_PAKAI";
export type LokasiKampusType = "BUKIT_INDAH" | "REULEUT" | "CUNDA" | "UTEUNKOT";
export type StatusBarangType = "TERSEDIA" | "TERJUAL";

export interface CategoryOption {
  id: number;
  nama_kategori: string;
}

export interface SellerInfo {
  id: number;
  nim: string;
  nama: string;
  fakultas: string;
  no_wa: string;
}

export interface CatalogItem {
  id: number;
  user_id: number;
  category_id: number;
  nama_barang: string;
  harga: number;
  kondisi: KondisiType;
  lokasi_kampus: LokasiKampusType;
  deskripsi: string;
  foto: string;
  status: StatusBarangType;
  created_at: string;
  user: SellerInfo;
  category: CategoryOption;
}
