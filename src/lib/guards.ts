// Guard rute untuk +page.ts. HANYA pengaturan tampilan: keamanan sebenarnya ada di server.
import { redirect } from "@sveltejs/kit";
import { browser } from "$app/environment";
import { adalahAdmin, adalahMahasiswa, sudahLogin } from "./auth.svelte";

export function wajibLogin() {
  if (!browser) return;
  if (!sudahLogin()) throw redirect(302, "/login");
}

export function wajibAdmin() {
  if (!browser) return;
  if (!sudahLogin()) throw redirect(302, "/login");
  if (!adalahAdmin()) throw redirect(302, "/buku");
}

export function wajibMahasiswa() {
  if (!browser) return;
  if (!sudahLogin()) throw redirect(302, "/login");
  if (!adalahMahasiswa()) throw redirect(302, "/dashboard");
}

/** Halaman tamu (login/daftar): bila sudah login, alihkan ke halaman utama sesuai peran. */
export function wajibTamu() {
  if (!browser) return;
  if (sudahLogin()) throw redirect(302, adalahAdmin() ? "/dashboard" : "/buku");
}
