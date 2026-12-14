<script lang="ts">
  let {
    page,
    totalPages,
    onpindah,
  }: { page: number; totalPages: number; onpindah: (halaman: number) => void } = $props();
</script>

{#if totalPages > 1}
  <nav class="halaman" aria-label="Halaman daftar">
    <button type="button" class="btn" disabled={page <= 1} onclick={() => onpindah(page - 1)}>‹ Sebelumnya</button>
    <span class="info-hal">Halaman {page} dari {totalPages}</span>
    <button type="button" class="btn" disabled={page >= totalPages} onclick={() => onpindah(page + 1)}>Berikutnya ›</button>
  </nav>
{/if}

<style>
  .halaman { display: flex; align-items: center; justify-content: center; gap: 0.5rem; margin: 1.25rem 0; flex-wrap: wrap; }
  .info-hal { font-size: 0.9rem; color: var(--teks-redup); }
</style>
