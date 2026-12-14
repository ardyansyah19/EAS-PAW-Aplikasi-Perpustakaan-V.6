<script lang="ts">
  import { onMount } from "svelte";
  import { apiAnggota, ApiError, pesanDari } from "$lib/api";
  import { auth } from "$lib/auth.svelte";
  import AnggotaForm from "$lib/components/AnggotaForm.svelte";
  import ConfirmDialog from "$lib/components/ConfirmDialog.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import Ikon from "$lib/components/Ikon.svelte";
  import Skeleton from "$lib/components/Skeleton.svelte";
  import { toastGalat, toastSukses } from "$lib/stores/toast.svelte";
  import type { Anggota, AnggotaInput, FieldError } from "$lib/types";
  import { formatTanggal } from "$lib/utils/format";

  let daftar = $state<Anggota[]>([]);
  let memuat = $state(true);
  let pesanGalat = $state("");
  let cari = $state("");

  let tampilForm = $state(false);
  let sedangEdit = $state<Anggota | null>(null);
  let sedangMengirim = $state(false);
  let pesanForm = $state("");
  let galatForm = $state<FieldError[]>([]);

  let anggotaHapus = $state<Anggota | null>(null);
  let sedangMenghapus = $state(false);

  const tampil = $derived(
    daftar.filter((a) => {
      const k = cari.trim().toLowerCase();
      return !k || a.nama.toLowerCase().includes(k) || a.email.toLowerCase().includes(k) || (a.nim ?? "").toLowerCase().includes(k);
    }),
  );

  async function muat(senyap = false) {
    if (!senyap) memuat = true;
    pesanGalat = "";
    try {
      daftar = await apiAnggota.list();
    } catch (e) {
      pesanGalat = pesanDari(e);
    } finally {
      memuat = false;
    }
  }
  onMount(() => muat());

  function bukaTambah() {
    sedangEdit = null;
    pesanForm = "";
    galatForm = [];
    tampilForm = true;
  }
  function bukaUbah(a: Anggota) {
    sedangEdit = a;
    pesanForm = "";
    galatForm = [];
    tampilForm = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function tutupForm() {
    tampilForm = false;
    sedangEdit = null;
  }

  async function simpan(input: AnggotaInput) {
    pesanForm = "";
    galatForm = [];
    sedangMengirim = true;
    try {
      if (sedangEdit) {
        await apiAnggota.update(sedangEdit.id, input);
        toastSukses("Anggota berhasil diubah");
      } else {
        await apiAnggota.create(input);
        toastSukses("Anggota berhasil ditambahkan");
      }
      tutupForm();
      await muat(true);
    } catch (e) {
      pesanForm = pesanDari(e);
      if (e instanceof ApiError) galatForm = e.errors;
    } finally {
      sedangMengirim = false;
    }
  }

  async function hapus() {
    if (!anggotaHapus) return;
    sedangMenghapus = true;
    try {
      await apiAnggota.delete(anggotaHapus.id);
      toastSukses("Anggota berhasil dihapus");
      anggotaHapus = null;
      await muat(true);
    } catch (e) {
      anggotaHapus = null;
      toastGalat(pesanDari(e)); // mis. 409: masih punya pinjaman aktif atau riwayat
    } finally {
      sedangMenghapus = false;
    }
  }
</script>

<svelte:head><title>Anggota · Perpustakaan</title></svelte:head>

<div class="judul-halaman">
  <h1>Anggota</h1>
  {#if !tampilForm}
    <button type="button" class="btn btn-primer" onclick={bukaTambah}><Ikon nama="tambah" ukuran={20} /> Tambah Anggota</button>
  {/if}
</div>

{#if tampilForm}
  {#key sedangEdit?.id ?? "baru"}
    <AnggotaForm
      awal={sedangEdit}
      idSaya={auth.user?.id}
      {sedangMengirim}
      pesanGalat={pesanForm}
      galatServer={galatForm}
      onsimpan={simpan}
      onbatal={tutupForm}
    />
  {/key}
{/if}

{#if memuat}
  <Skeleton jumlah={5} />
{:else if pesanGalat}
  <div class="galat" role="alert">
    {pesanGalat}
    <div><button type="button" class="btn" onclick={() => muat()}>Coba lagi</button></div>
  </div>
{:else}
  <div class="field cari">
    <label class="sr-only" for="ag-cari">Cari anggota</label>
    <input id="ag-cari" type="search" placeholder="Cari nama, email, atau NIM" bind:value={cari} />
  </div>
  {#if tampil.length === 0}
    <EmptyState judul={cari ? "Anggota tidak ditemukan" : "Belum ada anggota"} />
  {:else}
    <div class="tabel-bungkus">
      <table>
        <thead>
          <tr><th>Nama</th><th>Email</th><th>NIM</th><th>Role</th><th>Terdaftar</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          {#each tampil as a (a.id)}
            <tr>
              <td>{a.nama}{#if a.id === auth.user?.id} <small class="redup">(Anda)</small>{/if}</td>
              <td>{a.email}</td>
              <td>{a.nim ?? "-"}</td>
              <td>{a.role}</td>
              <td>{formatTanggal(a.createdAt)}</td>
              <td class="baris">
                <button type="button" class="btn" onclick={() => bukaUbah(a)} disabled={sedangMengirim}>Ubah</button>
                <button
                  type="button"
                  class="btn btn-garis-bahaya"
                  onclick={() => (anggotaHapus = a)}
                  disabled={(sedangMenghapus && anggotaHapus?.id === a.id) || a.id === auth.user?.id}
                  title={a.id === auth.user?.id ? "Akun sendiri tidak dapat dihapus" : undefined}
                >Hapus</button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
{/if}

<ConfirmDialog
  buka={anggotaHapus !== null}
  judul="Hapus anggota?"
  pesan={anggotaHapus ? `Anggota "${anggotaHapus.nama}" akan dihapus permanen.` : ""}
  sedangProses={sedangMenghapus}
  onya={hapus}
  onbatal={() => (anggotaHapus = null)}
/>

<style>
  .cari { max-width: 420px; }
</style>
