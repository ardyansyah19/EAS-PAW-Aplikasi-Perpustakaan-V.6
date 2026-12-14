<script lang="ts">
  import Ikon from "./Ikon.svelte";
  let {
    nilai = $bindable(""),
    placeholder = "Cari judul, penulis, ISBN",
    besar = false,
    onkirim,
  }: { nilai?: string; placeholder?: string; besar?: boolean; onkirim: (q: string) => void } = $props();
</script>

<form
  class="cari"
  class:besar
  role="search"
  onsubmit={(e) => {
    e.preventDefault();
    onkirim(nilai.trim());
  }}
>
  <label class="sr-only" for="kolom-cari">Pencarian buku</label>
  <input id="kolom-cari" type="search" bind:value={nilai} {placeholder} maxlength="100" autocomplete="off" />
  <button type="submit" class="btn btn-primer" aria-label="Cari"><Ikon nama="cari" /><span class="teks">Cari</span></button>
</form>

<style>
  .cari { display: flex; gap: 0.5rem; }
  input {
    flex: 1;
    min-width: 0;
    min-height: var(--tinggi-sentuh);
    padding: 0.5rem 0.9rem;
    font: inherit;
    color: var(--teks);
    background: var(--permukaan);
    border: 1px solid var(--garis);
    border-radius: var(--radius);
  }
  .besar input { min-height: 54px; font-size: 1.1rem; }
  .besar .btn { min-height: 54px; }
  .teks { display: none; }
  @media (min-width: 480px) { .teks { display: inline; } }
</style>
