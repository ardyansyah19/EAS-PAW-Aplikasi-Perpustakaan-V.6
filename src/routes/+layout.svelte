<script lang="ts">
  import "../app.css";
  import { onMount } from "svelte";
  import { apiAuth } from "$lib/api";
  import { perbaruiUser, sudahLogin } from "$lib/auth.svelte";
  import BottomNav from "$lib/components/BottomNav.svelte";
  import Navbar from "$lib/components/Navbar.svelte";
  import Toast from "$lib/components/Toast.svelte";

  let { children } = $props();

  // Segarkan data pengguna dari token. Bila token sudah kedaluwarsa, request() menangani 401
  // (logout + arahkan ke /login). Galat lain (mis. server mati) diabaikan di sini.
  onMount(async () => {
    if (!sudahLogin()) return;
    try {
      perbaruiUser(await apiAuth.me());
    } catch {
      /* ditangani di request() atau halaman terkait */
    }
  });
</script>

<div class="aplikasi">
  <Navbar />
  <main class="utama">
    {@render children()}
  </main>
  <BottomNav />
</div>
<Toast />

<style>
  .aplikasi { min-height: 100vh; }
  .utama {
    max-width: 1100px;
    margin: 0 auto;
    padding: 1rem 1rem calc(var(--tinggi-bottomnav) + env(safe-area-inset-bottom) + 1rem);
  }
  @media (min-width: 768px) {
    .utama { padding-bottom: 2rem; }
  }
</style>
