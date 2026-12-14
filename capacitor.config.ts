import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Konfigurasi Capacitor (APK Android).
 *
 * - `webDir: "build"`: hasil `npm run build` (adapter-static).
 * - `androidScheme: "http"` + `cleartext: true`: WebView memakai origin `http://localhost`, sehingga
 *   boleh memanggil API HTTP (mode LAN) tanpa diblokir mixed content, dan API HTTPS (hosting)
 *   tetap berfungsi. Origin `http://localhost` HARUS ada di `CORS_ORIGINS` backend
 *   (sudah termasuk pada bawaan `.env.example` backend).
 * - Untuk produksi sungguhan, pakai API HTTPS dan hapus `cleartext`.
 */
const config: CapacitorConfig = {
  appId: "com.untag.perpustakaan",
  appName: "Perpustakaan Universitas",
  webDir: "build",
  server: {
    androidScheme: "http",
    cleartext: true,
  },
};

export default config;
import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Konfigurasi Capacitor (APK Android).
 *
 * - `webDir: "build"`: hasil `npm run build` (adapter-static).
 * - `androidScheme: "http"` + `cleartext: true`: WebView memakai origin `http://localhost`, sehingga
 *   boleh memanggil API HTTP (mode LAN) tanpa diblokir mixed content, dan API HTTPS (hosting)
 *   tetap berfungsi. Origin `http://localhost` HARUS ada di `CORS_ORIGINS` backend
 *   (sudah termasuk pada bawaan `.env.example` backend).
 * - Untuk produksi sungguhan, pakai API HTTPS dan hapus `cleartext`.
 */
const config: CapacitorConfig = {
  appId: "com.untag.perpustakaan",
  appName: "Perpustakaan Universitas",
  webDir: "build",
  server: {
    androidScheme: "http",
    cleartext: true,
  },
};

export default config;
