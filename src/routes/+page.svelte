<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { apiBuku, muatKategori, pesanDari } from "$lib/api";
  import { sudahLogin } from "$lib/auth.svelte";
  import BookCard from "$lib/components/BookCard.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import SearchBar from "$lib/components/SearchBar.svelte";
  import Skeleton from "$lib/components/Skeleton.svelte";
  import type { Buku } from "$lib/types";

  let q = $state("");
  let terbaru = $state<Buku[]>([]);
  let kategori = $state<string[]>([]);
  let memuat = $state(true);
  let pesanGalat = $state("");

  async function muat() {
    memuat = true;
    pesanGalat = "";
    try {
      const [r, k] = await Promise.all([apiBuku.list({ limit: 8, sort: "id", order: "desc" }), muatKategori()]);
      terbaru = r.data;
      kategori = k;
    } catch (e) {
      pesanGalat = pesanDari(e);
    } finally {
      memuat = false;
    }
  }

  onMount(muat);

  function cari(kata: string) {
    goto(kata ? `/buku?q=${encodeURIComponent(kata)}` : "/buku");
  }
</script>

<svelte:head><title>Perpustakaan Universitas</title></svelte:head>

<section class="hero kartu">
  <span class="lencana-hero">Koleksi Akademik</span>
  <h1>Temukan buku yang Anda cari</h1>
  <p class="redup">Jelajahi katalog perpustakaan universitas berdasarkan judul, penulis, atau ISBN.</p>
  <SearchBar bind:nilai={q} besar onkirim={cari} />
  {#if !sudahLogin()}
    <div class="baris ajakan">
      <a class="btn btn-primer" href="/login">Masuk</a>
      <a class="btn" href="/register">Daftar sebagai mahasiswa</a>
    </div>
  {/if}
</section>

{#if memuat}
  <Skeleton jenis="kartu" jumlah={4} />
{:else if pesanGalat}
  <div class="galat" role="alert">
    {pesanGalat}
    <div><button type="button" class="btn" onclick={muat}>Coba lagi</button></div>
  </div>
{:else}
  {#if kategori.length}
    <section>
      <h2>Telusuri kategori</h2>
      <div class="baris kategori">
        {#each kategori as k (k)}
          <a class="chip-kategori" href="/buku?kategori={encodeURIComponent(k)}">{k}</a>
        {/each}
      </div>
    </section>
  {/if}

  <section>
    <div class="judul-halaman">
      <h2>Buku terbaru</h2>
      <a class="lihat-semua" href="/buku">Lihat semua koleksi &rarr;</a>
    </div>
    {#if terbaru.length === 0}
      <EmptyState judul="Belum ada buku" pesan="Katalog masih kosong." />
    {:else}
      <div class="grid-buku">
        {#each terbaru as b (b.id)}
          <BookCard buku={b} />
        {/each}
      </div>
    {/if}
  </section>
{/if}

<style>
  .hero {
    padding: 1.75rem 1.35rem;
    margin-bottom: 1.75rem;
    background: linear-gradient(135deg, var(--permukaan) 0%, var(--permukaan-hangat) 100%);
    border-left: 4px solid var(--primer);
  }
  .lencana-hero {
    display: inline-block;
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--primer);
    background: color-mix(in srgb, var(--primer) 10%, transparent);
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    margin-bottom: 0.65rem;
  }
  .ajakan { margin-top: 1.1rem; }
  .kategori { margin-bottom: 1.75rem; }
  .chip-kategori {
    display: inline-flex;
    align-items: center;
    min-height: 38px;
    padding: 0.35rem 0.95rem;
    font-size: 0.88rem;
    font-weight: 500;
    color: var(--teks);
    background: var(--permukaan);
    border: 1px solid var(--garis);
    border-radius: 999px;
    text-decoration: none;
    transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease, transform 120ms ease;
  }
  .chip-kategori:hover {
    border-color: var(--primer);
    background: var(--primer);
    color: var(--primer-teks);
    transform: translateY(-1px);
  }
  .lihat-semua {
    font-size: 0.92rem;
    font-weight: 600;
    text-decoration: none;
  }
  .lihat-semua:hover { text-decoration: underline; }
  section { margin-bottom: 1.75rem; }
</style>
