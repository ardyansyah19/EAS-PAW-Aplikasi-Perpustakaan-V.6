<script lang="ts">
  // Konfirmasi sebelum aksi berbahaya (hapus). Esc atau klik latar = batal.
  let {
    buka,
    judul = "Konfirmasi",
    pesan,
    labelYa = "Ya, hapus",
    sedangProses = false,
    onya,
    onbatal,
  }: {
    buka: boolean;
    judul?: string;
    pesan: string;
    labelYa?: string;
    sedangProses?: boolean;
    onya: () => void;
    onbatal: () => void;
  } = $props();

  function tombol(e: KeyboardEvent) {
    if (e.key === "Escape" && !sedangProses) onbatal();
  }
</script>

<svelte:window onkeydown={buka ? tombol : undefined} />

{#if buka}
  <div class="latar" role="presentation" onclick={() => !sedangProses && onbatal()}>
    <div
      class="dialog kartu"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="dlg-judul"
      aria-describedby="dlg-pesan"
      tabindex="-1"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => e.stopPropagation()}
    >
      <h2 id="dlg-judul">{judul}</h2>
      <p id="dlg-pesan">{pesan}</p>
      <div class="aksi">
        <button type="button" class="btn" onclick={onbatal} disabled={sedangProses}>Batal</button>
        <button type="button" class="btn btn-bahaya" onclick={onya} disabled={sedangProses}>
          {sedangProses ? "Memproses..." : labelYa}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .latar {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background: rgb(15 23 42 / 0.6);
  }
  .dialog { width: 100%; max-width: 420px; }
  .aksi { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>
