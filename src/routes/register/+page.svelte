<script lang="ts">
  import { goto } from "$app/navigation";
  import { apiAuth, ApiError, pesanDari } from "$lib/api";
  import FormError from "$lib/components/FormError.svelte";
  import { toastSukses } from "$lib/stores/toast.svelte";
  import type { FieldError } from "$lib/types";
  import { adaGalat, galatDariServer, validasiRegister, type Galat } from "$lib/utils/validasi";

  let nama = $state("");
  let email = $state("");
  let nim = $state("");
  let password = $state("");
  let konfirmasi = $state("");
  let galatForm = $state<Galat>({});
  let galatServer = $state<FieldError[]>([]);
  let pesanGalat = $state("");
  let sedangMengirim = $state(false);

  const pesan = (f: string) => galatForm[f] ?? galatDariServer(galatServer)[f];

  async function kirim(e: SubmitEvent) {
    e.preventDefault();
    pesanGalat = "";
    galatServer = [];
    galatForm = validasiRegister({ nama, email, password, konfirmasi, nim });
    if (adaGalat(galatForm)) return;

    sedangMengirim = true;
    try {
      await apiAuth.register({
        nama: nama.trim(),
        email: email.trim(),
        password,
        ...(nim.trim() ? { nim: nim.trim() } : {}),
      });
      toastSukses("Registrasi berhasil. Silakan masuk.");
      await goto("/login"); // register tidak mengembalikan token
    } catch (err) {
      pesanGalat = pesanDari(err);
      if (err instanceof ApiError) galatServer = err.errors;
    } finally {
      sedangMengirim = false;
    }
  }
</script>

<svelte:head><title>Daftar · Perpustakaan</title></svelte:head>

<div class="tengah">
  <form class="kartu" onsubmit={kirim} novalidate>
    <h1>Daftar Mahasiswa</h1>
    <FormError pesan={pesanGalat} />

    <div class="field">
      <label for="rg-nama">Nama lengkap</label>
      <input id="rg-nama" bind:value={nama} maxlength="100" autocomplete="name" aria-invalid={!!pesan("nama")} />
      {#if pesan("nama")}<span class="pesan-field">{pesan("nama")}</span>{/if}
    </div>
    <div class="field">
      <label for="rg-email">Email</label>
      <input id="rg-email" type="email" bind:value={email} maxlength="150" autocomplete="email" aria-invalid={!!pesan("email")} />
      {#if pesan("email")}<span class="pesan-field">{pesan("email")}</span>{/if}
    </div>
    <div class="field">
      <label for="rg-nim">NIM (opsional)</label>
      <input id="rg-nim" bind:value={nim} maxlength="20" aria-invalid={!!pesan("nim")} />
      {#if pesan("nim")}<span class="pesan-field">{pesan("nim")}</span>{/if}
    </div>
    <div class="field">
      <label for="rg-password">Password (minimal 8 karakter)</label>
      <input id="rg-password" type="password" bind:value={password} maxlength="72" autocomplete="new-password" aria-invalid={!!pesan("password")} />
      {#if pesan("password")}<span class="pesan-field">{pesan("password")}</span>{/if}
    </div>
    <div class="field">
      <label for="rg-konfirmasi">Konfirmasi password</label>
      <input id="rg-konfirmasi" type="password" bind:value={konfirmasi} maxlength="72" autocomplete="new-password" aria-invalid={!!pesan("konfirmasi")} />
      {#if pesan("konfirmasi")}<span class="pesan-field">{pesan("konfirmasi")}</span>{/if}
    </div>

    <button type="submit" class="btn btn-primer btn-blok" disabled={sedangMengirim}>
      {sedangMengirim ? "Memproses..." : "Daftar"}
    </button>
    <p class="bawah">Sudah punya akun? <a href="/login">Masuk</a></p>
  </form>
</div>

<style>
  .tengah { max-width: 420px; margin: 1rem auto; }
  .bawah { margin: 1rem 0 0; text-align: center; }
</style>
