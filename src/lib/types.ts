// Tipe data sesuai kontrak API (docs/03). Tanggal berupa string "YYYY-MM-DD".

export type Role = "admin" | "mahasiswa";

export interface Anggota {
  id: number;
  nama: string;
  email: string;
  role: Role;
  nim: string | null;
  createdAt: string;
}

export interface Buku {
  id: number;
  judul: string;
  penulis: string;
  isbn: string;
  kategori: string;
  stok: number;
  sampul: string | null;
  createdAt: string;
}

export type StatusPinjam = "dipinjam" | "dikembalikan";

export interface Peminjaman {
  id: number;
  anggotaId: number;
  bukuId: number;
  anggota: { id: number; nama: string };
  buku: { id: number; judul: string };
  tanggalPinjam: string;
  tanggalJatuhTempo: string;
  tanggalKembali: string | null;
  status: StatusPinjam;
  denda: number;
  terlambat: boolean;
  dendaBerjalan: number;
}

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FieldError {
  field: string;
  message: string;
}

/** Bentuk envelope respons server (sukses maupun galat). */
export interface Envelope<T> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: Meta;
  errors?: FieldError[];
}

export interface LoginData {
  token: string;
  anggota: Anggota;
}

export interface BukuPopuler {
  id: number;
  judul: string;
  penulis: string;
  totalDipinjam: number;
}

export interface Ringkasan {
  totalBuku: number;
  totalAnggota: number;
  peminjamanAktif: number;
  terlambat: number;
  bukuPopuler: BukuPopuler[];
}

// ---- Input (body permintaan) ----
export interface RegisterInput {
  nama: string;
  email: string;
  password: string;
  nim?: string;
}

export interface BukuInput {
  judul: string;
  penulis: string;
  isbn: string;
  kategori: string;
  stok: number;
  /** tidak dikirim = tetap; null = hapus; string = ganti (hanya PUT) */
  sampul?: string | null;
}

export interface AnggotaInput {
  nama: string;
  email: string;
  nim?: string | null;
  role: Role;
  /** wajib saat tambah; kosong saat ubah = tidak diganti */
  password?: string;
}

export interface PeminjamanInput {
  anggotaId: number;
  bukuId: number;
  tanggalPinjam?: string;
}

export interface BukuQuery {
  q?: string;
  kategori?: string;
  tersedia?: boolean;
  page?: number;
  limit?: number;
  sort?: "id" | "judul" | "penulis" | "stok";
  order?: "asc" | "desc";
}
