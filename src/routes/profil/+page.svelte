<script lang="ts">
  import { apiAuth, ApiError, pesanDari } from "$lib/api";
  import { auth, perbaruiUser } from "$lib/auth.svelte";
  import FormError from "$lib/components/FormError.svelte";
  import { toastSukses } from "$lib/stores/toast.svelte";
  import type { FieldError } from "$lib/types";
  import { adaGalat, galatDariServer, validasiProfil, type Galat } from "$lib/utils/validasi";

  /* svelte-ignore state_referenced_locally */
  let nama = $state(auth.user?.nama ?? "");
  /* svelte-ignore state_referenced_locally */
  let nim = $state(auth.user?.nim ?? "");
  let galatForm = $state<Galat>({});
  let galatServer = $state<FieldError[]>([]);
  let pesanGalat = $state("");
  let sedangMengirim = $state(false);

  const pesan = (f: string) => galatForm[f] ?? galatDariServer(galatServer)[f];

  async function kirim(e: SubmitEvent) {
    e.preventDefault();
    pesanGalat = "";
    galatServer = [];
    galatForm = validasiProfil({ nama, nim });
    if (adaGalat(galatForm)) return;

    sedangMengirim = true;
    try {
      const baru = await apiAuth.updateProfil({ nama: nama.trim(), ...(nim.trim() ? { nim: nim.trim() } : {}) });
      perbaruiUser(baru);
      toastSukses("Profil berhasil diperbarui");
    } catch (err) {
      pesanGalat = pesanDari(err);
      if (err instanceof ApiError) galatServer = err.errors;
    } finally {
      sedangMengirim = false;
    }
  }
</script>

<svelte:head><title>Profil · Perpustakaan</title></svelte:head>

<div class="judul-halaman"><h1>Profil Saya</h1></div>

<form class="kartu form" onsubmit={kirim} novalidate>
  <FormError pesan={pesanGalat} />
  <div class="field">
    <label for="pf-email">Email</label>
    <input id="pf-email" value={auth.user?.email ?? ""} disabled />
  </div>
  <div class="field">
    <label for="pf-role">Role</label>
    <input id="pf-role" value={auth.user?.role ?? ""} disabled />
  </div>
  <div class="field">
    <label for="pf-nama">Nama</label>
    <input id="pf-nama" bind:value={nama} maxlength="100" aria-invalid={!!pesan("nama")} />
    {#if pesan("nama")}<span class="pesan-field">{pesan("nama")}</span>{/if}
  </div>
  <div class="field">
    <label for="pf-nim">NIM</label>
    <input id="pf-nim" bind:value={nim} maxlength="20" aria-invalid={!!pesan("nim")} />
    {#if pesan("nim")}<span class="pesan-field">{pesan("nim")}</span>{/if}
  </div>
  <button type="submit" class="btn btn-primer" disabled={sedangMengirim}>
    {sedangMengirim ? "Menyimpan..." : "Simpan Profil"}
  </button>
</form>

<style>
  .form { max-width: 480px; }
</style>
