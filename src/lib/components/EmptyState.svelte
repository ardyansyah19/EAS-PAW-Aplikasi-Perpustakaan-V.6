<script lang="ts">
  import type { Snippet } from "svelte";
  let { judul, pesan = "", children }: { judul: string; pesan?: string; children?: Snippet } = $props();
</script>

<div class="kosong kartu">
  <h2>{judul}</h2>
  {#if pesan}<p class="redup">{pesan}</p>{/if}
  {@render children?.()}
</div>

<style>
  .kosong { text-align: center; padding: 2rem 1rem; }
</style>
