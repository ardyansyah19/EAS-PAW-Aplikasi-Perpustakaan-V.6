<script lang="ts">
  import { onMount } from "svelte";
  import { apiAnggota, apiBuku, apiPeminjaman, ApiError, pesanDari } from "$lib/api";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import PeminjamanForm from "$lib/components/PeminjamanForm.svelte";
  import PeminjamanTabel from "$lib/components/PeminjamanTabel.svelte";
  import Skeleton from "$lib/components/Skeleton.svelte";
  import { toastGalat, toastSukses } from "$lib/stores/toast.svelte";
  import type { Anggota, Buku, FieldError, Peminjaman, PeminjamanInput } from "$lib/types";
  import { formatRupiah } from "$lib/utils/format";

  type Filter = "semua" | "dipinjam" | "terlambat" | "dikembalikan";

  let daftar = $state<Peminjaman[]>([]);
  let anggota = $state<Anggota[]>([]);
  let buku = $state<Buku[]>([]);
  let memuat = $state(true);
  let pesanGalat = $state("");
  let filter = $state<Filter>("semua");

  let sedangMengirim = $state(false);
  let pesanForm = $state("");
  let galatForm = $state<FieldError[]>([]);
  let versiForm = $state(0); // naik setelah sukses agar form dikosongkan
  let sedangMengembalikanId = $state<number | null>(null);

  const tampil = $derived(
    daftar.filter((p) =>
      filter === "semua"
        ? true
        : filter === "terlambat"
          ? p.status === "dipinjam" && p.terlambat
          : p.status === filter,
    ),
  );
  const jumlahTerlambat = $derived(daftar.filter((p) => p.status === "dipinjam" && p.terlambat).length);

  async function muat(senyap = false) {
    if (!senyap) memuat = true;
    pesanGalat = "";
    try {
      // Tiga permintaan paralel; stok selalu diambil dari server (tidak dihitung di klien).
      const [p, a, b] = await Promise.all([
        apiPeminjaman.list(),
        apiAnggota.list(),
        apiBuku.list({ limit: 50, sort: "judul", order: "asc" }),
      ]);
      daftar = [...p].sort((x, y) => y.id - x.id);
      anggota = a;
      buku = b.data;
    } catch (e) {
      pesanGalat = pesanDari(e);
    } finally {
      memuat = false;
    }
  }
  onMount(() => muat());

  async function catat(input: PeminjamanInput) {
    pesanForm = "";
    galatForm = [];
    sedangMengirim = true;
    try {
      await apiPeminjaman.create(input);
      toastSukses("Peminjaman dicatat");
      versiForm++;
      await muat(true);
    } catch (e) {
      pesanForm = pesanDari(e); // pesan bisnis server ditampilkan apa adanya (stok habis, batas 3, dll.)
      if (e instanceof ApiError) galatForm = e.errors;
    } finally {
      sedangMengirim = false;
    }
  }

  async function kembalikan(p: Peminjaman) {
    sedangMengembalikanId = p.id;
    try {
      const hasil = await apiPeminjaman.kembalikan(p.id);
      toastSukses(hasil.denda > 0 ? `Dikembalikan. Denda ${formatRupiah(hasil.denda)}` : "Buku dikembalikan");
      await muat(true);
    } catch (e) {
      toastGalat(pesanDari(e));
    } finally {
      sedangMengembalikanId = null;
    }
  }
</script>

<svelte:head><title>Peminjaman · Perpustakaan</title></svelte:head>

<div class="judul-halaman"><h1>Peminjaman</h1></div>

{#if memuat}
  <Skeleton jumlah={5} />
{:else if pesanGalat}
  <div class="galat" role="alert">
    {pesanGalat}
    <div><button type="button" class="btn" onclick={() => muat()}>Coba lagi</button></div>
  </div>
{:else}
  {#key versiForm}
    <PeminjamanForm {anggota} {buku} {sedangMengirim} pesanGalat={pesanForm} galatServer={galatForm} onsimpan={catat} />
  {/key}

  <div class="baris filter" role="group" aria-label="Filter status">
    {#each [["semua", "Semua"], ["dipinjam", "Dipinjam"], ["terlambat", `Terlambat (${jumlahTerlambat})`], ["dikembalikan", "Dikembalikan"]] as [nilai, label] (nilai)}
      <button type="button" class="btn" class:btn-primer={filter === nilai} aria-pressed={filter === nilai} onclick={() => (filter = nilai as Filter)}>{label}</button>
    {/each}
  </div>

  {#if tampil.length === 0}
    <EmptyState judul="Tidak ada data peminjaman" pesan="Belum ada peminjaman untuk filter ini." />
  {:else}
    <PeminjamanTabel daftar={tampil}>
      {#snippet aksi(p)}
        {#if p.status === "dipinjam"}
          <button type="button" class="btn" onclick={() => kembalikan(p)} disabled={sedangMengembalikanId === p.id}>
            {sedangMengembalikanId === p.id ? "Memproses..." : "Kembalikan"}
          </button>
        {:else}
          <span class="redup">-</span>
        {/if}
      {/snippet}
    </PeminjamanTabel>
  {/if}
{/if}

<style>
  .filter { margin-bottom: 0.75rem; }
</style>
