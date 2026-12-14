<script lang="ts">
  // Pengaturan alamat server (untuk APK/ponsel: IP laptop berubah-ubah). Tersimpan di perangkat.
  import { Capacitor } from "@capacitor/core";
  import { alamatBawaan, alamatServer, simpanAlamatServer, ujiKoneksi } from "$lib/api";
  import { toastSukses } from "$lib/stores/toast.svelte";
  import { rapikanAlamatServer } from "$lib/utils/server";

  const adaLocalhost = (a: string) => /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(a);

  let aktif = $state(alamatServer());
  let masukan = $state(alamatServer());
  let hasil = $state<{ ok: boolean; pesan: string } | null>(null);
  let pesanGalat = $state("");
  let sedangUji = $state(false);
  // Buka otomatis hanya saat awal (APK dengan alamat localhost); selanjutnya dipegang pengguna.
  let terbuka = $state(Capacitor.isNativePlatform() && adaLocalhost(alamatServer()));

  // Di APK, "localhost" menunjuk ke ponsel itu sendiri: hampir pasti salah.
  const perluDiatur = $derived(Capacitor.isNativePlatform() && adaLocalhost(aktif));

  async function uji() {
    pesanGalat = "";
    hasil = null;
    const alamat = rapikanAlamatServer(masukan);
    if (!alamat) {
      pesanGalat = "Alamat tidak valid. Contoh: 192.168.1.5:3000";
      return;
    }
    masukan = alamat;
    sedangUji = true;
    try {
      hasil = await ujiKoneksi(alamat);
    } finally {
      sedangUji = false;
    }
  }

  function simpan() {
    pesanGalat = "";
    const alamat = rapikanAlamatServer(masukan);
    if (!alamat) {
      pesanGalat = "Alamat tidak valid. Contoh: 192.168.1.5:3000";
      return;
    }
    simpanAlamatServer(alamat);
    aktif = alamat;
    masukan = alamat;
    toastSukses("Alamat server disimpan");
  }

  function setelUlang() {
    simpanAlamatServer(null);
    aktif = alamatServer();
    masukan = aktif;
    hasil = null;
    pesanGalat = "";
    toastSukses("Kembali ke alamat bawaan");
  }
</script>

<details class="server kartu" bind:open={terbuka}>
  <summary>Pengaturan server</summary>

  {#if perluDiatur}
    <p class="galat" role="alert">
      Alamat server masih <strong>localhost</strong>. Di ponsel ini berarti ponsel itu sendiri, bukan laptop. Isi dengan IP laptop,
      lalu tekan Uji koneksi.
    </p>
  {/if}

  <p class="aktif">Alamat dipakai: <code>{aktif}</code></p>

  <div class="field">
    <label for="ps-alamat">Alamat server (IP:port atau URL)</label>
    <input
      id="ps-alamat"
      type="text"
      inputmode="url"
      autocapitalize="off"
      autocomplete="off"
      spellcheck="false"
      placeholder="192.168.1.5:3000"
      bind:value={masukan}
    />
  </div>

  {#if pesanGalat}<p class="galat" role="alert">{pesanGalat}</p>{/if}
  {#if hasil}<p class={hasil.ok ? "sukses" : "galat"} role="status">{hasil.pesan}</p>{/if}

  <div class="aksi">
    <button type="button" class="btn" onclick={uji} disabled={sedangUji}>
      {sedangUji ? "Menguji..." : "Uji koneksi"}
    </button>
    <button type="button" class="btn btn-primer" onclick={simpan}>Simpan</button>
    <button type="button" class="btn" onclick={setelUlang} disabled={aktif === alamatBawaan()}>Setel ulang</button>
  </div>
</details>

<style>
  .server { margin-top: 1rem; }
  summary {
    display: flex;
    align-items: center;
    min-height: var(--tinggi-sentuh);
    cursor: pointer;
    font-weight: 600;
  }
  .aktif { margin: 0.25rem 0 0.75rem; overflow-wrap: anywhere; }
  .aksi { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem; }
</style>
