<script lang="ts">
  import { ambilFoto } from "$lib/native/kamera";
  import Ikon from "./Ikon.svelte";

  // `foto` (data URL atau null) di-bind ke form induk. Komponen ini juga menampilkan pratinjau.
  let {
    foto = $bindable<string | null>(null),
    disabled = false,
    galat = "",
  }: { foto?: string | null; disabled?: boolean; galat?: string } = $props();

  let sedangMengambil = $state(false);
  let pesan = $state("");
  let pesanIzin = $state(false);

  async function ambil() {
    pesan = "";
    pesanIzin = false;
    sedangMengambil = true;
    try {
      const hasil = await ambilFoto();
      if (hasil.status === "ok") foto = hasil.dataUrl;
      else if (hasil.status === "batal") pesan = "Pengambilan foto dibatalkan.";
      else {
        pesan = hasil.pesan;
        pesanIzin = true;
      }
    } finally {
      sedangMengambil = false;
    }
  }
</script>

<div class="kamera">
  {#if foto}
    <img class="pratinjau" src={foto} alt="Pratinjau sampul buku" />
  {/if}
  <div class="baris">
    <button type="button" class="btn" onclick={ambil} disabled={disabled || sedangMengambil}>
      <Ikon nama="kamera" ukuran={20} />
      {sedangMengambil ? "Membuka kamera..." : foto ? "Ganti foto sampul" : "Ambil foto sampul"}
    </button>
    {#if foto}
      <button type="button" class="btn btn-garis-bahaya" onclick={() => (foto = null)} {disabled}>Hapus foto</button>
    {/if}
  </div>
  {#if pesan}
    <p class={pesanIzin ? "galat" : "bantuan"} role={pesanIzin ? "alert" : "status"}>{pesan}</p>
  {/if}
  {#if galat}<p class="pesan-field">{galat}</p>{/if}
</div>

<style>
  .kamera { display: flex; flex-direction: column; gap: 0.6rem; }
  .pratinjau {
    width: 140px;
    aspect-ratio: 3 / 4;
    object-fit: cover;
    border-radius: 8px;
    border: 1px solid var(--garis);
  }
</style>
