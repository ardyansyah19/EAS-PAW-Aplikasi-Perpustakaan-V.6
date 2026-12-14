// Daftar menu navigasi menurut status login dan peran (dipakai Navbar dan BottomNav).
import { adalahAdmin, adalahMahasiswa, sudahLogin } from "./auth.svelte";

export interface ItemMenu {
  href: string;
  label: string;
  ikon: string;
}

export function menuUtama(): ItemMenu[] {
  if (adalahAdmin()) {
    return [
      { href: "/dashboard", label: "Dashboard", ikon: "grid" },
      { href: "/buku", label: "Buku", ikon: "buku" },
      { href: "/anggota", label: "Anggota", ikon: "anggota" },
      { href: "/peminjaman", label: "Peminjaman", ikon: "pinjam" },
      { href: "/profil", label: "Profil", ikon: "user" },
    ];
  }
  if (adalahMahasiswa()) {
    return [
      { href: "/", label: "Beranda", ikon: "home" },
      { href: "/buku", label: "Buku", ikon: "buku" },
      { href: "/riwayat", label: "Riwayat", ikon: "riwayat" },
      { href: "/profil", label: "Profil", ikon: "user" },
    ];
  }
  return [
    { href: "/", label: "Beranda", ikon: "home" },
    { href: "/buku", label: "Buku", ikon: "buku" },
    { href: "/login", label: "Masuk", ikon: "masuk" },
    { href: "/register", label: "Daftar", ikon: "daftar" },
  ];
}

export const loginAktif = () => sudahLogin();
