<script lang="ts">
  import { goto } from "$app/navigation";
  import { apiAuth, ApiError, pesanDari } from "$lib/api";
  import { login } from "$lib/auth.svelte";
  import FormError from "$lib/components/FormError.svelte";
  import PengaturanServer from "$lib/components/PengaturanServer.svelte";
  import { toastSukses } from "$lib/stores/toast.svelte";
  import { adaGalat, galatDariServer, validasiLogin, type Galat } from "$lib/utils/validasi";

  let email = $state("");
  let password = $state("");
  let galatForm = $state<Galat>({});
  let pesanGalat = $state("");
  let sedangMengirim = $state(false);

  async function kirim(e: SubmitEvent) {
    e.preventDefault();
    pesanGalat = "";
    galatForm = validasiLogin({ email, password });
    if (adaGalat(galatForm)) return;

    sedangMengirim = true;
    try {
      const data = await apiAuth.login(email.trim(), password);
      login(data);
      toastSukses(`Selamat datang, ${data.anggota.nama}`);
      await goto(data.anggota.role === "admin" ? "/dashboard" : "/buku");
    } catch (err) {
      // 401 di sini = kredensial salah (bukan sesi berakhir): tampilkan pesan server di form.
      pesanGalat = pesanDari(err);
      if (err instanceof ApiError && err.errors.length) galatForm = galatDariServer(err.errors);
    } finally {
      sedangMengirim = false;
    }
  }
</script>

<svelte:head><title>Masuk · Perpustakaan</title></svelte:head>

<div class="tengah">
  <form class="kartu masuk-kartu" onsubmit={kirim} novalidate>
    <h1>Masuk</h1>
    <p class="redup sub">Akses akun perpustakaan Anda untuk meminjam atau mengelola koleksi.</p>
    <FormError pesan={pesanGalat} />

    <div class="field">
      <label for="lg-email">Email</label>
      <input id="lg-email" type="email" bind:value={email} autocomplete="username" aria-invalid={!!galatForm.email} />
      {#if galatForm.email}<span class="pesan-field">{galatForm.email}</span>{/if}
    </div>
    <div class="field">
      <label for="lg-password">Password</label>
      <input id="lg-password" type="password" bind:value={password} autocomplete="current-password" aria-invalid={!!galatForm.password} />
      {#if galatForm.password}<span class="pesan-field">{galatForm.password}</span>{/if}
    </div>

    <button type="submit" class="btn btn-primer btn-blok" disabled={sedangMengirim}>
      {sedangMengirim ? "Memproses..." : "Masuk"}
    </button>
    <p class="bawah">Belum punya akun? <a href="/register">Daftar</a></p>
  </form>

  <PengaturanServer />
</div>

<style>
  .tengah { max-width: 430px; margin: 1.5rem auto; }
  .masuk-kartu { padding: 1.6rem 1.4rem; }
  .sub { font-size: 0.92rem; margin-bottom: 1.1rem; }
  .bawah { margin: 1.1rem 0 0; text-align: center; font-size: 0.92rem; }
</style>
