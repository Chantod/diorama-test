# Gorengan Terakhir Pak Darno — 60 detik, 1080x1920, 30fps

Reels cerita haru pedagang gorengan. Naskah sudah disetujui user (10 Des 2026).
Engine: Remotion (SVG) — BUKAN Three.js.
Catatan engine: skill animation-studio itu engine canvas standalone dan
tidak bisa di-render pipeline Remotion/GitHub Actions, jadi gayanya
diterapkan di Remotion.
v3 (10 Des 2026, user minta ganti gaya jadi CARTOON DRAWING):
outline hitam tebal (5px) di semua tokoh/objek, warna flat cerah + cel
shading satu bidang gelap, mata besar (bola mata putih + pupil + highlight
ganda), alis tebal, mulut terbuka lebar saat senyum penuh, air mata
kartun tetes besar ber-outline, uap awan puffy ber-outline, hujan tetes
besar bentuk air mata, gelembung minyak besar ber-outline, awan kartun
puffy + matahari bersinar di S2/S5, squash & stretch ringan (anak gepeng
saat lari, Pak Darno memanjang saat ketawa). Naskah/VO/BGM/durasi tidak
berubah; teks akhir tetap fade-in detik 54, penuh detik 56.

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

## Revisi v2 (10 Des 2026, feedback user: teks telat + animasi ga terinci)

- TEKS AKHIR: fade-in mulai detik 54 (lf=60), penuh detik 56 (lf=120),
  hold sampai detik 60. Sebelumnya mulai detik 58, penuh ~59.
- BUG MULUT (temuan utama saat cek frame v2): mulut Pak Darno (y~34) dan
  anak (y~24) digambar TEPAT DI LEVEL MATA, jadi terbaca seperti alis
  galak/cemberut. Dipindah ke bawah hidung: Pak Darno y~66, anak y~50.
  Alis juga dilembutkan: naik + melandai saat senyum.
- Ekspresi: mata berbinar lebih besar (highlight ganda), pipi anak naik +
  merona lebih kuat, alis anak baru (lembut, naik saat senyum), air mata
  Pak Darno 2 tetes mulai smile 0.6 (sebelumnya 1 tetes dari 0.75).
- Mikro: kedip berkala (~6 frame tiap 100-110 frame), napas bahu
  naik-turun pelan, jari tangan (3 ruas) di tangan Pak Darno + anak.
- Wajan: badan dari samping (dinding + gagang), bukan piring top-view;
  gelembung 6 -> 9, gorengan berbintik adonan.
- Uap: 3 -> 5 gumpalan, opacity 0.28 -> 0.45. Hujan: 26 -> 48 tetes +
  cipratan + riak genangan. BUG HUJAN: Rain ditaruh langsung di <div>,
  jadi <g>/<line> tidak ter-render — hujan TIDAK kelihatan di v1.
  Diperbaiki: dibungkus <svg> di S3.
- Gorengan berbintik di tumpukan S2, nampan S3, bungkusan S4. Gerobak S3
  bergoyang pelan. Kaleng koin: isi kelihatan dari atas. Lampu S6:
  2 lapis halo.
- Kamera: S1 dolly zoom 1.08, S5 push-in klimaks 1.09 (awalnya 1.14 —
  terlalu nge-zoom, gerobak terpotong jadi kotak biru).
- Cek frame v2 lokal: f1440 senyum benar di bawah hidung, f1500 mata
  Pak Darno tertutup senyum + air mata, anak berbinar + bintang,
  f1680 teks penuh di detik 56, f600 hujan kelihatan.
- Render GitHub v2: run 48473809775 SUCCESS, job render 2 mnt 27 dtk,
  file out-gh-gorengan/v2/out/GorenganHaru60.mp4 — video 60,000 dtk,
  1080x1920, 7,9 MB, blackframe scan 0 frame hitam. Frame dari MP4
  GitHub dicek di 48/54/56/59 dtk: 48 senyum + mata berbinar benar,
  54 teks mulai fade-in, 56 teks penuh, 59 teks hold penuh.

## Cacat yang tersisa (jujur)

- Gerobak di S5 masih terpotong sebagian saat push-in klimaks (fokus ke wajah) — di v3 latarnya jadi kotak biru polos di kiri frame detik 48.
- Cipratan/riak hujan di jalan masih halus di still frame.
- Uap di S2/S4 masih halus walau sudah diperkuat.
- Wajan di S2 masih terbaca agak top-view (elips minyak datar) walau badannya sudah dari samping.
- S1: lengan kanan Pak Darno sempat kepotong tepi frame di test shot v3 — diperbaiki (x 800->760, armR -52->-38) sebelum render full lokal.
- S3 detik 30: kaleng koin menutupi sebagian kaki kiri Pak Darno (sama seperti v2).

## Revisi v3 (cartoon drawing) — cek frame

- Test shot 15 dtk (GorenganTest10) lokal: gaya kartun jelas (outline tebal,
  mata besar, warna flat cerah, awan + uap puffy, gelembung besar).
- Full lokal v3: 60,011 dtk, 1080x1920, blackframe scan 0 frame hitam.
  Frame dicek: 0/15/30/42/48/54/56/59 — 48 klimaks kartun terbaca
  (senyum lebar + air mata besar + anak mata besar), 56 teks penuh,
  59 teks hold penuh.
- Render GitHub v3: run 48497378379 SUCCESS, job render 2 mnt 35 dtk,
  file out-gh-gorengan/v3/out/GorenganHaru60.mp4 — video 60,000 dtk,
  1080x1920, 11 MB, blackframe scan 0 frame hitam. Frame dari MP4
  GitHub dicek di 48/54/56/59: identik dengan lokal, 48 klimaks kartun,
  56 teks penuh, 59 teks hold penuh.

## Revisi v4 — RESET TOTAL (10 Des 2026, 14.48 WIB)

Kode v3 diarsipkan di `src/gorengan/archive-v3/` (GorenganHaru60.tsx +
characters.tsx + README). `characters.tsx` + `GorenganHaru60.tsx` ditulis
ulang DARI NOL — bukan patch. Naskah/VO/BGM/durasi/teks-akhir (fade 54,
penuh 56) tidak berubah.

Sistem baru v4:
- `<Face>` — SATU definisi wajah untuk Pak Darno + Anak. Geometri
  terkunci: mata cy=-0.20r, hidung +0.12r, mulut +0.48r — mulut TIDAK
  MUNGKIN naik ke level mata lagi (bug v2).
- `<GerobakCart>` — satu komponen SVG gerobak untuk S3 + S5.
- `<WajanSide>` — side-view murni: dinding dalam setinggi 64 unit,
  minyak elips sempit, gorengan menonjol di atas garis minyak.
- `<SteamPuff>` — 6 gumpalan, opacity puncak 0.8 (v3: 5, 0.55).
- `<RainDrops>` — cipratan/riak lebih besar; tetap di dalam `<svg>`.
- `<Stage>` — fade-in saja + zoom max 1.03 (klimaks), 1.02 lainnya.
- Safe zone x 70..1010 untuk semua tokoh/objek penting; kaki di tanah
  pakai satu rumus y = feetY - HEIGHT*scale (PAK_H=300, ANAK_H=228).

Perbaikan konkret vs v3 (dicek di still lokal):
- S5 klimaks (f1440, 48 dtk): gerobak UTUH di kiri (x 70..410),
  Pak Darno + anak utuh bersebelahan, zoom cuma 1.03 — tidak ada lagi
  kotak biru terpotong.
- S3 (f600/f900): kaleng di x=900, kaki Pak Darno berakhir ~831 —
  kaleng TIDAK menutupi kaki. 4 koin R masuk satu per satu.
- S2 (f450): wajan terbaca sebagai panci dalam dari samping,
  uap puffy putih jelas di atas wajan, tumpukan 6 gorengan.
- S6 (f1680/f1770): teks penuh detik 56, hold sampai 59; Pak Darno
  senyum lebar + air mata, anak senyum + pegang gorengan.
- S1 (f90): Pak Darno utuh, api + jam 03.00 + bulan kelihatan.

Cacat tersisa (jujur):
- Hujan membentuk baris diagonal yang agak berpola di still frame.
- S3: tangan Pak Darno tidak sampai menyentuh kaleng saat "ngitung
  receh" — aksinya terbaca lewat koin yang muncul satu per satu.
- S1: api lebih mirip kubah oranye daripada lidah api.
- S4: lengan Pak Darno menggantung saat bungkus (gorengan muncul
  satu per satu di kertas sebagai penanda aksi).
- Frame 0 gelap (awal fade-in) — normal, bukan frame hitam di tengah.

Render GitHub v4: run 48499565926 SUCCESS (total 2 mnt 41 dtk),
file `out-gh-gorengan/v4-reset/out/GorenganHaru60.mp4` — video 60,000 dtk
(1800 frame @ 30fps), 1080x1920, 10,7 MB (10.704.116 byte), blackframe
scan 0 frame hitam. Frame dari MP4 GitHub dicek di 48/54/56/59:
48 klimaks gerobak utuh + senyum benar, 54 teks belum muncul (awal
fade), 56 teks penuh, 59 teks hold penuh. Commit b428c23.

## Render

- GitHub Actions: `gh workflow run "Render Remotion" --ref main -f composition=GorenganHaru60`
- Workflow: --concurrency=4 --gl=swangle --enable-unsafe-swiftshader (sudah terbukti).
- Jangan ubah .github/workflows/render.yml (token lokal tanpa scope workflow).
