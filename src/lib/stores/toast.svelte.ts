// Notifikasi singkat (toast). State global memakai $state (Svelte 5 runes).

export type JenisToast = "sukses" | "galat" | "info";

export interface ItemToast {
  id: number;
  jenis: JenisToast;
  pesan: string;
}

export const toast = $state<{ daftar: ItemToast[] }>({ daftar: [] });

let urutan = 0;

export function tampilkanToast(pesan: string, jenis: JenisToast = "info", durasi = 4000) {
  const id = ++urutan;
  toast.daftar.push({ id, jenis, pesan });
  setTimeout(() => tutupToast(id), durasi);
}

export function tutupToast(id: number) {
  const i = toast.daftar.findIndex((t) => t.id === id);
  if (i !== -1) toast.daftar.splice(i, 1);
}

export const toastSukses = (pesan: string) => tampilkanToast(pesan, "sukses");
export const toastGalat = (pesan: string) => tampilkanToast(pesan, "galat", 6000);
export const toastInfo = (pesan: string) => tampilkanToast(pesan, "info");
