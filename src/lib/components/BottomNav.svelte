<script lang="ts">
  import { page } from "$app/state";
  import { menuUtama } from "$lib/menu";
  import Ikon from "./Ikon.svelte";

  const menu = $derived(menuUtama());
  const aktif = (href: string) =>
    href === "/" ? page.url.pathname === "/" : page.url.pathname === href || page.url.pathname.startsWith(href + "/");
</script>

<!-- Navigasi bawah: hanya tampil di layar kecil (ponsel/APK) -->
<nav class="bawah" aria-label="Menu utama (ponsel)">
  {#each menu as item (item.href)}
    <a href={item.href} class:aktif={aktif(item.href)} aria-current={aktif(item.href) ? "page" : undefined}>
      <Ikon nama={item.ikon} />
      <span>{item.label}</span>
    </a>
  {/each}
</nav>

<style>
  .bawah {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 50;
    display: flex;
    background: color-mix(in srgb, var(--permukaan) 92%, transparent);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border-top: 1px solid var(--garis);
    padding-bottom: env(safe-area-inset-bottom);
    padding-left: env(safe-area-inset-left);
    padding-right: env(safe-area-inset-right);
  }
  a {
    position: relative;
    flex: 1;
    min-width: 0;
    min-height: var(--tinggi-bottomnav);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    font-size: 0.72rem;
    font-weight: 500;
    color: var(--teks-redup);
    text-decoration: none;
    transition: color 150ms ease;
  }
  a span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  a.aktif { color: var(--primer); font-weight: 700; }
  a.aktif::before {
    content: "";
    position: absolute;
    top: 0;
    width: 28px;
    height: 3px;
    border-radius: 0 0 3px 3px;
    background: var(--primer);
  }
  @media (min-width: 768px) { .bawah { display: none; } }
</style>
