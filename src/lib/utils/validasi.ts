// Validasi sisi klien (UX). Aturan diselaraskan dengan server (docs/03 bagian 3.5 / Zod).
// Server tetap memvalidasi ulang. Hasil: objek { namaField: pesan }, kosong bila valid.

export type Galat = Record<string, string>;

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POLA_SAMPUL = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const BATAS_SAMPUL = 4_000_000;

function teks(g: Galat, field: string, label: string, nilai: string, min: number, max: number) {
  const v = nilai.trim();
  if (v.length === 0) g[field] = `${label} wajib diisi`;
  else if (v.length < min) g[field] = `${label} minimal ${min} karakter`;
  else if (v.length > max) g[field] = `${label} maksimal ${max} karakter`;
}

function email(g: Galat, nilai: string) {
  const v = nilai.trim();
  if (!v) g.email = "Email wajib diisi";
  else if (v.length > 150) g.email = "Email maksimal 150 karakter";
  else if (!POLA_EMAIL.test(v)) g.email = "Format email tidak valid";
}

function password(g: Galat, nilai: string, wajib: boolean) {
  if (!nilai) {
    if (wajib) g.password = "Password wajib diisi";
    return;
  }
  if (nilai.length < 8) g.password = "Password minimal 8 karakter";
  else if (nilai.length > 72) g.password = "Password maksimal 72 karakter";
}

function nim(g: Galat, nilai: string | null | undefined) {
  if ((nilai ?? "").trim().length > 20) g.nim = "NIM maksimal 20 karakter";
}

export const adaGalat = (g: Galat) => Object.keys(g).length > 0;

export function validasiLogin(f: { email: string; password: string }): Galat {
  const g: Galat = {};
  email(g, f.email);
  if (!f.password) g.password = "Password wajib diisi";
  return g;
}

export function validasiRegister(f: {
  nama: string;
  email: string;
  password: string;
  konfirmasi: string;
  nim: string;
}): Galat {
  const g: Galat = {};
  teks(g, "nama", "Nama", f.nama, 3, 100);
  email(g, f.email);
  password(g, f.password, true);
  if (!g.password && f.konfirmasi !== f.password) g.konfirmasi = "Konfirmasi password tidak sama";
  nim(g, f.nim);
  return g;
}

export function validasiBuku(f: {
  judul: string;
  penulis: string;
  isbn: string;
  kategori: string;
  stok: string | number;
  sampul?: string | null;
}): Galat {
  const g: Galat = {};
  teks(g, "judul", "Judul", f.judul, 1, 200);
  teks(g, "penulis", "Penulis", f.penulis, 1, 150);
  teks(g, "isbn", "ISBN", f.isbn, 1, 20);
  teks(g, "kategori", "Kategori", f.kategori, 1, 60);
  const mentah = String(f.stok).trim();
  const stok = Number(mentah);
  if (mentah === "" || Number.isNaN(stok)) g.stok = "Stok harus berupa angka";
  else if (!Number.isInteger(stok)) g.stok = "Stok harus bilangan bulat";
  else if (stok < 0) g.stok = "Stok tidak boleh negatif";
  else if (stok > 100000) g.stok = "Stok terlalu besar (maksimal 100000)";
  if (f.sampul) {
    if (!POLA_SAMPUL.test(f.sampul)) g.sampul = "Sampul harus berupa gambar (JPEG, PNG, atau WebP)";
    else if (f.sampul.length > BATAS_SAMPUL) g.sampul = "Ukuran sampul terlalu besar";
  }
  return g;
}

export function validasiAnggota(
  f: { nama: string; email: string; password: string; nim: string; role: string },
  sedangEdit: boolean,
): Galat {
  const g: Galat = {};
  teks(g, "nama", "Nama", f.nama, 3, 100);
  email(g, f.email);
  password(g, f.password, !sedangEdit);
  nim(g, f.nim);
  if (f.role !== "admin" && f.role !== "mahasiswa") g.role = "Role harus admin atau mahasiswa";
  return g;
}

export function validasiPeminjaman(f: { anggotaId: string | number; bukuId: string | number; tanggalPinjam: string }): Galat {
  const g: Galat = {};
  if (!f.anggotaId) g.anggotaId = "Anggota wajib dipilih";
  if (!f.bukuId) g.bukuId = "Buku wajib dipilih";
  if (f.tanggalPinjam && !/^\d{4}-\d{2}-\d{2}$/.test(f.tanggalPinjam)) g.tanggalPinjam = "Format tanggal harus YYYY-MM-DD";
  return g;
}

export function validasiProfil(f: { nama: string; nim: string }): Galat {
  const g: Galat = {};
  teks(g, "nama", "Nama", f.nama, 3, 100);
  nim(g, f.nim);
  return g;
}

/** Ubah errors dari server [{field, message}] menjadi objek per field. */
export function galatDariServer(errors: { field: string; message: string }[]): Galat {
  const g: Galat = {};
  for (const e of errors) if (!g[e.field]) g[e.field] = e.message;
  return g;
}
