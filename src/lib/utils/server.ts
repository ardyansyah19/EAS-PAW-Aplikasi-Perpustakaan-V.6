// Merapikan alamat server yang diketik pengguna (mis. "192.168.1.5:3000" -> "http://192.168.1.5:3000/api").
// Mengembalikan null bila tidak dapat dipakai.
export function rapikanAlamatServer(masukan: string): string | null {
  let s = masukan.trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `http://${s}`;
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    return null;
  }
  if (!url.hostname) return null;
  let path = url.pathname.replace(/\/+$/, "");
  if (path === "") path = "/api"; // pengguna cukup mengetik IP:port
  return `${url.protocol}//${url.host}${path}`;
}
