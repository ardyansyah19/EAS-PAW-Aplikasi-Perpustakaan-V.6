<script lang="ts">
  type Jenis = "tersedia" | "habis" | "terlambat" | "dipinjam" | "dikembalikan";
  let { jenis, teks }: { jenis: Jenis; teks?: string } = $props();

  const label: Record<Jenis, string> = {
    tersedia: "Tersedia",
    habis: "Habis",
    terlambat: "Terlambat",
    dipinjam: "Dipinjam",
    dikembalikan: "Dikembalikan",
  };
</script>

<span class="badge {jenis}">{teks ?? label[jenis]}</span>

<style>
  .badge {
    display: inline-block;
    padding: 0.15rem 0.6rem;
    font-size: 0.78rem;
    font-weight: 700;
    border-radius: 999px;
    border: 1px solid;
    white-space: nowrap;
  }
  .tersedia, .dikembalikan { color: var(--sukses); background: var(--sukses-latar); border-color: var(--sukses); }
  .habis, .terlambat { color: var(--bahaya); background: var(--bahaya-latar); border-color: var(--bahaya); }
  .dipinjam { color: var(--peringatan); background: var(--peringatan-latar); border-color: var(--peringatan); }
</style>
