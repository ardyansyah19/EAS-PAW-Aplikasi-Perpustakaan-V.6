<script lang="ts">
  import { onMount } from "svelte";
  import { apiPeminjaman, pesanDari } from "$lib/api";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import PeminjamanTabel from "$lib/components/PeminjamanTabel.svelte";
  import Skeleton from "$lib/components/Skeleton.svelte";
  import type { Peminjaman } from "$lib/types";
  import { formatRupiah } from "$lib/utils/format";

  let daftar = $state<Peminjaman[]>([]);
  let memuat = $state(true);
  let pesanGalat = $state("");

  const aktif = $derived(daftar.filter((p) => p.status === "dipinjam").length);
  const terlambat = $derived(daftar.filter((p) => p.status === "dipinjam" && p.terlambat).length);
  const totalDenda = $derived(
    daftar.reduce((jml, p) => jml + (p.status === "dikembalikan" ? p.denda : p.terlambat ? p.dendaBerjalan : 0), 0),
  );

  async function muat() {
    memuat = true;
    pesanGalat = "";
    try {
      // Server menyaring berdasarkan token; tidak ada anggotaId yang dikirim.
      const p = await apiPeminjaman.list();
      daftar = [...p].sort((x, y) => y.id - x.id);
    } catch (e) {
      pesanGalat = pesanDari(e);
    } finally {
      memuat = false;
    }
  }
  onMount(muat);
</script>

<svelte:head><title>Riwayat Peminjaman · Perpustakaan</title></svelte:head>

<div class="judul-halaman"><h1>Riwayat Peminjaman Saya</h1></div>

{#if memuat}
  <Skeleton jumlah={4} />
{:else if pesanGalat}
  <div class="galat" role="alert">
    {pesanGalat}
    <div><button type="button" class="btn" onclick={muat}>Coba lagi</button></div>
  </div>
{:else if daftar.length === 0}
  <EmptyState judul="Belum ada riwayat" pesan="Anda belum pernah meminjam buku. Peminjaman dicatat oleh petugas.">
    <a class="btn btn-primer" href="/buku">Lihat katalog</a>
  </EmptyState>
{:else}
  <div class="ringkas">
    <div class="kartu"><strong>{aktif}</strong><span class="redup">Sedang dipinjam</span></div>
    <div class="kartu"><strong class:bahaya={terlambat > 0}>{terlambat}</strong><span class="redup">Terlambat</span></div>
    <div class="kartu"><strong>{formatRupiah(totalDenda)}</strong><span class="redup">Total denda</span></div>
  </div>
  <PeminjamanTabel {daftar} tampilAnggota={false} />
{/if}

<style>
  .ringkas { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.6rem; margin-bottom: 1rem; }
  .ringkas .kartu { display: flex; flex-direction: column; padding: 0.75rem; }
  .ringkas strong { font-size: 1.25rem; }
  .ringkas span { font-size: 0.8rem; }
  .bahaya { color: var(--bahaya); }
</style>
