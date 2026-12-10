# Bedul dan WiFi Tetangga — Keseharian Bedul yang Nyeleneh dan Lucu (GRATIS, $0)

Arahan baru user 11 Des 2026 02.05 WIB: semua cerita tetap **Bedul**,
tema **keseharian Bedul yang nyeleneh dan lucu**. Episode yang dipilih
user: **"Bedul dan WiFi Tetangga"** — naskah 5 shot sudah ditawarkan
dan disetujui user (aturan plan-first), baru dibangun.

Composition Remotion 2D murni (SVG/div, tanpa Three.js, tanpa fal.ai /
Veo / AI video generator). Format mengikuti skill
**stickman-story-short**: satu stickman konsisten + latar "painted"
dari kode + caption word-by-word 3 kata + VO suara D + BGM.

- Composition: `StickmanBedulWifi` — 1080x1920, 30fps, **944 frame (31,5 dtk)**
- Test shot: `StickmanBedulWifiTest` — 176 frame (s1 saja, komponen sama)
- VO: `public/audio/stickman-bedul-wifi/vo.mp3` (30,962 dtk, suara D
  avocado_v2:vg_id_m44, speed 92, loudnorm -16) — digenerate per part
  pakai `/opt/hatch/bin/tts`, part di-convert ke 44100 Hz stereo dulu
  sebelum concat, jeda 0,5 dtk antar part. Durasi part: p0 5,358 |
  p1 6,705 | p2 6,401 | p3 5,445 | p4 5,053 dtk.
- BGM: `public/audio/gorengan/bgm.mp3` (sudah ada), volume 0,25,
  dipotong di akhir video (`endAt={944}`)
- Storyboard: `storyboard.json` (format skill stickman-story-short)

## Naskah (verbatim, sudah disetujui user, 5 shot)

| Shot | Frame | Detik | Narasi |
|---|---|---|---|
| s1 | 0–175 | 0,0–5,9 | Bedul nebeng WiFi tetangga. Gratis, kencang, dan dia nggak pernah bayar. |
| s2 | 176–391 | 5,9–13,0 | Suatu hari, passwordnya diganti. Bedul langsung panik, kuota tinggal 100 MB. |
| s3 | 392–598 | 13,1–19,9 | Dia nebak semua password: nama kucing, tanggal lahir tetangga, sampai nama mantan. |
| s4 | 599–776 | 20,0–25,9 | Yang kena malah WiFi warung sebelah. Bedul senyum, 'yang penting nyambung.' |
| s5 | 777–943 | 25,9–31,5 | Kadang, WiFi gratis itu bukan soal sinyal. Tapi soal nekat. |

Nada: keseharian yang nyeleneh dan lucu.

## Beat table (aksi per shot)

| Shot | Latar | Aksi Bedul | Gerakan lain | Kamera |
|---|---|---|---|---|
| s1 | Teras pagi, pintu + jendela + tanaman | Duduk di bangku, pegang HP, sinyal penuh, senyum puas | Ikon WiFi di atas HP berdenyut | Slow push-in |
| s2 | Teras siang, cahaya lebih hangat | Mencondongkan badan, pencet HP berkali-kali, muka panik | HP bergetar saat ditekan, tanda seru muncul | Statis |
| s3 | Teras pagi | Duduk, ngetik tebakan satu-satu | Tebakan di layar HP berganti (Mochi → 12-05-1990 → Mantan), X merah muncul tiap tebakan salah; ekor kucing bergoyang | Slow push-in |
| s4 | Teras + atap warung kopi di kanan | Kaget lalu senyum lebar | Busur WiFi muncul dari arah warung; layar HP daftar WiFi, "Warung Kopi Bu Siti" terpilih hijau | Slow push-in |
| s5 | Teras sore, matahari rendah | Duduk santai, kaki selonjor, nonton video di HP | — | Slow push-in |

Transisi antar shot: **crossfade hanya fade-in** (scene baru naik opacity
0→1 dalam 12 frame di atas scene lama; scene lama TIDAK di-fade-out).

## Desain tokoh (kunci, IDENTIK di semua shot)

- **Bedul**: kepala bulat putih outline hitam tebal, mata titik hitam,
  alis tebal ekspresif, mulut garis kecil; badan/tangan/kaki garis hitam
  tipis; **beanie merah** + **syal kuning kecil menempel di leher**.
- **Kucing oren tetangga**: prop latar di s3 (bukan tokoh baru yang
  masuk cerita) — duduk di teras, ekor bergoyang.
- Tokoh duduk di bangku dengan kaki menekuk ke lantai y 1470; s5 kaki
  selonjor tetap menapak lantai y 1470. Teks hanya di layar HP (nama
  WiFi + tebakan password + status), bukan di latar. Tanpa karakter baru.

## Pelajaran episode sebelumnya (diterapkan di sini)

- Kaki menapak lantai; s5 selonjor tetap menapak.
- Lengan harus MENYENTUH HP: kedua tangan menggenggam tepi HP
  (lingkaran tangan digambar setelah HP supaya terlihat menggenggam).
- Prop tidak di atas kepala: ikon WiFi di atas HP berada di samping
  kepala, bukan menempel di kepala.
- Pose jelas: lengan terlihat, tidak tertutup kepala; ekspresi baru
  "panic" (mulut O kecil, alis naik) dan "shocked" (mata membesar,
  mulut O besar).

## Caption word-by-word (gaya skill)

- Maksimal 3 kata tampil sekaligus; kata yang sedang diucapkan **kuning**,
  2 kata lainnya putih; font tebal; band bawah y ~1560–1760.
- Timing kata: proporsional berdasarkan panjang kata di dalam span VO tiap
  part.
- Span VO (frame @30fps): p0 0–161 | p1 176–377 | p2 392–584 |
  p3 599–762 | p4 777–929. Concat part pakai jeda 0,5 dtk (15f).
- Chunk 3 kata per shot: lihat `CAPTION_PARTS` di `StickmanBedulWifi.tsx`.

## Biaya: $0

Tidak ada panggilan fal.ai / Veo / API berbayar. VO digenerate pakai TTS
lokal gratis, BGM file lokal, render lokal + GitHub Actions (runner publik
gratis). `film.py` tidak dipakai sama sekali.

## Render

```bash
# test shot s1 (176f)
npx remotion render StickmanBedulWifiTest out-bedul-wifi/StickmanBedulWifiTest.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# full (944f)
npx remotion render StickmanBedulWifi out-bedul-wifi/StickmanBedulWifi-local.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=angle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=StickmanBedulWifi
```

## Verifikasi GitHub (hasil final)

- Run: https://github.com/Chantod/diorama-test/actions/runs/48633440371 —
  SUCCESS, job render 1 mnt 46 dtk, commit `b8f566e`.
- MP4: `out-gh-stickman-bedul-wifi/out/StickmanBedulWifi.mp4` —
  **31,467 dtk (944 frame @ 30fps), 1080x1920, H.264 + AAC, 5,0 MB**,
  blackframe scan 0 frame hitam.
- Frame QA dari MP4 GitHub (detik 9/16/22/29): s2 Bedul panik + X merah
  + "Password salah" utuh di layar HP, caption "Bedul langsung panik,"
  sinkron; s3 tebakan "12-05-1990" di layar + kucing oren di teras,
  caption "nama kucing," sinkron; s4 daftar WiFi terbaca — "Tetangga"
  terkunci, "Warung Kopi Bu Siti" terpilih hijau + centang + "Nyambung!",
  caption "WiFi warung sebelah." sinkron; s5 Bedul santai kaki selonjor
  nonton video, caption "sinyal." di akhir.
- Catatan: run pertama (48632804832) GAGAL di bundling — bukan salah
  kode episode ini: Root.tsx di main sempat berisi import KikoKubiV01
  dari sesi paralel (Kiko & Kubi) yang file sumbernya belum ter-push
  saat run dimulai. Re-trigger setelah commit 27fe963 masuk langsung
  SUCCESS. Tidak ada perubahan kode episode untuk perbaikan ini.

## Cacat yang masih tersisa (jujur)

- s4: atap warung kopi di kanan atas hanya segitiga teal tanpa tiang —
  terbaca seperti atap mengambang, bukan bangunan warung utuh.
- s5: kaki selonjor Bedul menembus kaki bangku di still frame (garis
  kaki melewati kaki bangku kanan).
- s2: tanda seru panik di atas kepala agak jauh dari kepala (di antara
  kepala dan jendela).
- s1: HP menutupi sebagian syal Bedul dari sudut ini.
