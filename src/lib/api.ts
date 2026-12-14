// Pembungkus fetch + fungsi per operasi. Semua respons server memakai envelope
// { success, message, data, meta, errors } (docs/03).
import { browser } from "$app/environment";
import { goto } from "$app/navigation";
import { PUBLIC_API_URL } from "$env/static/public";
import { auth, logout } from "./auth.svelte";
import { toastGalat } from "./stores/toast.svelte";
import type {
  Anggota,
  AnggotaInput,
  Buku,
  BukuInput,
  BukuQuery,
  Envelope,
  FieldError,
  LoginData,
  Meta,
  Peminjaman,
  PeminjamanInput,
  RegisterInput,
  Ringkasan,
} from "./types";

// Alamat bawaan disisipkan saat build (PUBLIC_API_URL). Pengguna dapat menimpanya dari layar Masuk
// ("Pengaturan server") tanpa build ulang; penting untuk APK yang IP laptopnya berubah-ubah.
const BAWAAN = PUBLIC_API_URL.replace(/\/+$/, "");
const KUNCI_SERVER = "perpus_alamat_server";

export const alamatBawaan = () => BAWAAN;

export function alamatServer(): string {
  if (browser) {
    try {
      const tersimpan = localStorage.getItem(KUNCI_SERVER);
      if (tersimpan) return tersimpan;
    } catch {
      /* penyimpanan tidak tersedia: pakai bawaan */
    }
  }
  return BAWAAN;
}

/** Simpan alamat server pilihan pengguna; null = kembali ke bawaan build. */
export function simpanAlamatServer(alamat: string | null) {
  if (!browser) return;
  try {
    if (alamat) localStorage.setItem(KUNCI_SERVER, alamat);
    else localStorage.removeItem(KUNCI_SERVER);
  } catch {
    /* abaikan */
  }
}

/** Uji sambungan ke GET {alamat}/health (batas 6 detik). */
export async function ujiKoneksi(alamat: string): Promise<{ ok: boolean; pesan: string }> {
  const pembatal = new AbortController();
  const timer = setTimeout(() => pembatal.abort(), 6000);
  try {
    const res = await fetch(`${alamat}/health`, { signal: pembatal.signal });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.success) return { ok: true, pesan: "Terhubung ke server perpustakaan." };
    return { ok: false, pesan: `Server menjawab ${res.status}, tetapi bukan API perpustakaan. Periksa alamat dan port.` };
  } catch {
    return {
      ok: false,
      pesan:
        "Tidak dapat terhubung. Periksa: IP laptop benar, backend hidup, port 3000 diizinkan firewall, ponsel satu Wi-Fi dengan laptop, dan CORS_ORIGINS backend.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export class ApiError extends Error {
  status: number;
  errors: FieldError[];
  constructor(message: string, status: number, errors: FieldError[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

interface Opsi {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** true untuk endpoint yang 401-nya berarti kredensial salah, bukan sesi berakhir (login). */
  tanpaCek401?: boolean;
}

let sedangMengakhiriSesi = false;

function sesiBerakhir() {
  if (sedangMengakhiriSesi) return;
  sedangMengakhiriSesi = true;
  logout();
  toastGalat("Sesi berakhir, silakan masuk lagi.");
  if (browser) {
    void goto("/login").finally(() => {
      sedangMengakhiriSesi = false;
    });
  } else {
    sedangMengakhiriSesi = false;
  }
}

/** Inti: kembalikan data DAN meta (meta hanya ada pada GET /buku). */
export async function requestDenganMeta<T>(
  path: string,
  { method = "GET", body, tanpaCek401 = false }: Opsi = {},
): Promise<{ data: T; meta?: Meta; message?: string }> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth.token) headers["Authorization"] = `Bearer ${auth.token}`;

  let res: Response;
  try {
    res = await fetch(`${alamatServer()}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Tidak dapat terhubung ke server", 0);
  }

  let json: Envelope<T> | null = null;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    json = null;
  }

  if (res.status === 401 && !tanpaCek401 && auth.token) {
    sesiBerakhir();
    throw new ApiError(json?.message ?? "Sesi berakhir", 401);
  }

  if (!res.ok || !json || json.success === false) {
    throw new ApiError(
      json?.message ?? (json ? "Terjadi kesalahan" : "Respons server tidak valid"),
      res.status,
      json?.errors ?? [],
    );
  }

  return { data: json.data as T, meta: json.meta, message: json.message };
}

/** Bentuk sederhana (pola materi Bab 12): hanya mengembalikan `data`. */
export async function request<T>(path: string, opsi: Opsi = {}): Promise<T> {
  return (await requestDenganMeta<T>(path, opsi)).data;
}

/** Ubah galat bebas (unknown) menjadi pesan yang aman ditampilkan. */
export function pesanDari(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  if (e instanceof Error) return e.message;
  return "Terjadi kesalahan tak terduga";
}

function query(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "" || v === false) continue;
    sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

// ---------------------------------------------------------------- autentikasi
export const apiAuth = {
  login: (email: string, password: string) =>
    request<LoginData>("/auth/login", { method: "POST", body: { email, password }, tanpaCek401: true }),
  register: (input: RegisterInput) => request<Anggota>("/auth/register", { method: "POST", body: input }),
  me: () => request<Anggota>("/auth/me"),
  updateProfil: (input: { nama: string; nim?: string }) =>
    request<Anggota>("/auth/me", { method: "PUT", body: input }),
};

// ---------------------------------------------------------------------- buku
export const apiBuku = {
  /** Mengembalikan { data, meta } karena pagination ada di meta. */
  list: (q: BukuQuery = {}) =>
    requestDenganMeta<Buku[]>(`/buku${query({ ...q })}`),
  get: (id: number) => request<Buku>(`/buku/${id}`),
  create: (input: BukuInput) => request<Buku>("/buku", { method: "POST", body: input }),
  /** PUT butuh body penuh. `sampul` hanya ikut bila diubah (undefined = tetap, null = hapus). */
  update: (id: number, input: BukuInput) => request<Buku>(`/buku/${id}`, { method: "PUT", body: input }),
  delete: (id: number) => request<null>(`/buku/${id}`, { method: "DELETE" }),
};

// ------------------------------------------------------------------- anggota
export const apiAnggota = {
  list: () => request<Anggota[]>("/anggota"),
  get: (id: number) => request<Anggota>(`/anggota/${id}`),
  create: (input: AnggotaInput) => request<Anggota>("/anggota", { method: "POST", body: input }),
  /** `role` wajib selalu dikirim; `password` kosong = tidak diganti. */
  update: (id: number, input: AnggotaInput) => request<Anggota>(`/anggota/${id}`, { method: "PUT", body: input }),
  delete: (id: number) => request<null>(`/anggota/${id}`, { method: "DELETE" }),
};

// ---------------------------------------------------------------- peminjaman
export const apiPeminjaman = {
  /** Server menyaring untuk mahasiswa dari token; JANGAN kirim anggotaId. */
  list: () => request<Peminjaman[]>("/peminjaman"),
  get: (id: number) => request<Peminjaman>(`/peminjaman/${id}`),
  create: (input: PeminjamanInput) => request<Peminjaman>("/peminjaman", { method: "POST", body: input }),
  kembalikan: (id: number, tanggalKembali?: string) =>
    request<Peminjaman>(`/peminjaman/${id}`, {
      method: "PUT",
      body: tanggalKembali ? { tanggalKembali } : {},
    }),
};

// ----------------------------------------------------------------- dashboard
export const apiDashboard = {
  ringkasan: () => request<Ringkasan>("/dashboard/ringkasan"),
};

// ---------------------------------------------------------- kategori (turunan)
/** Tidak ada endpoint kategori: diturunkan dari data buku (maks 50 buku per permintaan). */
export async function muatKategori(): Promise<string[]> {
  const { data } = await apiBuku.list({ limit: 50, sort: "judul", order: "asc" });
  return [...new Set(data.map((b) => b.kategori))].sort((a, b) => a.localeCompare(b, "id"));
}
