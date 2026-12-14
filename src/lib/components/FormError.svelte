<script lang="ts">
  import type { FieldError } from "$lib/types";
  // Pesan galat form: satu pesan umum + daftar galat per field dari server.
  let { pesan = "", errors = [] }: { pesan?: string; errors?: FieldError[] } = $props();
</script>

{#if pesan || errors.length}
  <div class="galat" role="alert">
    {#if pesan}<strong>{pesan}</strong>{/if}
    {#if errors.length}
      <ul>
        {#each errors as e (e.field + e.message)}
          <li><strong>{e.field}:</strong> {e.message}</li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}

<style>
  ul { margin: 0.4rem 0 0; padding-left: 1.2rem; }
</style>
