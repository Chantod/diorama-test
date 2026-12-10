# Budi dan Rice Cooker — Stickman Story Short (GRATIS, $0)

Composition Remotion 2D murni (SVG/div, tanpa Three.js, tanpa fal.ai / Veo /
AI video generator). Format mengikuti skill **stickman-story-short**:
satu stickman konsisten + satu prop kunci + latar "painted" dari kode +
caption word-by-word 3 kata + VO suara D + BGM.

- Composition: `StickmanStory30` — 1080x1920, 30fps, **1005 frame (33,5 dtk)**
- Test shot: `StickmanStoryTest` — 192 frame (s1 saja, komponen sama)
- VO: `public/audio/stickman/vo.mp3` (32,44 dtk, suara D
  avocado_v2:vg_id_m44, speed 92, loudnorm -16) — sudah digenerate, $0
- BGM: `public/audio/gorengan/bgm.mp3` (sudah ada), volume 0,25,
  dipotong di akhir video (`endAt={1005}`)
- Storyboard asli: `storyboard.json` (skill stickman-story-short)

## Naskah (verbatim, 5 shot)

| Shot | Frame | Detik | Narasi |
|---|---|---|---|
| s1 | 0–191 | 0,0–6,4 | Budi terdampar di pulau kosong. Barang yang selamat cuma satu: rice cooker. |
| s2 | 192–383 | 6,4–12,8 | Hari pertama, dia sadar satu masalah. Di pulau ini, nggak ada colokan. |
| s3 | 384–659 | 12,8–22,0 | Hari ketiga, dia mulai kreatif. Pancinya dipakai nampung air hujan. Tutupnya yang mengkilap, buat kirim sinyal ke kapal. |
| s4 | 660–797 | 22,0–26,6 | Hari ketujuh, sebuah kapal melihat kilauan itu. |
| s5 | 798–1004 | 26,6–33,5 | Budi selamat. Kadang yang nyelamatin kamu bukan barangnya, tapi cara kamu memakainya. |

## Beat table (aksi per shot)

| Shot | Latar | Aksi Budi | Gerakan lain | Kamera |
|---|---|---|---|---|
| s1 | Sunset emas, laut luas, pulau pasir + 1 palem + papan kayu mengapung | Duduk memeluk rice cooker; menoleh kiri → kanan → menunduk; kedip | Ombak, daun palem bergoyang, papan mengapung | Slow push-in |
| s2 | Siang cerah, batang palem | Berdiri di depan batang palem; colokkan plug ke batang 2x, gagal; bahu merosot kecewa | Kepiting jalan melintasi pasir | Statis |
| s3 | Awan gelap + hujan | Berdiri di samping panci; miringkan tutup logam, kilau cahaya berkedip | Hujan turun, riak air di panci | Slow push-in |
| s4 | Sunrise, kapal kargo di cakrawala | Lompat-lompat sambil lambaikan tutup ke atas | Kapal berbelok mendekat, asap cerobong | Push pelan |
| s5 | Dek kapal, sunset hangat, pulau jauh di belakang | Duduk berselimut, peluk rice cooker lebih erat, tepuk tutup, mata bahagia tertutup | Kapal bergoyang pelan, pulau menjauh | Slow push-in |

Transisi antar shot: **crossfade hanya fade-in** (scene baru naik opacity
0→1 dalam 12 frame di atas scene lama; scene lama TIDAK di-fade-out —
pelajaran proyek Gorengan: fade-out yang selesai sebelum fade-in
menghasilkan frame hitam).

## Desain stickman Budi (kunci, IDENTIK di semua shot)

- Kepala bulat putih outline hitam tebal, dua mata titik hitam, alis tebal
  ekspresif, mulut garis kecil; badan/tangan/kaki garis hitam tipis.
- Aksesori pembeda: **beanie merah** + **syal kuning kecil menempel di leher**
  (bentuk tetap, tidak melayang/melebar, tidak ada ekor panjang).
- Prop rice cooker SELALU sama (komponen `RiceCooker` dipakai ulang):
  rice cooker listrik putih kecil, tutup logam silver mengkilap, gagang
  hitam, kabel + colokan menggantung.
- Tokoh di tengah/setengah bawah frame, kaki sekitar y 1250–1350, jauh dari
  area caption bawah (y 1560–1760). Tanpa teks/sign di latar, tanpa karakter
  baru.

## Caption word-by-word (gaya skill)

- Maksimal 3 kata tampil sekaligus; kata yang sedang diucapkan **kuning**,
  2 kata lainnya putih; font tebal; band bawah y ~1560–1760.
- Timing kata: proporsional berdasarkan panjang kata di dalam span VO tiap
  part (faster-whisper tidak terinstall — ini cara penggantinya).
- Span VO (frame @30fps): p0 0–175 | p1 190–366 | p2 381–641 | p3 656–767 |
  p4 782–973. Concat part pakai jeda 0,5 dtk.
- Chunk 3 kata per shot: lihat `CAPTION_PARTS` di `StickmanStory30.tsx`.

## Biaya: $0

Tidak ada panggilan fal.ai / Veo / API berbayar. VO sudah digenerate
sebelumnya, BGM file lokal, render lokal + GitHub Actions (runner publik
gratis). `film.py` tidak dipakai sama sekali.

## Render

```bash
# test shot s1 (192f)
npx remotion render StickmanStoryTest out/stickman-test.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# full (1005f) — boleh dipecah chunk kalau kena SIGTERM
npx remotion render StickmanStory30 out/StickmanStory30.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=StickmanStory30
```
