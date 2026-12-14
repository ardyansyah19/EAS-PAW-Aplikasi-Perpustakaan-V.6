<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { auth, logout, sudahLogin } from "$lib/auth.svelte";
  import { menuUtama } from "$lib/menu";
  import { toastInfo } from "$lib/stores/toast.svelte";
  import Ikon from "./Ikon.svelte";

  const menu = $derived(menuUtama());

  const aktif = (href: string) =>
    href === "/" ? page.url.pathname === "/" : page.url.pathname === href || page.url.pathname.startsWith(href + "/");

  async function keluar() {
    logout();
    toastInfo("Anda telah keluar.");
    await goto("/login");
  }
</script>

<header class="navbar">
  <div class="dalam">
    <a class="merek" href={auth.user?.role === "admin" ? "/dashboard" : "/"}>
      <Ikon nama="buku" ukuran={24} /> Perpustakaan
    </a>

    <!-- Menu desktop (disembunyikan di ponsel; ponsel memakai BottomNav) -->
    <nav class="menu-desktop" aria-label="Menu utama">
      {#each menu as item (item.href)}
        <a href={item.href} class:aktif={aktif(item.href)} aria-current={aktif(item.href) ? "page" : undefined}>{item.label}</a>
      {/each}
    </nav>

    <div class="akun">
      {#if sudahLogin()}
        <span class="nama" title={auth.user?.email}>{auth.user?.nama} <small>({auth.user?.role})</small></span>
        <button type="button" class="btn keluar" onclick={keluar}><Ikon nama="keluar" ukuran={18} /> Keluar</button>
      {:else}
        <a class="btn masuk" href="/login">Masuk</a>
      {/if}
    </div>
  </div>
</header>

<style>
  .navbar {
    position: sticky;
    top: 0;
    z-index: 50;
    background: var(--navbar);
    color: #fff;
    padding-top: env(safe-area-inset-top);
    border-bottom: 1px solid rgb(255 255 255 / 0.1);
    box-shadow: 0 2px 12px rgb(0 0 0 / 0.12);
  }
  .dalam {
    max-width: 1120px;
    margin: 0 auto;
    padding: 0.45rem 1rem;
    display: flex;
    align-items: center;
    gap: 1.1rem;
    min-height: 60px;
  }
  .merek {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: #fff;
    font-family: var(--font-judul);
    font-weight: 700;
    font-size: 1.2rem;
    letter-spacing: -0.01em;
    text-decoration: none;
    min-height: var(--tinggi-sentuh);
  }
  .menu-desktop { display: none; gap: 0.3rem; flex: 1; }
  .menu-desktop a {
    display: inline-flex;
    align-items: center;
    min-height: 38px;
    padding: 0 0.85rem;
    color: rgb(255 255 255 / 0.82);
    font-size: 0.92rem;
    font-weight: 500;
    text-decoration: none;
    border-radius: 999px;
    transition: background-color 150ms ease, color 150ms ease;
  }
  .menu-desktop a:hover { color: #fff; background: rgb(255 255 255 / 0.12); }
  .menu-desktop a.aktif { color: #fff; background: rgb(255 255 255 / 0.2); font-weight: 600; }
  .akun { margin-left: auto; display: flex; align-items: center; gap: 0.7rem; }
  .nama { display: none; font-size: 0.88rem; color: rgb(255 255 255 / 0.9); }
  .keluar, .masuk {
    min-height: 38px;
    padding: 0.4rem 0.85rem;
    font-size: 0.88rem;
    color: #fff;
    background: rgb(255 255 255 / 0.08);
    border-color: rgb(255 255 255 / 0.35);
    border-radius: 999px;
  }
  .keluar:hover:not(:disabled), .masuk:hover { background: rgb(255 255 255 / 0.2); border-color: #fff; }
  @media (min-width: 768px) {
    .menu-desktop { display: flex; }
    .nama { display: inline; }
  }
</style>
