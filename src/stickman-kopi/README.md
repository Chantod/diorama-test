# Budi Pecinta Kopi Hitam — Stickman Story Short (GRATIS, $0)

Ide cerita dari user ("Budi pecinta kopi hitam"), naskah sudah disetujui
user. Composition Remotion 2D murni (SVG/div, tanpa Three.js, tanpa fal.ai /
Veo / AI video generator). Format mengikuti skill **stickman-story-short**:
satu stickman konsisten + satu prop kunci + latar "painted" dari kode +
caption word-by-word 3 kata + VO suara D + BGM.

- Composition: `StickmanKopiHitam` — 1080x1920, 30fps, **975 frame (32,5 dtk)**
- Test shot: `StickmanKopiTest` — 182 frame (s1 saja, komponen sama)
- VO: `public/audio/stickman-kopi/vo.mp3` (32,09 dtk, suara D
  avocado_v2:vg_id_m44, speed 92, loudnorm -16) — digenerate per part
  pakai `/opt/hatch/bin/tts`, part di-convert ke 44100 Hz stereo dulu
  sebelum concat (pelajaran ep2: kalau tidak, durasi concat melar),
  jeda 0,5 dtk antar part. Durasi part: p0 5,575 | p1 5,923 | p2 6,314 |
  p3 5,662 | p4 6,619 dtk.
- BGM: `public/audio/gorengan/bgm.mp3` (sudah ada), volume 0,25,
  dipotong di akhir video (`endAt={975}`)
- Storyboard: `storyboard.json` (format skill stickman-story-short)

## Naskah (verbatim, sudah disetujui user, 5 shot)

| Shot | Frame | Detik | Narasi |
|---|---|---|---|
| s1 | 0–181 | 0,0–6,1 | Budi pecinta kopi hitam sejati. Pahit, panas, tanpa gula. |
| s2 | 182–374 | 6,1–12,5 | Suatu pagi, stok kopinya habis. Warung masih tutup, dompet tinggal receh. |
| s3 | 375–578 | 12,5–19,3 | Dia ingat ampas kopi kemarin masih di saringan. Dia seduh ulang, pelan-pelan. |
| s4 | 579–763 | 19,3–25,4 | Ternyata rasanya tetap pahit, tetap nikmat. Seruputan pertama hari itu. |
| s5 | 764–974 | 25,5–32,5 | Buat pecinta kopi hitam, yang penting bukan kopinya yang mahal, tapi ritual paginya. |

## Beat table (aksi per shot)

| Shot | Latar | Aksi Budi | Gerakan lain | Kamera |
|---|---|---|---|---|
| s1 | Teras pagi, matahari terbit, dinding rumah krem + pintu + jendela, pagar, pot tanaman | Duduk di bangku, cangkir hitam di tangan kanan dekat mulut, seruput kecil f 80–130, napas | Uap naik dari cangkir, burung melayang, awan | Slow push-in |
| s2 | Dapur hangat, jendela: warung tutup (roller shutter turun, tanpa tulisan), rak toples | Berdiri, angkat + miringkan toples kosong, bahu merosot kecewa | — | Statis |
| s3 | Dapur sama | Berdiri, teko di tangan kanan menuang air panas ke saringan, mata berbinar tegas | Aliran air + tetes turun, uap dari saringan | Slow push-in |
| s4 | Teras, matahari lebih tinggi | Duduk di bangku, seruput cangkir f 55–115, mata bahagia tertutup | Uap, burung | Slow push-in |
| s5 | Teras, pagi penuh | Duduk santai, tangan di belakang kepala, kaki selonjor, cangkir di meja kecil samping | Uap dari cangkir di meja, burung | Slow push-in |

Transisi antar shot: **crossfade hanya fade-in** (scene baru naik opacity
0→1 dalam 12 frame di atas scene lama; scene lama TIDAK di-fade-out).

## Desain stickman Budi (kunci, IDENTIK di semua shot)

- Kepala bulat putih outline hitam tebal, dua mata titik hitam, alis tebal
  ekspresif, mulut garis kecil; badan/tangan/kaki garis hitam tipis.
- Aksesori pembeda: **beanie merah** + **syal kuning kecil menempel di leher**
  (bentuk tetap, tidak melayang/melebar, tidak ada ekor panjang).
- Prop kopi SELALU sama (komponen dipakai ulang): `CoffeeCup` (cangkir hitam,
  kopi coklat gelap, gagang kanan), `CoffeeJar` (toples kaca tutup merah,
  biji coklat / kosong bening), `CoffeeFilter` (corong putih + ampas coklat
  di atas gelas), `Kettle` (teko logam, cerat kiri-bawah, gagang kanan).
- Tokoh di tengah/setengah bawah frame, kaki menapak lantai y 1294
  (berdiri) / 1470 (duduk, di atas lantai kayu), jauh dari area caption
  bawah (y 1560–1760). Tanpa teks/sign di latar, tanpa karakter baru.

## Pelajaran episode 1 & 2 (diterapkan di sini)

- Kaki menapak lantai: berdiri y 1294, duduk y 1470 di area lantai.
- Lengan pendek wajar: segmen lengan ~70–90px, siku di tengah jalan.
- Prop tidak di atas kepala: cangkir di samping mulut (x 566 vs kepala 470),
  teko di samping badan, saringan di meja — tidak ada yang membentuk halo.
- Pose duduk jelas: bangku berslat + kaki selonjor terlihat, bukan selimut.

## Caption word-by-word (gaya skill)

- Maksimal 3 kata tampil sekaligus; kata yang sedang diucapkan **kuning**,
  2 kata lainnya putih; font tebal; band bawah y ~1560–1760.
- Timing kata: proporsional berdasarkan panjang kata di dalam span VO tiap
  part (faster-whisper tidak terinstall — ini cara penggantinya).
- Span VO (frame @30fps): p0 0–167 | p1 182–360 | p2 375–564 | p3 579–749 |
  p4 764–963. Concat part pakai jeda 0,5 dtk.
- Chunk 3 kata per shot: lihat `CAPTION_PARTS` di `StickmanKopiHitam.tsx`.

## Biaya: $0

Tidak ada panggilan fal.ai / Veo / API berbayar. VO digenerate pakai TTS
lokal gratis, BGM file lokal, render lokal + GitHub Actions (runner publik
gratis). `film.py` tidak dipakai sama sekali.

## Render

```bash
# test shot s1 (182f)
npx remotion render StickmanKopiTest out-kopi/StickmanKopiTest.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# full (975f)
npx remotion render StickmanKopiHitam out-kopi/StickmanKopiHitam-local.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=StickmanKopiHitam
```

## Verifikasi GitHub (hasil final)

- Run: https://github.com/Chantod/diorama-test/actions/runs/48553276724 —
  SUCCESS, job render 1 mnt 22 dtk, commit `a8008fb`.
- MP4: `out-gh-stickman-kopi/out/StickmanKopiHitam.mp4` — **32,512 dtk,
  1080x1920, H.264 + AAC, 5,7 MB**, blackframe scan 0 frame hitam.
- Frame QA dari MP4 GitHub (detik 16 + 29 + frame akhir): teko terpisah
  jelas dari kepala, aliran air masuk ke saringan, tangan s5 terlihat
  santai di bangku, caption "di saringan." / "bukan kopinya yang" /
  "paginya." sinkron — identik dengan render lokal.

## Cacat yang masih tersisa (jujur)

- s3: lengan kiri Budi menjulur ke arah saringan tapi berhenti di udara
  (gestur menahan, tidak benar-benar menyentuh saringan).
- s2: kaki Budi berdiri di depan meja — terbaca wajar, tapi ujung kaki
  tertutup sebagian oleh laci meja dari sudut pandang ini.
- s1/s4: cangkir menempel di pipi kanan saat menyeruput (sengaja, pose
  minum) — di still frame bisa terbaca cangkir menutupi sebagian pipi.
