<script lang="ts">
  // Placeholder saat memuat. jenis "kartu" meniru grid buku, "baris" meniru daftar/tabel.
  let { jumlah = 4, jenis = "baris" }: { jumlah?: number; jenis?: "baris" | "kartu" } = $props();
</script>

<div class:grid-buku={jenis === "kartu"} aria-busy="true" aria-label="Memuat data">
  {#each Array(jumlah) as _, i (i)}
    <div class="sk {jenis}"></div>
  {/each}
</div>

<style>
  .sk {
    background: linear-gradient(90deg, var(--garis) 25%, var(--permukaan) 50%, var(--garis) 75%);
    background-size: 200% 100%;
    animation: kilau 1.2s infinite linear;
    border-radius: var(--radius);
  }
  .sk.baris { height: 48px; margin-bottom: 0.6rem; }
  .sk.kartu { aspect-ratio: 3 / 4.6; }
  @keyframes kilau { to { background-position: -200% 0; } }
</style>
