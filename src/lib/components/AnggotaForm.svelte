<script lang="ts">
  import type { Anggota, AnggotaInput, FieldError } from "$lib/types";
  import { adaGalat, galatDariServer, validasiAnggota, type Galat } from "$lib/utils/validasi";
  import FormError from "./FormError.svelte";

  let {
    awal = null,
    idSaya,
    sedangMengirim = false,
    pesanGalat = "",
    galatServer = [],
    onsimpan,
    onbatal,
  }: {
    awal?: Anggota | null;
    /** id admin yang sedang login: role akun sendiri tidak boleh diubah (ditolak server). */
    idSaya?: number;
    sedangMengirim?: boolean;
    pesanGalat?: string;
    galatServer?: FieldError[];
    onsimpan: (input: AnggotaInput) => void;
    onbatal: () => void;
  } = $props();

  /* svelte-ignore state_referenced_locally */
  let nama = $state(awal?.nama ?? "");
  /* svelte-ignore state_referenced_locally */
  let email = $state(awal?.email ?? "");
  /* svelte-ignore state_referenced_locally */
  let nim = $state(awal?.nim ?? "");
  /* svelte-ignore state_referenced_locally */
  let role = $state<string>(awal?.role ?? "mahasiswa");
  let password = $state("");
  let galatKlien = $state<Galat>({});

  const sedangEdit = $derived(awal !== null);
  const akunSendiri = $derived(awal !== null && awal.id === idSaya);
  const galatSrv = $derived(galatDariServer(galatServer));
  const pesan = (f: string) => galatKlien[f] ?? galatSrv[f];

  function kirim(e: SubmitEvent) {
    e.preventDefault();
    galatKlien = validasiAnggota({ nama, email, password, nim, role }, sedangEdit);
    if (adaGalat(galatKlien)) return;
    const input: AnggotaInput = {
      nama: nama.trim(),
      email: email.trim(),
      nim: nim.trim() || null,
      role: role as AnggotaInput["role"], // `role` wajib selalu dikirim
    };
    if (password) input.password = password;
    onsimpan(input);
  }
</script>

<form class="kartu form" onsubmit={kirim} novalidate>
  <h2>{sedangEdit ? "Ubah Anggota" : "Tambah Anggota"}</h2>
  <FormError pesan={pesanGalat} errors={galatServer.filter((e) => !["nama", "email", "password", "nim", "role"].includes(e.field))} />

  <div class="field">
    <label for="ag-nama">Nama</label>
    <input id="ag-nama" bind:value={nama} maxlength="100" aria-invalid={!!pesan("nama")} />
    {#if pesan("nama")}<span class="pesan-field">{pesan("nama")}</span>{/if}
  </div>
  <div class="field">
    <label for="ag-email">Email</label>
    <input id="ag-email" type="email" bind:value={email} maxlength="150" autocomplete="off" aria-invalid={!!pesan("email")} />
    {#if pesan("email")}<span class="pesan-field">{pesan("email")}</span>{/if}
  </div>
  <div class="field">
    <label for="ag-nim">NIM (opsional)</label>
    <input id="ag-nim" bind:value={nim} maxlength="20" aria-invalid={!!pesan("nim")} />
    {#if pesan("nim")}<span class="pesan-field">{pesan("nim")}</span>{/if}
  </div>
  <div class="field">
    <label for="ag-role">Role</label>
    <select id="ag-role" bind:value={role} disabled={akunSendiri} aria-invalid={!!pesan("role")}>
      <option value="mahasiswa">Mahasiswa</option>
      <option value="admin">Admin</option>
    </select>
    {#if akunSendiri}<span class="bantuan">Role akun sendiri tidak dapat diubah.</span>{/if}
    {#if pesan("role")}<span class="pesan-field">{pesan("role")}</span>{/if}
  </div>
  <div class="field">
    <label for="ag-password">{sedangEdit ? "Password baru (kosongkan bila tidak diganti)" : "Password"}</label>
    <input id="ag-password" type="password" bind:value={password} maxlength="72" autocomplete="new-password" aria-invalid={!!pesan("password")} />
    {#if pesan("password")}<span class="pesan-field">{pesan("password")}</span>{/if}
  </div>

  <div class="baris">
    <button type="submit" class="btn btn-primer" disabled={sedangMengirim}>
      {sedangMengirim ? "Menyimpan..." : sedangEdit ? "Simpan Perubahan" : "Tambah Anggota"}
    </button>
    <button type="button" class="btn" onclick={onbatal} disabled={sedangMengirim}>Batal</button>
  </div>
</form>

<style>
  .form { margin-bottom: 1.25rem; max-width: 560px; }
</style>
