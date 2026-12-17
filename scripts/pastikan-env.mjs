// Membuat frontend/.env dari .env.example bila belum ada.
// Tanpa .env, `npm run dev|build|check` gagal dengan pesan membingungkan
// ("PUBLIC_API_URL is not exported by $env/static/public").
import fs from "node:fs";

const env = new URL("../.env", import.meta.url);
const contoh = new URL("../.env.example", import.meta.url);

if (!fs.existsSync(env)) {
  if (!fs.existsSync(contoh)) {
    console.error("[env] .env.example tidak ditemukan; buat frontend/.env berisi PUBLIC_API_URL=http://localhost:3000/api");
    process.exit(1);
  }
  fs.copyFileSync(contoh, env);
  console.log("[env] frontend/.env belum ada, dibuat dari .env.example (PUBLIC_API_URL=http://localhost:3000/api).");// Membuat frontend/.env dari .env.example bila belum ada.
// Tanpa .env, `npm run dev|build|check` gagal dengan pesan membingungkan
// ("PUBLIC_API_URL is not exported by $env/static/public").
import fs from "node:fs";

const env = new URL("../.env", import.meta.url);
const contoh = new URL("../.env.example", import.meta.url);

if (!fs.existsSync(env)) {
  if (!fs.existsSync(contoh)) {
    console.error("[env] .env.example tidak ditemukan; buat frontend/.env berisi PUBLIC_API_URL=http://localhost:3000/api");
    process.exit(1);
  }
  fs.copyFileSync(contoh, env);
  console.log("[env] frontend/.env belum ada, dibuat dari .env.example (PUBLIC_API_URL=http://localhost:3000/api).");
}
// Membuat frontend/.env dari .env.example bila belum ada.
// Tanpa .env, `npm run dev|build|check` gagal dengan pesan membingungkan
// ("PUBLIC_API_URL is not exported by $env/static/public").
import fs from "node:fs";

const env = new URL("../.env", import.meta.url);
const contoh = new URL("../.env.example", import.meta.url);

if (!fs.existsSync(env)) {
  if (!fs.existsSync(contoh)) {
    console.error("[env] .env.example tidak ditemukan; buat frontend/.env berisi PUBLIC_API_URL=http://localhost:3000/api");
    process.exit(1);
  }
  fs.copyFileSync(contoh, env);
  console.log("[env] frontend/.env belum ada, dibuat dari .env.example (PUBLIC_API_URL=http://localhost:3000/api).");
}

}
// Membuat frontend/.env dari .env.example bila belum ada.
// Tanpa .env, `npm run dev|build|check` gagal dengan pesan membingungkan
// ("PUBLIC_API_URL is not exported by $env/static/public").
import fs from "node:fs";

const env = new URL("../.env", import.meta.url);
const contoh = new URL("../.env.example", import.meta.url);

if (!fs.existsSync(env)) {
  if (!fs.existsSync(contoh)) {
    console.error("[env] .env.example tidak ditemukan; buat frontend/.env berisi PUBLIC_API_URL=http://localhost:3000/api");
    process.exit(1);
  }
  fs.copyFileSync(contoh, env);
  console.log("[env] frontend/.env belum ada, dibuat dari .env.example (PUBLIC_API_URL=http://localhost:3000/api).");
}
