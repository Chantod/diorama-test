# Render di GitHub Actions — Diorama Test

Workflow: `.github/workflows/render.yml`
Composition yang ada sekarang: `DioramaTest` (10 detik, 1080x1920, Remotion + Three.js)

## 1. Push ke GitHub (repo PUBLIK)

Repo ini harus publik supaya runner-nya gratis unlimited. Jangan taruh kredensial / API key / aset berlisensi di sini.

```bash
cd ~/workspace/diorama-test
git init
git add .
git commit -m "Diorama test + GitHub Actions render"
git branch -M main
git remote add origin https://github.com/Chantod/diorama-test.git
git push -u origin main
```

Catatan: `node_modules/` di folder ini sekarang symlink lokal — jangan di-commit. `.gitignore` sudah mengabaikannya, dan GitHub Actions akan `npm ci` sendiri.

## 2. Render 1 video (manual)

1. Buka repo di GitHub > tab **Actions**
2. Pilih workflow **Render Remotion** > **Run workflow**
3. Isi `composition`: `DioramaTest` (default sudah itu)
4. Tunggu sampai selesai, lalu unduh di bagian **Artifacts**: `rendered-DioramaTest.zip`
   Isinya: `DioramaTest.mp4` + 3 frame QA (`-awal`, `-tengah`, `-akhir`)

## 3. Render 2 video (atau lebih) sekaligus — paralel

1. Tambah composition baru di `src/Root.tsx`, contoh `VideoKedua`
2. Edit `render-queue.json` jadi:
   ```json
   ["DioramaTest", "VideoKedua"]
   ```
3. Commit + push. Workflow jalan otomatis, tiap video jadi 1 job sendiri dan render barengan.
4. Tiap video punya artifact sendiri: `rendered-DioramaTest`, `rendered-VideoKedua`.

## Yang dicek otomatis tiap job

- `ffprobe` — durasi MP4 dicetak di log (untuk DioramaTest harus 10 detik)
- 3 frame QA diekstrak pakai ffmpeg (awal / tengah / akhir) dan ikut di-upload, jadi lo bisa cek visual tanpa unduh video penuh dulu

## Batas yang perlu diingat

- Per job maksimal 6 jam (`timeout-minutes: 360`)
- Artifact disimpan 7 hari (`retention-days: 7`) — unduh sebelum kedaluwarsa
- File MP4 di atas 100 MB tidak bisa di-commit ke Git; workflow ini tidak commit hasil, hanya upload artifact, jadi aman
- Runner tanpa GPU: render 3D pakai SwiftShader (software GL). Per video kemungkinan tetap lambat seperti render lokal (~22 menit untuk 10 detik diorama ini) — yang hemat adalah mesin Muse bebas dan video-video bisa jalan paralel
- `concurrency=1` per job itu sengaja (aturan render 3D kita). Paralelnya dari matrix, bukan dari concurrency
- Kalau render gagal dengan error WebGL, ubah flag render di `render.yml` menjadi `--gl=swiftshader`

## Kalau mau dipakai untuk proyek lain

Copy file `.github/workflows/render.yml` + `render-queue.json` ini ke proyek Remotion lain, sesuaikan nama composition di `render-queue.json` dan di `src/Root.tsx` proyek itu. Polanya sama.
