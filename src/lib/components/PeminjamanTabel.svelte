<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Peminjaman } from "$lib/types";
  import { formatRupiah, formatTanggalSingkat } from "$lib/utils/format";
  import StatusBadge from "./StatusBadge.svelte";

  // Tabel peminjaman bersama (admin dan riwayat mahasiswa). `aksi` opsional: kolom tombol per baris.
  let {
    daftar,
    tampilAnggota = true,
    aksi,
  }: { daftar: Peminjaman[]; tampilAnggota?: boolean; aksi?: Snippet<[Peminjaman]> } = $props();
</script>

<div class="tabel-bungkus">
  <table>
    <thead>
      <tr>
        {#if tampilAnggota}<th>Anggota</th>{/if}
        <th>Buku</th>
        <th>Pinjam</th>
        <th>Jatuh tempo</th>
        <th>Kembali</th>
        <th>Status</th>
        <th class="angka">Denda</th>
        {#if aksi}<th>Aksi</th>{/if}
      </tr>
    </thead>
    <tbody>
      {#each daftar as p (p.id)}
        {@const telat = p.status === "dipinjam" && p.terlambat}
        <tr class:telat>
          {#if tampilAnggota}<td>{p.anggota.nama}</td>{/if}
          <td class="judul">{p.buku.judul}</td>
          <td>{formatTanggalSingkat(p.tanggalPinjam)}</td>
          <td>{formatTanggalSingkat(p.tanggalJatuhTempo)}</td>
          <td>{formatTanggalSingkat(p.tanggalKembali)}</td>
          <td>
            <StatusBadge jenis={telat ? "terlambat" : p.status} />
          </td>
          <td class="angka">
            {#if p.status === "dikembalikan"}
              {formatRupiah(p.denda)}
            {:else if telat}
              <span class="denda-jalan" title="Denda berjalan">{formatRupiah(p.dendaBerjalan)}</span>
            {:else}
              -
            {/if}
          </td>
          {#if aksi}<td>{@render aksi(p)}</td>{/if}
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .judul { white-space: normal; min-width: 160px; }
  tr.telat { background: var(--bahaya-latar); }
  .denda-jalan { color: var(--bahaya); font-weight: 700; }
</style>
