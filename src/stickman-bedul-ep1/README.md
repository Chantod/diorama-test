# Bedul dan Lamaran ke-47 — Episode 1 seri Bedul (GRATIS, $0)

Karakter BARU dikunci user 10 Des 2026 22.59 WIB: **Bedul — S1 Sistem
Informasi, sudah menganggur 2 tahun**. Mulai sekarang semua cerita
stickman pakai Bedul, BUKAN Budi. Visual sama seperti Budi sebelumnya
(kepala bulat putih, beanie merah, syal kuning), nama di narasi/caption/
storyboard adalah Bedul. Seri ke depan: Bedul berusaha mencari uang,
banyak kisah inspirasi.

Composition Remotion 2D murni (SVG/div, tanpa Three.js, tanpa fal.ai /
Veo / AI video generator). Format mengikuti skill
**stickman-story-short**: satu stickman konsisten + tokoh pendukung
yang dibedakan jelas + latar "painted" dari kode + caption word-by-word
3 kata + VO suara D + BGM.

- Composition: `StickmanBedulEp1` — 1080x1920, 30fps, **950 frame (31,7 dtk)**
- Test shot: `StickmanBedulEp1Test` — 168 frame (s1 saja, komponen sama)
- VO: `public/audio/stickman-bedul-ep1/vo.mp3` (31,136 dtk, suara D
  avocado_v2:vg_id_m44, speed 92, loudnorm -16) — digenerate per part
  pakai `/opt/hatch/bin/tts`, part di-convert ke 44100 Hz stereo dulu
  sebelum concat, jeda 0,5 dtk antar part. Durasi part: p0 5,097 |
  p1 6,619 | p2 5,401 | p3 5,662 | p4 6,358 dtk.
- BGM: `public/audio/gorengan/bgm.mp3` (sudah ada), volume 0,25,
  dipotong di akhir video (`endAt={950}`)
- Storyboard: `storyboard.json` (format skill stickman-story-short)

## Naskah (verbatim, sudah disetujui user, 5 shot)

| Shot | Frame | Detik | Narasi |
|---|---|---|---|
| s1 | 0–167 | 0,0–5,6 | Bedul, sarjana Sistem Informasi. Sudah dua tahun nganggur. |
| s2 | 168–381 | 5,6–12,7 | Lamaran ke-47 ditolak. Alasannya selalu sama: pengalaman minimal dua tahun. |
| s3 | 382–558 | 12,7–18,6 | Padahal skill-nya ada. Dia bisa bikin website, bisa bikin kasir sederhana. |
| s4 | 559–743 | 18,6–24,8 | Besoknya, Bedul bikinin warung ibu kasir sederhana. Gratis, buat latihan. |
| s5 | 744–949 | 24,8–31,7 | Belum dapat kerja kantoran. Tapi hari itu, Bedul dapat uang pertama dari skill-nya sendiri. |

Nada: inspiratif + empatik — Bedul tidak menunggu dipanggil kerja,
dia pakai ilmunya buat cari uang sendiri, satu langkah kecil dulu.

## Beat table (aksi per shot)

| Shot | Latar | Aksi Bedul | Tokoh lain | Gerakan lain | Kamera |
|---|---|---|---|---|---|
| s1 | Kamar pagi, ijazah di dinding, rak buku, meja kerja | Duduk di kursi, mengetik di laptop (layar kode warna-warni) | — | Matahari pagi di jendela | Slow push-in |
| s2 | Kamar sore, cahaya redup | Duduk, menunduk lesu, menutup laptop pelan | — | Amplop merah + X muncul di layar | Statis |
| s3 | Warung ibu, etalase + buku tulis terbuka | Berdiri, tangan ke dagu berpikir, lalu menunjuk buku | Ibu di belakang etalase, tangan menyentuh buku | — | Slow push-in |
| s4 | Warung ibu, meja kerja | Duduk, mengetik cepat dua tangan, layar kasir menyala | Ibu di kiri, lihat layar, tersenyum setelah f 120 | Layar kasir fade-in | Slow push-in |
| s5 | Teras sore hangat | Berdiri, menerima uang, senyum lega | Tetangga (topi hijau + kacamata) BERJALAN masuk dari kanan dengan langkah nyata, menyerahkan uang | Matahari sore | Slow push-in |

Transisi antar shot: **crossfade hanya fade-in** (scene baru naik opacity
0→1 dalam 12 frame di atas scene lama; scene lama TIDAK di-fade-out).

## Desain tokoh (kunci, IDENTIK di semua shot)

- **Bedul**: kepala bulat putih outline hitam tebal, mata titik hitam,
  alis tebal ekspresif, mulut garis kecil; badan/tangan/kaki garis hitam
  tipis; **beanie merah** + **syal kuning kecil menempel di leher**.
- **Ibu**: kepala krem hangat, rambut + sanggul coklat, alis tipis, pipi
  merona; **daster pink bunga**.
- **Tetangga**: kepala krem hangat, **topi hijau + kacamata bulat**.
- Tokoh berdiri menapak lantai y 1294 (lantai kayu) / 1470 (jalan),
  duduk di kursi dengan kaki menekuk ke lantai y 1470. Tanpa teks/sign
  di latar (layar laptop/email/kasir boleh berisi ikon + kotak warna,
  tanpa huruf). Tanpa karakter baru.

## Pelajaran episode sebelumnya (diterapkan di sini)

- Kaki menapak lantai; tokoh yang berjalan (Tetangga s5) benar-benar
  melangkah (kaki bergantian + posisi x bergerak).
- Lengan harus MENYENTUH objek: tangan Bedul di keyboard (s1, s4),
  tangan di tepi meja (s2), tangan menunjuk buku (s3), tangan di uang
  (s5); tangan Ibu di buku (s3), tangan di meja (s4).
- Prop tidak di atas kepala: ijazah di dinding jauh di atas meja,
  laptop di atas meja di depan badan — tidak ada prop di atas kepala.
- Pose jelas: lengan terlihat, tidak tertutup kepala.

## Caption word-by-word (gaya skill)

- Maksimal 3 kata tampil sekaligus; kata yang sedang diucapkan **kuning**,
  2 kata lainnya putih; font tebal; band bawah y ~1560–1760.
- Timing kata: proporsional berdasarkan panjang kata di dalam span VO tiap
  part.
- Span VO (frame @30fps): p0 0–153 | p1 168–367 | p2 382–544 |
  p3 559–729 | p4 744–935. Concat part pakai jeda 0,5 dtk (15f).
- Chunk 3 kata per shot: lihat `CAPTION_PARTS` di `StickmanBedulEp1.tsx`.

## Biaya: $0

Tidak ada panggilan fal.ai / Veo / API berbayar. VO digenerate pakai TTS
lokal gratis, BGM file lokal, render lokal + GitHub Actions (runner publik
gratis). `film.py` tidak dipakai sama sekali.

## Render

```bash
# test shot s1 (168f)
npx remotion render StickmanBedulEp1Test out-bedul-ep1/StickmanBedulEp1Test.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# full (950f)
npx remotion render StickmanBedulEp1 out-bedul-ep1/StickmanBedulEp1-local.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=StickmanBedulEp1
```

## Verifikasi GitHub (hasil final)

- Run: https://github.com/Chantod/diorama-test/actions/runs/48589535919 —
  SUCCESS, job render 1 mnt 22 dtk, commit `80b6ee2`.
- MP4: `out-gh-stickman-bedul-ep1/out/StickmanBedulEp1.mp4` —
  **31,680 dtk (950 frame @ 30fps), 1080x1920, H.264 + AAC, 4,8 MB**,
  blackframe scan 0 frame hitam.
- Frame QA dari MP4 GitHub (awal/tengah/akhir + detik 9/16/28):
  s1 Bedul mengetik di depan laptop kode + ijazah di dinding, caption
  "Bedul, sarjana Sistem" sinkron; s2 amplop merah + X di layar, Bedul
  menunduk lesu, laptop tertutup pelan; s3 Bedul berpikir + menunjuk
  buku tulis warung, Ibu di belakang etalase; s4 layar kasir warna-warni
  menyala, Ibu tersenyum; s5 Tetangga berjalan masuk dan menyerahkan
  uang ke Bedul, Bedul senyum lega, caption "sendiri." di akhir.
  Nama "Budi" tidak muncul di narasi/caption video sama sekali.

## Cacat yang masih tersisa (jujur)

- s1/s4: tangan Bedul di keyboard hanya tampak sebagai ujung lengan
  pendek di alas laptop (perbaikan ke-2; percobaan pertama menggambar
  lengan penuh malah membentuk segitiga besar menutupi layar, sudah
  dibuang). Aksi mengetik terbaca lewat layar + tangan kecil di keyboard.
- s2: mulut Bedul saat menunduk sebagian tertutup tepi atas layar laptop.
- s3: toples kaca etalase sebagian tertutup daster Ibu dari sudut ini;
  tangan Bedul menunjuk sudut kanan buku, bukan tengah buku.
- s5: kaki Tetangga saat berjalan masuk kadang tampak melayang sesaat
  di still frame (langkahnya bergerak, tapi di satu frame kaki depan
  terangkat dari lantai).
