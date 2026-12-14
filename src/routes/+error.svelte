<script lang="ts">
  import { page } from "$app/state";
</script>

<div class="kartu kosong">
  <h1>{page.status === 404 ? "Halaman tidak ditemukan" : "Terjadi kesalahan"}</h1>
  <p class="redup">{page.error?.message ?? "Silakan coba lagi."} (kode {page.status})</p>
  <a class="btn btn-primer" href="/">Kembali ke beranda</a>
</div>

<style>
  .kosong { text-align: center; padding: 2.5rem 1rem; }
</style>
