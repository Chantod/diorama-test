# Gorengan Terakhir Pak Darno — 60 detik, 1080x1920, 30fps

Reels cerita haru pedagang gorengan. Naskah sudah disetujui user (10 Des 2026).
Engine: Remotion (2D SVG, orang biasa proporsi normal) — BUKAN Three.js.
Catatan engine: skill animation-studio itu engine canvas standalone dan
tidak bisa di-render pipeline Remotion/GitHub Actions, jadi gayanya
(2D hand-drawn, score timeline, arc tender memory) diterapkan di Remotion.

## Beat table (narasi -> aksi yang kelihatan)

| Detik | Narasi | Aksi di layar |
|---|---|---|
| 0-3 | Jam tiga pagi, kompor menyala | Pak Darno nyalakan kompor, api menyala, jam 03.00 |
| 3-15 | Potong + goreng sendiri | Tangan motong tempe, celup adonan, masuk minyak, tumpukan bertambah |
| 15-30 | Hujan, sepi, untung < Rp500 | Hujan, gerobak sepi, ngitung receh ke kaleng satu per satu |
| 30-42 | Bukan buat kaya, buat satu orang | Bungkus 3 gorengan satu per satu, masuk tas, lirik jam 16.30 |
| 42-52 | Anak pulang, gorengan hangat | Anak lari, disodorin, gigit, peluk; senyum Pak Darno naik bertahap |
| 52-60 | Rezeki = siapa yang nunggu | Close-up senyum + teks "Buat semua bapak yang tetap berjuang." |

## Audio

- VO: suara D (avocado_v2:vg_id_m44, speed 92), 6 part, total 41,7 dtk.
  Jadwal mulai VO (detik): 0 / 6,7 / 15,4 / 30 / 42 / 52 — file `public/audio/gorengan/vo.mp3` (58,6 dtk).
- BGM: pad hangat Am-F-C-G + music-box, dibuat dari kode (numpy), 60 dtk,
  volume 0.4. SFX hujan 15-30 dtk + minyak berdesis 3-15 dtk tercampur di BGM.

## Test shot (copy gate)

- Test 10 dtk (hook + awal goreng) v1: GAGAL — kaki Pak Darno di luar frame
  (S1 cuma ubun-ubun), dia berdiri DI DALAM wajan. Skor bentuk 5/10.
- Perbaikan: helper pakY/anakY (kaki = feet - tinggi*scale), layout S2 samping,
  S3 berdiri (bukan duduk), S4 meja diturunkan ke 1500.
- Test v2: bentuk 8/10, keterbacaan 8/10. Wajan terpotong kanan + tangan jauh
  dari minyak -> geser karakter ke wajan, test diperpanjang 15 dtk.
- Test v3 (15 dtk): tangan sampai di atas minyak, tumpukan bertambah. LOLOS.
- Full lokal v1 (60 dtk): frame detik 15 & 30 HITAM — fade-out scene lama
  selesai 12 frame sebelum fade-in scene baru. Perbaikan: Scene hanya
  fade-in (crossfade). S4: badan tertutup meja -> meja turun ke 1500.
- Full lokal v2 (60 dtk): 60,011 dtk, semua frame 0/15/30/36/42/47/52/59
  dicek, tidak ada frame hitam, tokoh utuh, aksi sesuai narasi.

## Cacat yang tersisa (jujur)

- Wajan S2 masih terbaca seperti piring datar top-view di depan karakter
  front-view (perspektif tidak konsisten), tapi aksi menggoreng kebaca.
- Ekspresi anak di klimaks (47-52 dtk) datar/serius, bukan berbinar penuh;
  senyum Pak Darno di 42 dtk masih tipis (naik penuh baru ~48 dtk).
- Hujan di S3 tipis di still frame (kelihatan saat bergerak).
- Uap di S2/S4 halus.

## Render

- GitHub Actions: `gh workflow run "Render Remotion" --ref main -f composition=GorenganHaru60`
- Workflow: --concurrency=4 --gl=swangle --enable-unsafe-swiftshader (sudah terbukti).
- Jangan ubah .github/workflows/render.yml (token lokal tanpa scope workflow).
