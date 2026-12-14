<script lang="ts">
  import type { Anggota, Buku, FieldError, PeminjamanInput } from "$lib/types";
  import { hariIni } from "$lib/utils/format";
  import { adaGalat, galatDariServer, validasiPeminjaman, type Galat } from "$lib/utils/validasi";
  import FormError from "./FormError.svelte";

  let {
    anggota,
    buku,
    sedangMengirim = false,
    pesanGalat = "",
    galatServer = [],
    onsimpan,
  }: {
    anggota: Anggota[];
    buku: Buku[];
    sedangMengirim?: boolean;
    pesanGalat?: string;
    galatServer?: FieldError[];
    onsimpan: (input: PeminjamanInput) => void;
  } = $props();

  let anggotaId = $state<number | "">("");
  let bukuId = $state<number | "">("");
  let tanggalPinjam = $state(hariIni());
  let galatKlien = $state<Galat>({});

  const galatSrv = $derived(galatDariServer(galatServer));
  const pesan = (f: string) => galatKlien[f] ?? galatSrv[f];

  function kirim(e: SubmitEvent) {
    e.preventDefault();
    galatKlien = validasiPeminjaman({ anggotaId, bukuId, tanggalPinjam });
    if (adaGalat(galatKlien)) return;
    const input: PeminjamanInput = { anggotaId: Number(anggotaId), bukuId: Number(bukuId) };
    if (tanggalPinjam) input.tanggalPinjam = tanggalPinjam;
    onsimpan(input);
  }
</script>

<form class="kartu form" onsubmit={kirim} novalidate>
  <h2>Catat Peminjaman</h2>
  <FormError pesan={pesanGalat} errors={galatServer.filter((e) => !["anggotaId", "bukuId", "tanggalPinjam"].includes(e.field))} />

  <div class="field">
    <label for="pm-anggota">Anggota</label>
    <select id="pm-anggota" bind:value={anggotaId} aria-invalid={!!pesan("anggotaId")}>
      <option value="">- pilih anggota -</option>
      {#each anggota as a (a.id)}
        <option value={a.id}>{a.nama} ({a.email})</option>
      {/each}
    </select>
    {#if pesan("anggotaId")}<span class="pesan-field">{pesan("anggotaId")}</span>{/if}
  </div>
  <div class="field">
    <label for="pm-buku">Buku</label>
    <select id="pm-buku" bind:value={bukuId} aria-invalid={!!pesan("bukuId")}>
      <option value="">- pilih buku -</option>
      {#each buku as b (b.id)}
        <option value={b.id}>{b.judul} (stok {b.stok})</option>
      {/each}
    </select>
    {#if pesan("bukuId")}<span class="pesan-field">{pesan("bukuId")}</span>{/if}
  </div>
  <div class="field">
    <label for="pm-tgl">Tanggal pinjam</label>
    <input id="pm-tgl" type="date" bind:value={tanggalPinjam} aria-invalid={!!pesan("tanggalPinjam")} />
    <span class="bantuan">Lama pinjam 7 hari. Kosongkan untuk memakai hari ini.</span>
    {#if pesan("tanggalPinjam")}<span class="pesan-field">{pesan("tanggalPinjam")}</span>{/if}
  </div>

  <button type="submit" class="btn btn-primer" disabled={sedangMengirim}>
    {sedangMengirim ? "Menyimpan..." : "Catat Peminjaman"}
  </button>
</form>

<style>
  .form { margin-bottom: 1.25rem; max-width: 560px; }
</style>
