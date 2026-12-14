// Fitur native: ambil foto sampul. Di APK memakai plugin @capacitor/camera; di browser memakai
// pemilih berkas/kamera web. Apa pun sumbernya, hasil SELALU diperkecil dan diubah menjadi
// data URL JPEG (lolos aturan server: data:image/jpeg;base64,... maks ~4 juta karakter).
import { Capacitor } from "@capacitor/core";

export type HasilFoto =
  | { status: "ok"; dataUrl: string }
  | { status: "batal" }
  | { status: "ditolak"; pesan: string }
  | { status: "galat"; pesan: string };

const LEBAR_MAKS = 800;
const BATAS_KARAKTER = 3_500_000; // di bawah batas server (4.000.000)
const BATAS_BERKAS_MB = 20;

/** Perkecil gambar (lebar maks 800px) dan kodekan ulang sebagai JPEG. */
function kecilkan(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const skala = Math.min(1, LEBAR_MAKS / img.width);
      const kanvas = document.createElement("canvas");
      kanvas.width = Math.max(1, Math.round(img.width * skala));
      kanvas.height = Math.max(1, Math.round(img.height * skala));
      const ctx = kanvas.getContext("2d");
      if (!ctx) return reject(new Error("Kanvas tidak tersedia di perangkat ini"));
      ctx.fillStyle = "#ffffff"; // latar putih untuk PNG transparan
      ctx.fillRect(0, 0, kanvas.width, kanvas.height);
      ctx.drawImage(img, 0, 0, kanvas.width, kanvas.height);
      for (const kualitas of [0.7, 0.5, 0.35]) {
        const hasil = kanvas.toDataURL("image/jpeg", kualitas);
        if (hasil.length <= BATAS_KARAKTER) return resolve(hasil);
      }
      reject(new Error("Foto terlalu besar, coba ambil ulang"));
    };
    img.onerror = () => reject(new Error("Berkas bukan gambar yang valid"));
    img.src = dataUrl;
  });
}

function bacaBerkas(berkas: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const pembaca = new FileReader();
    pembaca.onload = () => resolve(String(pembaca.result));
    pembaca.onerror = () => reject(new Error("Gagal membaca berkas"));
    pembaca.readAsDataURL(berkas);
  });
}

function pilihBerkasWeb(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.setAttribute("capture", "environment"); // di ponsel langsung membuka kamera
    input.style.display = "none";
    input.onchange = () => {
      resolve(input.files?.[0] ?? null);
      input.remove();
    };
    input.oncancel = () => {
      resolve(null);
      input.remove();
    };
    document.body.appendChild(input);
    input.click();
  });
}

async function fotoWeb(): Promise<HasilFoto> {
  const berkas = await pilihBerkasWeb();
  if (!berkas) return { status: "batal" };
  if (!berkas.type.startsWith("image/")) return { status: "galat", pesan: "Berkas yang dipilih bukan gambar" };
  if (berkas.size > BATAS_BERKAS_MB * 1024 * 1024) {
    return { status: "galat", pesan: `Ukuran foto maksimal ${BATAS_BERKAS_MB} MB` };
  }
  return { status: "ok", dataUrl: await kecilkan(await bacaBerkas(berkas)) };
}

async function fotoNative(): Promise<HasilFoto> {
  const { Camera, CameraResultType, CameraSource } = await import("@capacitor/camera");
  const foto = await Camera.getPhoto({
    quality: 70,
    width: LEBAR_MAKS,
    allowEditing: false,
    correctOrientation: true,
    saveToGallery: false,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Camera,
  });
  if (!foto.dataUrl) return { status: "galat", pesan: "Kamera tidak mengembalikan gambar" };
  return { status: "ok", dataUrl: await kecilkan(foto.dataUrl) };
}

/** Petakan galat plugin (teks bervariasi per platform) menjadi hasil yang ramah pengguna. */
function petakanGalat(e: unknown): HasilFoto {
  const pesan = e instanceof Error ? e.message : String(e);
  const kecil = pesan.toLowerCase();
  if (kecil.includes("cancel")) return { status: "batal" };
  if (kecil.includes("denied") || kecil.includes("permission") || kecil.includes("not allowed")) {
    return {
      status: "ditolak",
      pesan: "Izin kamera ditolak. Aktifkan izin kamera untuk aplikasi ini di pengaturan perangkat.",
    };
  }
  return { status: "galat", pesan: pesan || "Gagal mengambil foto" };
}

export async function ambilFoto(): Promise<HasilFoto> {
  try {
    return Capacitor.isNativePlatform() ? await fotoNative() : await fotoWeb();
  } catch (e) {
    return petakanGalat(e);
  }
}
