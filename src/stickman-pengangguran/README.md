# Budi Pengangguran Beban Keluarga — Stickman Story Short (GRATIS, $0)

Ide cerita dari user ("alur cerita yang Indonesia banget, contoh
pengangguran beban keluarga"), naskah sudah disetujui user. Composition
Remotion 2D murni (SVG/div, tanpa Three.js, tanpa fal.ai / Veo / AI video
generator). Format mengikuti skill **stickman-story-short**: satu stickman
konsisten + tokoh pendukung yang dibedakan jelas + latar "painted" dari
kode + caption word-by-word 3 kata + VO suara D + BGM.

- Composition: `StickmanPengangguran` — 1080x1920, 30fps, **1110 frame (37,0 dtk)**
- Test shot: `StickmanPengangguranTest` — 191 frame (s1 saja, komponen sama)
- VO: `public/audio/stickman-pengangguran/vo.mp3` (36,48 dtk, suara D
  avocado_v2:vg_id_m44, speed 92, loudnorm -16) — digenerate per part
  pakai `/opt/hatch/bin/tts`, part di-convert ke 44100 Hz stereo dulu
  sebelum concat (pelajaran ep kopi: kalau tidak, durasi concat melar),
  jeda 0,5 dtk antar part. Durasi part: p0 5,879 | p1 7,184 | p2 5,749 |
  p3 7,010 | p4 8,662 dtk.
- BGM: `public/audio/gorengan/bgm.mp3` (sudah ada), volume 0,25,
  dipotong di akhir video (`endAt={1110}`)
- Storyboard: `storyboard.json` (format skill stickman-story-short)

## Naskah (verbatim, sudah disetujui user, 5 shot)

| Shot | Frame | Detik | Narasi |
|---|---|---|---|
| s1 | 0–190 | 0,0–6,4 | Budi sudah dua tahun nganggur. Tiap pagi, dia bangun paling siang di rumah. |
| s2 | 191–421 | 6,4–14,1 | Tetangga nanya, 'kerja di mana sekarang?' Budi cuma senyum, padahal di dalam rasanya berat. |
| s3 | 422–608 | 14,1–20,3 | Di rumah, semua ditanggung bapak dan ibu. Budi merasa, dia cuma beban. |
| s4 | 609–833 | 20,3–27,8 | Suatu pagi, Budi bangun paling pagi. Dia bantu ibu masak, terus jualan sarapan di depan rumah. |
| s5 | 834–1109 | 27,8–37,0 | Belum kaya, belum kerja kantoran. Tapi hari itu, Budi pulang bawa uang pertama. Beban, pelan-pelan, jadi ringan. |

Nada: empatik, bukan ngeledek pengangguran — mulai dari yang kecil, dari
bantu di rumah dulu. Tidak ada yang instan, tidak ada yang tiba-tiba kaya.

## Beat table (aksi per shot)

| Shot | Latar | Aksi Budi | Tokoh lain | Gerakan lain | Kamera |
|---|---|---|---|---|---|
| s1 | Kamar pagi, matahari tinggi, jam dinding ~10:10, jendela, pintu | Duduk tegak di ranjang f 30–75, mengucek mata f 100–150, mata mengantuk setengah tertutup | Ibu mengaduk panci di dapur; Bapak keluar pintu bawa tas | Uap panci | Slow push-in |
| s2 | Depan rumah, pagar, jalan kampung, rumah tetangga, ayam | Berdiri di pagar, senyum kaku, kepala menunduk sebentar f 90–170 | Tetangga (topi hijau + kacamata) lewat sambil melambai/bertanya | Ayam mematuk | Statis |
| s3 | Ruang makan sore, lampu gantung, jendela senja | Duduk di meja makan, kepala menunduk makin dalam, tangan di meja | Ibu menyajikan piring ke meja; kursi kosong Bapak + peci tergantung | Lampu hangat | Slow push-in |
| s4 | Subuh, lapak sarapan (atap terpal biru, lampu gantung), langit fajar | Berdiri di kanan lapak, mengaduk panci pakai sendok, mata tegas | Ibu di kiri lapak mengaduk panci kirinya | Matahari terbit pelan, bintang memudar, uap panci | Slow push-in |
| s5 | Teras sore hangat, dinding rumah + pintu | Berdiri, tangan kanan menyerahkan uang ke Ibu, senyum lega | Ibu menerima uang dengan dua tangan, tersenyum lebar setelah f 140 | Matahari sore | Slow push-in |

Transisi antar shot: **crossfade hanya fade-in** (scene baru naik opacity
0→1 dalam 12 frame di atas scene lama; scene lama TIDAK di-fade-out).

## Desain tokoh (kunci, IDENTIK di semua shot)

- **Budi**: kepala bulat putih outline hitam tebal, mata titik hitam, alis
  tebal ekspresif, mulut garis kecil; badan/tangan/kaki garis hitam tipis;
  **beanie merah** + **syal kuning kecil menempel di leher**.
- **Ibu**: kepala krem hangat, rambut + sanggul coklat, alis tipis, pipi
  merona; **daster pink bunga** (trapesium, kaki kecil di bawahnya).
- **Bapak**: kepala krem hangat, **peci hitam** + kumis tipis; tas kerja
  coklat di tangan.
- **Tetangga**: kepala krem hangat, **topi hijau + kacamata bulat**.
- Tokoh berdiri menapak lantai y 1294, duduk y 1470, jauh dari area
  caption bawah (y 1560–1760). Tanpa teks/sign di latar, tanpa karakter baru.

## Pelajaran episode sebelumnya (diterapkan di sini)

- Kaki menapak lantai: berdiri y 1294, duduk y 1470.
- Lengan harus MENYENTUH objek: tangan Ibu di bibir panci (s1, s4),
  tangan Budi di sendok + panci (s4), tangan Budi di uang + tangan Ibu
  di uang (s5), tangan Budi di tepi meja (s3).
- Prop tidak di atas kepala: tidak ada panci/teko di atas kepala siapa pun.
- Pose jelas: lengan terlihat, tidak tertutup kepala; headboard ranjang
  direndahkan supaya tidak memotong leher Budi.

## Caption word-by-word (gaya skill)

- Maksimal 3 kata tampil sekaligus; kata yang sedang diucapkan **kuning**,
  2 kata lainnya putih; font tebal; band bawah y ~1560–1760.
- Timing kata: proporsional berdasarkan panjang kata di dalam span VO tiap
  part.
- Span VO (frame @30fps): p0 0–176 | p1 191–406 | p2 422–594 |
  p3 609–819 | p4 834–1094. Concat part pakai jeda 0,5 dtk (15f).
- Chunk 3 kata per shot: lihat `CAPTION_PARTS` di `StickmanPengangguran.tsx`.

## Biaya: $0

Tidak ada panggilan fal.ai / Veo / API berbayar. VO digenerate pakai TTS
lokal gratis, BGM file lokal, render lokal + GitHub Actions (runner publik
gratis). `film.py` tidak dipakai sama sekali.

## Render

```bash
# test shot s1 (191f)
npx remotion render StickmanPengangguranTest out-pengangguran/StickmanPengangguranTest.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# full (1110f)
npx remotion render StickmanPengangguran out-pengangguran/StickmanPengangguran-local.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=StickmanPengangguran
```

## Verifikasi GitHub (hasil final)

- Run: https://github.com/Chantod/diorama-test/actions/runs/48573275771 —
  SUCCESS, job render 1 mnt 52 dtk, commit `9025c14`.
- MP4: `out-gh-stickman-pengangguran/out/StickmanPengangguran.mp4` —
  **37,013 dtk, 1080x1920, H.264 + AAC, 6,3 MB**, blackframe scan
  0 frame hitam.
- Frame QA dari MP4 GitHub (detik 10 / 16,7 / 23,3 / 31,7 / 36 + frame
  tengah workflow): s2 Budi senyum kaku + tetangga melambai, s3 Budi
  nunduk sedih + Ibu menyajikan piring (tangan menyentuh mangkok),
  s4 Budi + Ibu mengaduk panci lapak (sendok panjang di tangan Budi),
  s5 Budi serahkan uang ke Ibu + Ibu tersenyum lebar di akhir.
  Caption word-by-word sinkron di semua frame QA.

## Cacat yang masih tersisa (jujur)

- s1: Bapak hampir tidak bergerak — hanya bergeser ~37px selama shot,
  jadi lebih terbaca berdiri di pintu daripada berjalan keluar.
- s3: kaki Budi (paha) tergambar di depan laci meja — terbaca seperti
  duduk di sisi dekat meja; kursinya hampir tertutup meja.
- s4: langit subuh masih cukup gelap di awal shot; matahari terbit
  terlihat besar dan tinggi di akhir shot.
- s2: lengan kiri Budi menggantung lurus di samping badan, agak kaku.
