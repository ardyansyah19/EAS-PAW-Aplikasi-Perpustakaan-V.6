<script lang="ts">
  import type { Buku, BukuInput, FieldError } from "$lib/types";
  import { adaGalat, galatDariServer, validasiBuku, type Galat } from "$lib/utils/validasi";
  import CameraButton from "./CameraButton.svelte";
  import FormError from "./FormError.svelte";

  // Satu form, dua mode: tambah (awal kosong) dan ubah (awal berisi buku).
  let {
    awal = null,
    kategoriDaftar = [],
    sedangMengirim = false,
    pesanGalat = "",
    galatServer = [],
    onsimpan,
    onbatal,
  }: {
    awal?: Buku | null;
    kategoriDaftar?: string[];
    sedangMengirim?: boolean;
    pesanGalat?: string;
    galatServer?: FieldError[];
    onsimpan: (input: BukuInput) => void;
    onbatal: () => void;
  } = $props();

  // Nilai awal diambil sekali; induk memakai {#key} agar form dibuat ulang saat ganti buku.
  /* svelte-ignore state_referenced_locally */
  let judul = $state(awal?.judul ?? "");
  /* svelte-ignore state_referenced_locally */
  let penulis = $state(awal?.penulis ?? "");
  /* svelte-ignore state_referenced_locally */
  let isbn = $state(awal?.isbn ?? "");
  /* svelte-ignore state_referenced_locally */
  let kategori = $state(awal?.kategori ?? "");
  /* svelte-ignore state_referenced_locally */
  let stok = $state<number | null>(awal?.stok ?? 0);
  /* svelte-ignore state_referenced_locally */
  let sampul = $state<string | null>(awal?.sampul ?? null);
  let galatKlien = $state<Galat>({});

  const sedangEdit = $derived(awal !== null);
  const galatSrv = $derived(galatDariServer(galatServer));
  const pesan = (f: string) => galatKlien[f] ?? galatSrv[f];

  function kirim(e: SubmitEvent) {
    e.preventDefault();
    galatKlien = validasiBuku({ judul, penulis, isbn, kategori, stok: stok ?? "", sampul });
    if (adaGalat(galatKlien)) return;

    const input: BukuInput = {
      judul: judul.trim(),
      penulis: penulis.trim(),
      isbn: isbn.trim(),
      kategori: kategori.trim(),
      stok: Number(stok),
    };
    // PUT: `sampul` hanya dikirim bila berubah (tidak dikirim = tetap, null = hapus).
    if (awal) {
      if (sampul !== awal.sampul) input.sampul = sampul;
    } else if (sampul) {
      input.sampul = sampul;
    }
    onsimpan(input);
  }
</script>

<form class="kartu form" onsubmit={kirim} novalidate>
  <h2>{sedangEdit ? "Ubah Buku" : "Tambah Buku"}</h2>
  <FormError pesan={pesanGalat} errors={galatServer.filter((e) => !["judul", "penulis", "isbn", "kategori", "stok", "sampul"].includes(e.field))} />

  <div class="field">
    <label for="bk-judul">Judul</label>
    <input id="bk-judul" bind:value={judul} maxlength="200" aria-invalid={!!pesan("judul")} />
    {#if pesan("judul")}<span class="pesan-field">{pesan("judul")}</span>{/if}
  </div>
  <div class="field">
    <label for="bk-penulis">Penulis</label>
    <input id="bk-penulis" bind:value={penulis} maxlength="150" aria-invalid={!!pesan("penulis")} />
    {#if pesan("penulis")}<span class="pesan-field">{pesan("penulis")}</span>{/if}
  </div>
  <div class="field">
    <label for="bk-isbn">ISBN</label>
    <input id="bk-isbn" bind:value={isbn} maxlength="20" aria-invalid={!!pesan("isbn")} />
    {#if pesan("isbn")}<span class="pesan-field">{pesan("isbn")}</span>{/if}
  </div>
  <div class="field">
    <label for="bk-kategori">Kategori</label>
    <input id="bk-kategori" bind:value={kategori} maxlength="60" list="bk-kategori-daftar" aria-invalid={!!pesan("kategori")} />
    <datalist id="bk-kategori-daftar">
      {#each kategoriDaftar as k (k)}<option value={k}></option>{/each}
    </datalist>
    {#if pesan("kategori")}<span class="pesan-field">{pesan("kategori")}</span>{/if}
  </div>
  <div class="field">
    <label for="bk-stok">Stok</label>
    <input id="bk-stok" type="number" inputmode="numeric" min="0" max="100000" step="1" bind:value={stok} aria-invalid={!!pesan("stok")} />
    {#if pesan("stok")}<span class="pesan-field">{pesan("stok")}</span>{/if}
  </div>
  <div class="field">
    <span class="label-palsu">Sampul (opsional)</span>
    <CameraButton bind:foto={sampul} disabled={sedangMengirim} galat={pesan("sampul") ?? ""} />
  </div>

  <div class="baris">
    <button type="submit" class="btn btn-primer" disabled={sedangMengirim}>
      {sedangMengirim ? "Menyimpan..." : sedangEdit ? "Simpan Perubahan" : "Tambah Buku"}
    </button>
    <button type="button" class="btn" onclick={onbatal} disabled={sedangMengirim}>Batal</button>
  </div>
</form>

<style>
  .form { margin-bottom: 1.25rem; max-width: 560px; }
  .label-palsu { font-weight: 600; font-size: 0.95rem; }
</style>
