<script lang="ts">
  import { untrack } from "svelte";
  import { page } from "$app/state";
  import { apiBuku, pesanDari } from "$lib/api";
  import Skeleton from "$lib/components/Skeleton.svelte";
  import StatusBadge from "$lib/components/StatusBadge.svelte";
  import type { Buku } from "$lib/types";

  const id = $derived(Number(page.params.id));

  let buku = $state<Buku | null>(null);
  let memuat = $state(true);
  let pesanGalat = $state("");

  async function muat() {
    memuat = true;
    pesanGalat = "";
    buku = null;
    try {
      buku = await apiBuku.get(id);
    } catch (e) {
      pesanGalat = pesanDari(e);
    } finally {
      memuat = false;
    }
  }

  $effect(() => {
    void id;
    untrack(muat);
  });
</script>

<svelte:head><title>{buku ? buku.judul : "Detail buku"} · Perpustakaan</title></svelte:head>

<p><a href="/buku">‹ Kembali ke katalog</a></p>

{#if memuat}
  <Skeleton jumlah={3} />
{:else if pesanGalat}
  <div class="galat" role="alert">
    {pesanGalat}
    <div><button type="button" class="btn" onclick={muat}>Coba lagi</button></div>
  </div>
{:else if buku}
  <article class="kartu detail">
    <div class="sampul" style:background={buku.sampul ? undefined : `hsl(${(buku.id * 47) % 360} 45% 38%)`}>
      {#if buku.sampul}
        <img src={buku.sampul} alt="Sampul {buku.judul}" />
      {:else}
        <span aria-hidden="true">{buku.judul.charAt(0).toUpperCase()}</span>
      {/if}
    </div>
    <div class="isi">
      <h1>{buku.judul}</h1>
      <p class="redup">oleh {buku.penulis}</p>
      <p><StatusBadge jenis={buku.stok > 0 ? "tersedia" : "habis"} teks={buku.stok > 0 ? `Tersedia (stok ${buku.stok})` : "Stok habis"} /></p>
      <dl>
        <dt>ISBN</dt><dd>{buku.isbn}</dd>
        <dt>Kategori</dt><dd>{buku.kategori}</dd>
        <dt>Stok</dt><dd>{buku.stok}</dd>
      </dl>
      <p class="bantuan">Peminjaman dicatat oleh petugas perpustakaan.</p>
    </div>
  </article>
{/if}

<style>
  .detail { display: grid; gap: 1.25rem; }
  .sampul { aspect-ratio: 3 / 4; max-width: 260px; width: 100%; border-radius: 8px; overflow: hidden; display: grid; place-items: center; color: #fff; font-size: 5rem; font-weight: 700; }
  .sampul img { width: 100%; height: 100%; object-fit: cover; }
  dl { display: grid; grid-template-columns: auto 1fr; gap: 0.35rem 1rem; margin: 0 0 1rem; }
  dt { font-weight: 600; color: var(--teks-redup); }
  dd { margin: 0; overflow-wrap: anywhere; }
  @media (min-width: 640px) { .detail { grid-template-columns: 260px 1fr; } }
</style>
