// Format tanggal dan rupiah. Tanggal dari server berupa string "YYYY-MM-DD" (tanpa zona waktu):
// SENGAJA dipecah sebagai string, tidak lewat `new Date(...)`, agar tidak selisih sehari.

const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** "2026-12-11" -> "11 Desember 2026". Nilai kosong/tak valid dikembalikan apa adanya ("-" bila kosong). */
export function formatTanggal(s: string | null | undefined): string {
  if (!s) return "-";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (!m) return s;
  const bulan = BULAN[Number(m[2]) - 1];
  if (!bulan) return s;
  return `${Number(m[3])} ${bulan} ${m[1]}`;
}

/** 15000 -> "Rp15.000" */
export function formatRupiah(n: number | null | undefined): string {
  const angka = Math.round(Number(n) || 0);
  const teks = Math.abs(angka).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${angka < 0 ? "-" : ""}Rp${teks}`;
}

/** Hari ini sebagai "YYYY-MM-DD" menurut jam perangkat (bukan UTC). */
export function hariIni(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const BULAN_SINGKAT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** "2026-12-11" -> "11 Des 2026" (untuk tabel agar ringkas). */
export function formatTanggalSingkat(s: string | null | undefined): string {
  if (!s) return "-";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (!m) return s;
  const bulan = BULAN_SINGKAT[Number(m[2]) - 1];
  return bulan ? `${Number(m[3])} ${bulan} ${m[1]}` : s;
}
