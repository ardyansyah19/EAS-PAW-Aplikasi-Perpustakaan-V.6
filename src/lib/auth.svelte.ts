// State autentikasi global. Token JWT dan data pengguna disimpan di localStorage
// (dijaga `browser` agar tidak dipakai saat render di server).
import { browser } from "$app/environment";
import type { Anggota, LoginData } from "./types";

const KUNCI_TOKEN = "perpus_token";
const KUNCI_USER = "perpus_user";

function bacaSesi(): { token: string | null; user: Anggota | null } {
  if (!browser) return { token: null, user: null };
  try {
    const token = localStorage.getItem(KUNCI_TOKEN);
    const mentah = localStorage.getItem(KUNCI_USER);
    const user = mentah ? (JSON.parse(mentah) as Anggota) : null;
    // Sesi setengah rusak dianggap tidak ada
    if (!token || !user) return { token: null, user: null };
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

export const auth = $state<{ token: string | null; user: Anggota | null }>(bacaSesi());

export const sudahLogin = () => auth.token !== null && auth.user !== null;
export const adalahAdmin = () => sudahLogin() && auth.user?.role === "admin";
export const adalahMahasiswa = () => sudahLogin() && auth.user?.role === "mahasiswa";

/** Simpan sesi dari respons POST /auth/login (`data.token` dan `data.anggota`). */
export function login(data: LoginData) {
  auth.token = data.token;
  auth.user = data.anggota;
  if (browser) {
    try {
      localStorage.setItem(KUNCI_TOKEN, data.token);
      localStorage.setItem(KUNCI_USER, JSON.stringify(data.anggota));
    } catch {
      /* penyimpanan penuh/diblokir: sesi tetap hidup selama tab terbuka */
    }
  }
}

/** Perbarui data pengguna (mis. setelah ubah profil) tanpa mengubah token. */
export function perbaruiUser(user: Anggota) {
  auth.user = user;
  if (browser) {
    try {
      localStorage.setItem(KUNCI_USER, JSON.stringify(user));
    } catch {
      /* abaikan */
    }
  }
}

export function logout() {
  auth.token = null;
  auth.user = null;
  if (browser) {
    try {
      localStorage.removeItem(KUNCI_TOKEN);
      localStorage.removeItem(KUNCI_USER);
    } catch {
      /* abaikan */
    }
  }
}
