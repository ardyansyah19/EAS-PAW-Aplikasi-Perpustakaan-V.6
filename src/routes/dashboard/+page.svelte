<script lang="ts">
  import { onMount } from "svelte";
  import { apiDashboard, pesanDari } from "$lib/api";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import Skeleton from "$lib/components/Skeleton.svelte";
  import type { Ringkasan } from "$lib/types";

  let data = $state<Ringkasan | null>(null);
  let memuat = $state(true);
  let pesanGalat = $state("");

  const kartu = $derived(
    data
      ? [
          { label: "Total buku", nilai: data.totalBuku, href: "/buku" },
          { label: "Total anggota", nilai: data.totalAnggota, href: "/anggota" },
          { label: "Peminjaman aktif", nilai: data.peminjamanAktif, href: "/peminjaman" },
          { label: "Terlambat", nilai: data.terlambat, href: "/peminjaman", bahaya: data.terlambat > 0 },
        ]
      : [],
  );
  const terbanyak = $derived(Math.max(1, ...(data?.bukuPopuler.map((b) => b.totalDipinjam) ?? [1])));

  async function muat() {
    memuat = true;
    pesanGalat = "";
    try {
      data = await apiDashboard.ringkasan();
    } catch (e) {
      pesanGalat = pesanDari(e);
    } finally {
      memuat = false;
    }
  }
  onMount(muat);
</script>

<svelte:head><title>Dashboard · Perpustakaan</title></svelte:head>

<div class="judul-halaman"><h1>Dashboard</h1></div>

{#if memuat}
  <Skeleton jumlah={3} />
{:else if pesanGalat}
  <div class="galat" role="alert">
    {pesanGalat}
    <div><button type="button" class="btn" onclick={muat}>Coba lagi</button></div>
  </div>
{:else if data}
  <div class="angka-grid">
    {#each kartu as k (k.label)}
      <a class="kartu angka" href={k.href}>
        <strong class:bahaya={k.bahaya}>{k.nilai}</strong>
        <span class="redup">{k.label}</span>
      </a>
    {/each}
  </div>

  <section class="kartu">
    <h2>Buku terpopuler</h2>
    {#if data.bukuPopuler.length === 0}
      <EmptyState judul="Belum ada data" pesan="Belum ada peminjaman." />
    {:else}
      <ol>
        {#each data.bukuPopuler as b (b.id)}
          <li>
            <div class="baris-pop">
              <a href="/buku/{b.id}">{b.judul}</a>
              <span class="redup">{b.totalDipinjam}x</span>
            </div>
            <div class="batang" aria-hidden="true"><div style:width="{(b.totalDipinjam / terbanyak) * 100}%"></div></div>
            <small class="redup">{b.penulis}</small>
          </li>
        {/each}
      </ol>
    {/if}
  </section>
{/if}

<style>
  .angka-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.85rem; margin-bottom: 1.25rem; }
  @media (min-width: 768px) { .angka-grid { grid-template-columns: repeat(4, 1fr); } }
  .angka {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    text-decoration: none;
    color: inherit;
    border-top: 3px solid var(--primer);
    transition: transform 160ms ease, box-shadow 160ms ease;
  }
  .angka:hover { transform: translateY(-2px); box-shadow: var(--bayangan-angkat); }
  .angka strong { font-family: var(--font-judul); font-size: 2.15rem; line-height: 1.1; }
  .bahaya { color: var(--bahaya); }
  ol { margin: 0.5rem 0 0; padding-left: 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
  .baris-pop { display: flex; justify-content: space-between; gap: 0.5rem; font-weight: 500; }
  .batang { height: 8px; background: var(--permukaan-hangat); border-radius: 999px; margin: 0.35rem 0; overflow: hidden; }
  .batang div { height: 100%; background: var(--primer); border-radius: 999px; }
</style>
