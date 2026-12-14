# Frontend · Perpustakaan Universitas (Tugas 4 dan 5)

SvelteKit 2 + Svelte 5 (runes), mode SPA dengan `adapter-static`, dibungkus menjadi APK dengan Capacitor.

> **Status:** Fase 5-7 selesai dan teruji di web (lihat `docs/05`). Proyek Android (`android/`) sudah dibuat dan
> tersinkron, tetapi **APK belum dibuild/diuji** (butuh Android SDK di mesin pemilik).

## Cara Menjalankan (teruji)

```bash
cd frontend
npm install
# .env dibuat otomatis dari .env.example (skrip scripts/pastikan-env.mjs); ubah PUBLIC_API_URL bila perlu
npm run dev                 # http://localhost:5173  (backend harus berjalan)
# atau hasil produksi:
npm run build && npx serve -s build -l 4173
npm run check               # svelte-check: harus 0 galat
```

Versi terkunci: SvelteKit 2.70.4, Svelte 5.60.2, Vite 8.4.2, **TypeScript 6.0.3** (TS 7 belum didukung SvelteKit 2),
**Capacitor 8.7.1** (Capacitor 9 butuh Node 24; versi 8 butuh Node 22+).

## Paket

`@sveltejs/kit`, `svelte`, `vite`, `@sveltejs/adapter-static`, `@sveltejs/vite-plugin-svelte`, `typescript`, `@capacitor/core`, `@capacitor/android`, `@capacitor/camera`, `@capacitor/cli` (dev).

## Variabel Lingkungan

| Variabel | Fungsi | Contoh |
|---|---|---|
| `PUBLIC_API_URL` | alamat dasar API (**disisipkan saat build**) | `http://localhost:3000/api` |

Untuk APK, nilainya harus alamat yang terjangkau dari ponsel (lihat `docs/07-panduan-capacitor-apk.md`). Ubah `.env` → **build ulang**. Alternatif tanpa build ulang: layar Masuk > **Pengaturan server** (alamat tersimpan di perangkat dan menimpa nilai bawaan).

## Konfigurasi Wajib (dari Bab 11)

- `svelte.config.js`: `adapter({ fallback: "index.html" })`
- `src/routes/+layout.ts`: `prerender = false` (pertimbangkan juga `ssr = false`)
- `capacitor.config.ts`: `webDir: "build"`, pengaturan `androidScheme` dan `cleartext` sesuai mode API

## Peta Rute

| Rute | Akses | File |
|---|---|---|
| `/` | publik | `routes/+page.svelte` |
| `/login`, `/register` | publik | `routes/login`, `routes/register` |
| `/buku` | publik (K-1); aksi kelola hanya admin | `routes/buku/+page.svelte` + `+page.ts` |
| `/buku/[id]` | publik | `routes/buku/[id]/` |
| `/anggota` | **admin** | `routes/anggota/` |
| `/peminjaman` | **admin** | `routes/peminjaman/` |
| `/riwayat` | **mahasiswa** (milik sendiri) | `routes/riwayat/` |
| `/dashboard` | **admin** | `routes/dashboard/` |
| `/profil` | login | `routes/profil/` |

Guard dipusatkan di `lib/guards.ts` (guard login dan guard peran) lalu dipakai pada `+page.ts` tiap rute terproteksi, agar tidak menyalin kode di setiap file. Guard hanya mengatur tampilan; keamanan tetap di server.

## Peran Setiap File

| File | Peran |
|---|---|
| `src/app.html` | kerangka HTML, meta viewport (`viewport-fit=cover` untuk ponsel) |
| `src/app.css` | gaya global: variabel warna, mode gelap, kelas `sukses`/`galat`, target sentuh |
| `src/app.d.ts` | tipe global SvelteKit |
| `src/lib/api.ts` | `ApiError`, `request()`, fungsi per operasi (buku, anggota, peminjaman, auth, dashboard) |
| `src/lib/auth.svelte.ts` | state global `auth` (`$state`), `login`, `logout`, `sudahLogin`, penyimpanan token di localStorage |
| `src/lib/guards.ts` | guard login/peran untuk `+page.ts` |
| `src/lib/types.ts` | tipe `Buku`, `Anggota`, `Peminjaman`, `Envelope`, dll |
| `src/lib/utils/format.ts` | format tanggal dan rupiah |
| `src/lib/utils/validasi.ts` | validasi form sisi klien |
| `src/lib/stores/toast.svelte.ts` | state notifikasi |
| `src/lib/native/kamera.ts` | pembungkus plugin kamera (izin, ambil foto, penolakan) |
| `components/Navbar.svelte` | header desktop, menu per peran |
| `components/BottomNav.svelte` | navigasi bawah untuk ponsel |
| `components/BookCard.svelte` | kartu buku (props) |
| `components/BookForm.svelte` | form buku, satu form dua mode (tambah/ubah) |
| `components/AnggotaForm.svelte` | form anggota |
| `components/PeminjamanForm.svelte` | form peminjaman |
| `components/SearchBar.svelte` | kolom pencarian |
| `components/StatusBadge.svelte` | badge Tersedia / Habis / Terlambat |
| `components/Toast.svelte` | tampilan notifikasi |
| `components/ConfirmDialog.svelte` | konfirmasi sebelum hapus |
| `components/Skeleton.svelte` | placeholder saat memuat |
| `components/EmptyState.svelte` | tampilan data kosong |
| `components/Pagination.svelte` | pagination (nilai tambah) |
| `components/FormError.svelte` | daftar galat validasi |
| `components/CameraButton.svelte` | tombol ambil foto sampul |
| `routes/+layout.svelte` | kerangka bersama, menu per status login dan peran, toast |
| `routes/+layout.ts` | `prerender = false` |
| `routes/+error.svelte` | halaman galat |

## Daftar Periksa Detail Implementasi

- [ ] Setiap halaman data punya tiga kondisi: memuat, galat, siap
- [ ] Setiap aksi: kosongkan pesan lama di awal, `disabled` selama pengiriman, `finally` memulihkan status
- [ ] `request()` menangani 401 (token kedaluwarsa): logout otomatis dan arahkan ke login
- [ ] Guard peran, bukan hanya guard login
- [ ] Tombol kelola buku tidak tampil bagi mahasiswa
- [ ] `{#each}` selalu memakai key
- [ ] Konfirmasi sebelum hapus
- [ ] Foto kamera diperkecil sebelum dikirim; izin ditolak ditangani
- [ ] Tidak ada scroll horizontal di lebar ponsel; tombol minimal 44px
- [ ] Tombol Back Android berperilaku wajar
- [ ] Tidak memakai `localStorage` di server (`browser` dari `$app/environment`)
