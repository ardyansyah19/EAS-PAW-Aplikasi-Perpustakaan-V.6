<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Buku } from "$lib/types";
  import StatusBadge from "./StatusBadge.svelte";

  // `aksi` (opsional): tombol tambahan di bawah kartu, mis. ubah/hapus untuk admin.
  let { buku, aksi }: { buku: Buku; aksi?: Snippet } = $props();

  const huruf = $derived(buku.judul.trim().charAt(0).toUpperCase() || "?");
  const warnaSampul = [
    "linear-gradient(155deg, #1b4d3e, #0f2f25)",
    "linear-gradient(155deg, #7c2d12, #431407)",
    "linear-gradient(155deg, #3f4e4f, #2c3639)",
    "linear-gradient(155deg, #6b3b2a, #412116)",
    "linear-gradient(155deg, #2d4356, #1a2834)",
    "linear-gradient(155deg, #5c4b51, #382c30)",
  ];
  const warna = $derived(warnaSampul[buku.id % warnaSampul.length]);
</script>

<article class="kartu buku">
  <a class="tautan" href="/buku/{buku.id}">
    <div class="sampul" class:polos={!buku.sampul} style:background={buku.sampul ? undefined : warna}>
      {#if buku.sampul}
        <img src={buku.sampul} alt="Sampul {buku.judul}" loading="lazy" />
      {:else}
        <span class="inisial" aria-hidden="true">{huruf}</span>
        <span class="sub-sampul" aria-hidden="true">{buku.kategori}</span>
      {/if}
    </div>
    <h3>{buku.judul}</h3>
  </a>
  <p class="penulis">{buku.penulis}</p>
  <div class="meta">
    <span class="kategori">{buku.kategori}</span>
    <StatusBadge jenis={buku.stok > 0 ? "tersedia" : "habis"} teks={buku.stok > 0 ? `Stok ${buku.stok}` : "Habis"} />
  </div>
  {#if aksi}<div class="aksi">{@render aksi()}</div>{/if}
</article>

<style>
  .buku {
    display: flex;
    flex-direction: column;
    padding: 0.7rem;
    gap: 0.35rem;
    min-width: 0;
    transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
  }
  .buku:hover {
    transform: translateY(-3px);
    box-shadow: var(--bayangan-angkat);
    border-color: color-mix(in srgb, var(--primer) 35%, var(--garis));
  }
  .tautan { color: inherit; text-decoration: none; }
  .sampul {
    position: relative;
    aspect-ratio: 3 / 4;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    overflow: hidden;
    border-radius: 8px;
    margin-bottom: 0.55rem;
    color: #fff;
    box-shadow: inset 5px 0 0 rgb(0 0 0 / 0.16), 0 2px 6px rgb(0 0 0 / 0.12);
  }
  .sampul.polos {
    padding: 0.75rem;
    text-align: center;
  }
  .inisial {
    font-family: var(--font-judul);
    font-size: 2.75rem;
    font-weight: 700;
    line-height: 1;
    opacity: 0.95;
  }
  .sub-sampul {
    font-size: 0.7rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    opacity: 0.75;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sampul img { width: 100%; height: 100%; object-fit: cover; display: block; }
  h3 {
    font-family: var(--font-judul);
    font-size: 1.02rem;
    line-height: 1.3;
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .penulis { font-size: 0.82rem; color: var(--teks-redup); margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .meta { display: flex; flex-wrap: wrap; gap: 0.35rem; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 0.35rem; }
  .kategori { font-size: 0.75rem; color: var(--teks-redup); }
  .aksi { display: flex; gap: 0.4rem; flex-wrap: wrap; margin-top: 0.4rem; }
  .aksi :global(.btn) { flex: 1; padding: 0.3rem 0.5rem; font-size: 0.85rem; }
</style>
