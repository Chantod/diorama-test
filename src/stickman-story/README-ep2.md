# Budi dan Mati Lampu — Stickman Story Short E2 (GRATIS, $0)

Episode 2 dari seri stickman story short, lanjutan "Budi dan Rice Cooker".
Composition Remotion 2D murni (SVG/div, tanpa Three.js, tanpa fal.ai / Veo /
AI video generator). Format mengikuti skill **stickman-story-short**:
satu stickman konsisten + satu prop kunci + latar "painted" dari kode +
caption word-by-word 3 kata + VO suara D + BGM.

- Composition: `StickmanStoryEp2` — 1080x1920, 30fps, **886 frame (29,5 dtk)**
- Test shot: `StickmanStoryEp2Test` — 202 frame (s1 saja, komponen sama)
- VO: `public/audio/stickman-ep2/vo.mp3` (28,48 dtk, suara D
  avocado_v2:vg_id_m44, speed 92, loudnorm -16) — digenerate per part
  pakai `/opt/hatch/bin/tts`, concat + jeda 0,5 dtk (seperti ep1).
  PERHATIAN: part TTS keluar 24000 Hz mono, `silence05.wav` 44100 Hz
  stereo — convert part dulu ke 44100 stereo SEBELUM concat `-c copy`,
  kalau tidak durasi concat melar (28,48 dtk jadi 33,83 dtk).
- BGM: `public/audio/gorengan/bgm.mp3` (sudah ada), volume 0,25,
  dipotong di akhir video (`endAt={886}`)
- Storyboard asli: `storyboard-ep2.json` (skill stickman-story-short)

## Naskah (verbatim, 5 shot)

| Shot | Frame | Detik | Narasi |
|---|---|---|---|
| s1 | 0–201 | 0,0–6,7 | Tengah malam, lampu satu kampung mati. Gelap semua, cuma Budi yang masih melek. |
| s2 | 202–387 | 6,7–12,9 | HP-nya lowbat, senternya mati. Yang ada cuma satu lilin kecil di dapur. |
| s3 | 388–546 | 12,9–18,2 | Budi nyalain lilinnya, terus mantulin cahayanya pakai tutup panci. |
| s4 | 547–714 | 18,2–23,8 | Cahayanya mental ke langit-langit, satu kamar langsung terang benderang. |
| s5 | 715–885 | 23,8–29,5 | Kadang yang nyelamatin kamu bukan barang mahal, tapi akal. |

## Beat table (aksi per shot)

| Shot | Latar | Aksi Budi | Gerakan lain | Kamera |
|---|---|---|---|---|
| s1 | Jalan kampung tengah malam, bulan purnama + bintang, rumah gelap, tiang listrik + kabel menjuntai, kunang-kunang | Berdiri; menoleh kiri → kanan → menengadah ke langit; kedip | Bintang berkelip, kunang-kunang melayang | Slow push-in |
| s2 | Dapur gelap, jendela + sorot bulan, rak toples + panci gantung, meja + lilin belum nyala + korek | Mengangkat HP (ikon baterai kosong merah), senter mati di tangan kiri; bahu merosot kecewa | Debu beterbangan di sorot bulan | Statis |
| s3 | Dapur sama, lilin menyala | Korek menyalakan lilin, kedua tangan mengangkat tutup panci seperti cermin, kilau + sinar pantul naik | Api lilin berkedip, kilau berkedip | Slow push-in |
| s4 | Dapur terang hangat, balok langit-langit, kolam cahaya di langit-langit | Lompat kecil sambil mengangkat tutup tinggi-tinggi, mata bahagia tertutup | Percik cahaya beterbangan turun | Slow push-in |
| s5 | Dapur hangat, jendela: kampung di luar MASIH gelap | Duduk di kursi, tangan kanan menepuk tutup panci di meja, mata bahagia tertutup | Api lilin berkedip | Slow push-in |

Transisi antar shot: **crossfade hanya fade-in** (scene baru naik opacity
0→1 dalam 12 frame di atas scene lama; scene lama TIDAK di-fade-out —
pelajaran proyek Gorengan: fade-out yang selesai sebelum fade-in
menghasilkan frame hitam).

## Desain stickman Budi (kunci, IDENTIK di semua shot)

- Kepala bulat putih outline hitam tebal, dua mata titik hitam, alis tebal
  ekspresif, mulut garis kecil; badan/tangan/kaki garis hitam tipis.
- Aksesori pembeda: **beanie merah** + **syal kuning kecil menempel di leher**
  (bentuk tetap, tidak melayang/melebar, tidak ada ekor panjang).
- Prop tutup panci SELALU sama (komponen `PotLid` dipakai ulang):
  tutup logam silver mengkilap, highlight putih, kenop hitam.
- Tokoh di tengah/setengah bawah frame, kaki sekitar y 1250–1350
  (duduk s5: pantat di dudukan kursi y~1300, kaki menapak lantai),
  jauh dari area caption bawah (y 1560–1760). Tanpa teks/sign di latar,
  tanpa karakter baru.

## Kontras scene gelap (pelajaran ep1 — jangan diulangi)

- Ep1 s3: lengan pegang tutup kontrasnya rendah di latar gelap.
  Ep2: setiap scene gelap (s1, s2, s3) punya **halo cahaya** (bulan biru
  pucat / lilin hangat) di belakang Budi supaya garis hitam terbaca;
  kepala putih + syal kuning jadi penanda yang pop.
- Ep1 s5: selimut terbaca seperti dinding → ep2 TANPA selimut; Budi duduk
  di kursi kayu di samping meja (pantat di dudukan, kaki menapak lantai).
- Ep1: gelombang laut elips datar → ep2 tidak ada elips datar sebagai
  elemen latar; rumah (atap + cerobong + jendela + pintu), rak (toples +
  panci gantung), balok langit-langit (serat kayu) dibuat berlapis.
- s1 v1: rumah belakang melayang (tanpa alas) → ditambah tanah jauh +
  garis pepohonan pinus di y~1040 sebagai alasnya.

## Caption word-by-word (gaya skill)

- Maksimal 3 kata tampil sekaligus; kata yang sedang diucapkan **kuning**,
  2 kata lainnya putih; font tebal; band bawah y ~1560–1760.
- Timing kata: proporsional berdasarkan panjang kata di dalam span VO tiap
  part (faster-whisper tidak terinstall — ini cara penggantinya).
- Span VO (frame @30fps): p0 0–187 | p1 202–373 | p2 388–532 | p3 547–700 |
  p4 715–855. Concat part pakai jeda 0,5 dtk.
- Chunk 3 kata per shot: lihat `CAPTION_PARTS` di `StickmanStoryEp2.tsx`.

## Biaya: $0

Tidak ada panggilan fal.ai / Veo / API berbayar. VO digenerate pakai TTS
lokal gratis, BGM file lokal, render lokal + GitHub Actions (runner publik
gratis). `film.py` tidak dipakai sama sekali.

## Render

```bash
# test shot s1 (202f)
npx remotion render StickmanStoryEp2Test out-ep2/StickmanStoryEp2Test.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# full (886f)
npx remotion render StickmanStoryEp2 out-ep2/StickmanStoryEp2-local.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=StickmanStoryEp2
```

## Verifikasi lokal (sebelum GitHub)

- Durasi 29,547 dtk, 1080x1920, 30fps, 5,0 MB
- Blackframe scan: 0 frame hitam
- Frame dicek: t3 (s1, rumah belakang sudah beralas), t8 + t11 (s2, HP
  lowbat + senter mati, kontras lengan OK), t14,5 (s3, lilin menyala +
  tutup + kilau), t19,5 (s4, langit-langit terang + lompat), t25 + t28,5
  (s5, duduk di kursi menepuk tutup, jendela luar tetap gelap)
