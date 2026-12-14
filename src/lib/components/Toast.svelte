<script lang="ts">
  import { toast, tutupToast } from "$lib/stores/toast.svelte";
</script>

<div class="toast-area" aria-live="polite">
  {#each toast.daftar as t (t.id)}
    <div class="toast {t.jenis}" role="status">
      <span>{t.pesan}</span>
      <button type="button" class="tutup" onclick={() => tutupToast(t.id)} aria-label="Tutup notifikasi">×</button>
    </div>
  {/each}
</div>

<style>
  .toast-area {
    position: fixed;
    left: 0;
    right: 0;
    top: calc(env(safe-area-inset-top) + 0.5rem);
    z-index: 100;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    padding: 0 0.75rem;
    pointer-events: none;
  }
  .toast {
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    max-width: 480px;
    width: 100%;
    padding: 0.7rem 0.9rem;
    border-radius: var(--radius);
    border: 1px solid;
    box-shadow: 0 4px 14px rgb(0 0 0 / 0.25);
    background: var(--permukaan);
  }
  .toast.sukses { color: var(--sukses); background: var(--sukses-latar); border-color: var(--sukses); }
  .toast.galat { color: var(--bahaya); background: var(--bahaya-latar); border-color: var(--bahaya); }
  .toast.info { color: var(--info); background: var(--info-latar); border-color: var(--info); }
  .toast span { flex: 1; }
  .tutup {
    min-width: 44px;
    min-height: 44px;
    margin: -0.5rem -0.5rem -0.5rem 0;
    font-size: 1.5rem;
    line-height: 1;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
  }
</style>
