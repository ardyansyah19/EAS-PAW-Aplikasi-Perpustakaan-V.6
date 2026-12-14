<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { apiBuku, ApiError, muatKategori, pesanDari } from "$lib/api";
  import { adalahAdmin } from "$lib/auth.svelte";
  import BookCard from "$lib/components/BookCard.svelte";
  import BookForm from "$lib/components/BookForm.svelte";
  import ConfirmDialog from "$lib/components/ConfirmDialog.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import Ikon from "$lib/components/Ikon.svelte";
  import Pagination from "$lib/components/Pagination.svelte";
  import SearchBar from "$lib/components/SearchBar.svelte";
  import Skeleton from "$lib/components/Skeleton.svelte";
  import { toastGalat, toastSukses } from "$lib/stores/toast.svelte";
  import type { Buku, BukuInput, BukuQuery, FieldError, Meta } from "$lib/types";

  const BATAS = 12;

  // Sumber kebenaran filter = parameter query URL (bisa dibagikan, tombol Back bekerja).
  const q = $derived(page.url.searchParams.get("q") ?? "");
  const kategori = $derived(page.url.searchParams.get("kategori") ?? "");
  const halaman = $derived(Math.max(1, Number(page.url.searchParams.get("page")) || 1));
  const urut = $derived(page.url.searchParams.get("urut") ?? "id:desc");
  const hanyaTersedia = $derived(page.url.searchParams.get("tersedia") === "1");

  let kataCari = $state(page.url.searchParams.get("q") ?? "");

  let daftar = $state<Buku[]>([]);
  let meta = $state<Meta | null>(null);
  let kategoriDaftar = $state<string[]>([]);
  let memuat = $state(true);
  let pesanGalat = $state("");

  // Form admin (satu form, dua mode)
  let tampilForm = $state(false);
  let bukuEdit = $state<Buku | null>(null);
  let sedangMengirim = $state(false);
  let pesanForm = $state("");
  let galatForm = $state<FieldError[]>([]);

  // Hapus
  let bukuHapus = $state<Buku | null>(null);
  let sedangMenghapus = $state(false);

  const adaFilter = $derived(q !== "" || kategori !== "" || hanyaTersedia);

  let urutanMuat = 0;
  async function muat() {
    const saya = ++urutanMuat;
    memuat = true;
    pesanGalat = "";
    try {
      const [sort, order] = urut.split(":");
      const r = await apiBuku.list({
        q,
        kategori,
        tersedia: hanyaTersedia,
        page: halaman,
        limit: BATAS,
        sort: sort as BukuQuery["sort"],
        order: order as BukuQuery["order"],
      });
      if (saya !== urutanMuat) return; // abaikan respons usang
      // Halaman melebihi total (mis. setelah hapus item terakhir): mundur satu halaman
      if (r.data.length === 0 && halaman > 1) return ubahQuery({ page: halaman - 1 });
      daftar = r.data;
      meta = r.meta ?? null;
    } catch (e) {
      if (saya === urutanMuat) pesanGalat = pesanDari(e);
    } finally {
      if (saya === urutanMuat) memuat = false;
    }
  }

  // Muat ulang setiap parameter URL berubah.
  $effect(() => {
    void [q, kategori, halaman, urut, hanyaTersedia];
    untrack(() => {
      kataCari = q;
      muat();
    });
  });

  async function segarkanKategori() {
    try {
      kategoriDaftar = await muatKategori();
    } catch {
      /* kategori hanya pelengkap filter */
    }
  }
  onMount(segarkanKategori);

  function ubahQuery(ubah: Record<string, string | number | undefined>) {
    const sp = new URLSearchParams(page.url.searchParams);
    for (const [k, v] of Object.entries(ubah)) {
      if (v === undefined || v === "") sp.delete(k);
      else sp.set(k, String(v));
    }
    if (!("page" in ubah)) sp.delete("page"); // filter berubah: kembali ke halaman 1
    const s = sp.toString();
    return goto(s ? `/buku?${s}` : "/buku", { keepFocus: true, noScroll: true });
  }

  function bukaTambah() {
    bukuEdit = null;
    pesanForm = "";
    galatForm = [];
    tampilForm = true;
  }
  function bukaUbah(b: Buku) {
    bukuEdit = b;
    pesanForm = "";
    galatForm = [];
    tampilForm = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function tutupForm() {
    tampilForm = false;
    bukuEdit = null;
  }

  async function simpan(input: BukuInput) {
    pesanForm = "";
    galatForm = [];
    sedangMengirim = true;
    try {
      if (bukuEdit) {
        await apiBuku.update(bukuEdit.id, input);
        toastSukses("Buku berhasil diubah");
      } else {
        await apiBuku.create(input);
        toastSukses("Buku berhasil ditambahkan");
      }
      tutupForm();
      await muat();
      void segarkanKategori();
    } catch (e) {
      pesanForm = pesanDari(e);
      if (e instanceof ApiError) galatForm = e.errors;
    } finally {
      sedangMengirim = false;
    }
  }

  async function hapus() {
    if (!bukuHapus) return;
    sedangMenghapus = true;
    try {
      await apiBuku.delete(bukuHapus.id);
      toastSukses("Buku berhasil dihapus");
      bukuHapus = null;
      await muat();
      void segarkanKategori();
    } catch (e) {
      bukuHapus = null;
      toastGalat(pesanDari(e)); // mis. 409: buku masih punya riwayat peminjaman
    } finally {
      sedangMenghapus = false;
    }
  }
</script>

<svelte:head><title>Katalog Buku · Perpustakaan</title></svelte:head>

<div class="judul-halaman">
  <h1>Katalog Buku</h1>
  {#if adalahAdmin() && !tampilForm}
    <button type="button" class="btn btn-primer" onclick={bukaTambah}><Ikon nama="tambah" ukuran={20} /> Tambah Buku</button>
  {/if}
</div>

{#if adalahAdmin() && tampilForm}
  {#key bukuEdit?.id ?? "baru"}
    <BookForm
      awal={bukuEdit}
      {kategoriDaftar}
      {sedangMengirim}
      pesanGalat={pesanForm}
      galatServer={galatForm}
      onsimpan={simpan}
      onbatal={tutupForm}
    />
  {/key}
{/if}

<div class="filter kartu">
  <SearchBar bind:nilai={kataCari} onkirim={(k) => ubahQuery({ q: k, kategori, urut, tersedia: hanyaTersedia ? "1" : undefined })} />
  <div class="baris pilihan">
    <div class="field">
      <label for="f-kategori">Kategori</label>
      <select id="f-kategori" value={kategori} onchange={(e) => ubahQuery({ q, kategori: e.currentTarget.value, urut, tersedia: hanyaTersedia ? "1" : undefined })}>
        <option value="">Semua kategori</option>
        {#each kategoriDaftar as k (k)}<option value={k}>{k}</option>{/each}
      </select>
    </div>
    <div class="field">
      <label for="f-urut">Urutkan</label>
      <select id="f-urut" value={urut} onchange={(e) => ubahQuery({ q, kategori, urut: e.currentTarget.value, tersedia: hanyaTersedia ? "1" : undefined })}>
        <option value="id:desc">Terbaru</option>
        <option value="judul:asc">Judul A-Z</option>
        <option value="penulis:asc">Penulis A-Z</option>
        <option value="stok:desc">Stok terbanyak</option>
      </select>
    </div>
    <label class="cek">
      <input type="checkbox" checked={hanyaTersedia} onchange={(e) => ubahQuery({ q, kategori, urut, tersedia: e.currentTarget.checked ? "1" : undefined })} />
      Hanya yang tersedia
    </label>
  </div>
</div>

{#if memuat}
  <Skeleton jenis="kartu" jumlah={8} />
{:else if pesanGalat}
  <div class="galat" role="alert">
    {pesanGalat}
    <div><button type="button" class="btn" onclick={muat}>Coba lagi</button></div>
  </div>
{:else if daftar.length === 0}
  <EmptyState judul={adaFilter ? "Buku tidak ditemukan" : "Belum ada buku"} pesan={adaFilter ? "Coba kata kunci atau filter lain." : "Katalog masih kosong."}>
    {#if adaFilter}<a class="btn" href="/buku">Hapus filter</a>{/if}
  </EmptyState>
{:else}
  {#if meta}<p class="redup jumlah">{meta.total} buku ditemukan</p>{/if}
  <div class="grid-buku">
    {#each daftar as b (b.id)}
      <BookCard buku={b}>
        {#snippet aksi()}
          {#if adalahAdmin()}
            <button type="button" class="btn" onclick={() => bukaUbah(b)} disabled={sedangMengirim}>Ubah</button>
            <button type="button" class="btn btn-garis-bahaya" onclick={() => (bukuHapus = b)} disabled={sedangMenghapus && bukuHapus?.id === b.id}>Hapus</button>
          {/if}
        {/snippet}
      </BookCard>
    {/each}
  </div>
  {#if meta}
    <Pagination page={meta.page} totalPages={meta.totalPages} onpindah={(h) => ubahQuery({ q, kategori, urut, tersedia: hanyaTersedia ? "1" : undefined, page: h })} />
  {/if}
{/if}

<ConfirmDialog
  buka={bukuHapus !== null}
  judul="Hapus buku?"
  pesan={bukuHapus ? `Buku "${bukuHapus.judul}" akan dihapus permanen.` : ""}
  sedangProses={sedangMenghapus}
  onya={hapus}
  onbatal={() => (bukuHapus = null)}
/>

<style>
  .filter { margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.75rem; }
  .pilihan { align-items: flex-end; }
  .pilihan .field { margin-bottom: 0; flex: 1 1 130px; min-width: 0; }
  .cek { display: flex; align-items: center; gap: 0.5rem; min-height: var(--tinggi-sentuh); }
  .cek input { width: 22px; height: 22px; }
  .jumlah { margin-bottom: 0.5rem; }
</style>
