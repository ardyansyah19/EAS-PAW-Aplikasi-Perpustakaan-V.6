<script lang="ts">
  // Ikon garis sederhana (inline SVG, tanpa pustaka luar agar tetap jalan offline di APK).
  let { nama, ukuran = 22 }: { nama: string; ukuran?: number } = $props();

  const jalur: Record<string, string> = {
    home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    buku: '<path d="M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h12"/>',
    anggota: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.2.7 3.5 2.6 3.5 6"/>',
    pinjam: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    riwayat: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    masuk: '<path d="M10 17l5-5-5-5M15 12H3M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"/>',
    daftar: '<circle cx="10" cy="8" r="4"/><path d="M2 21c0-4 3.6-7 8-7M18 8v6M15 11h6"/>',
    keluar: '<path d="M14 17l5-5-5-5M19 12H8M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5"/>',
    tambah: '<path d="M12 5v14M5 12h14"/>',
    cari: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    kamera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  };
</script>

<svg
  width={ukuran}
  height={ukuran}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {@html jalur[nama] ?? ""}
</svg>
