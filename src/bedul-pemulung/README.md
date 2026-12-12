# Bedul dan Bapak Pemulung — RESET TOTAL ke 3D boneka (GRATIS, $0)

**RESET dari stickman** (10 Des 2026, user setuju setelah menonton
@cerita.bikintangis): gaya stickman lama DIBUANG total — tidak ada lagi
kepala bulat putih, beanie merah, syal kuning, garis hitam tipis.
Gaya baru: **animasi 3D bergaya boneka (stylised 3D, low-poly /
doll-like)** — karakter proporsi gemuk/chunky, muka polos minimal,
shading lembut, warna hangat saturasi tinggi, gerakan pelan dan
emosional. Dibangun dengan Three.js / @react-three/fiber di Remotion
(pola kamera/GL dari `src/DioramaTest.tsx` yang terbukti jalan di
GitHub). Bukan AI video generator, bukan fal.ai/Veo.

Formula cerita (diambil dari referensi, cerita ORIGINAL): tuduhan →
twist → penebusan. Narasi orang pertama (suara Bedul), teks layar
BESAR KAPITAL putih + kata kunci kuning (ala referensi), tanpa BGM
yang menonjol — emosi dari suara, jeda, dan visual.

- Composition: `BedulBapakPemulung` — 1080x1920, 30fps, **1800 frame
  (60,0 dtk)**
- Test shot: `BedulBapakPemulungTest` — 270 frame (hook s1 saja)
- VO: `public/audio/bedul-pemulung/vo.mp3` (57,962 dtk, suara D
  avocado_v2:vg_id_m44, speed 92, loudnorm -16) — digenerate per part
  pakai `/opt/hatch/bin/tts`, part di-convert ke 44100 Hz stereo dulu
  sebelum concat, jeda 0,5 dtk antar part. Durasi part: p0 8,488 |
  p1 14,966 | p2 14,314 | p3 7,749 | p4 10,445 dtk.
- Storyboard: `storyboard.json` (format skill stickman-story-short)

## Naskah (5 scene, 1 part VO per scene)

| Scene | Frame | Detik | Narasi |
|---|---|---|---|
| s1 hook | 0–269 | 0,0–9,0 | Aku malu bapakku pemulung. Tiap pulang, bapak bau dan kotor. Aku pura-pura nggak kenal, kalau ada teman yang lihat. |
| s2 konflik | 270–733 | 9,0–24,4 | Teman-teman ngejek, bapak lo pemulung ya? Aku cuma diam. Di rumah, aku makan sendiri, nggak mau duduk bareng bapak. Bapak makan di teras, sendirian, sambil senyum ke aku. Senyum yang bikin aku makin nggak enak. |
| s3 twist | 734–1177 | 24,5–39,2 | Suatu sore, aku buka laci bapak. Ada buku tabungan. Aku buka pelan-pelan. Isinya, buat kuliah aku. Tanganku gemetar. Di halaman pertama, ada tulisan tangan bapak: buat kuliah Bedul. |
| s4 kilas balik | 1178–1424 | 39,3–47,5 | Ternyata tiap botol yang bapak pungut, tiap gerobak yang bapak dorong di bawah matahari, itu semua buat aku kuliah. |
| s5 penutup | 1425–1799 | 47,5–60,0 | Besoknya, aku ikut bapak narik gerobak. Pulang bareng, di bawah matahari sore. Hari itu, untuk pertama kalinya, aku nggak malu jalan di samping bapak. |

Pesan: jangan menilai orang dari penampilan dan pekerjaan —
pengorbanan orang tua sering tidak kelihatan.

## Desain tokoh 3D boneka (kunci, IDENTIK di semua scene)

- **Bedul**: kepala bulat besar warna kulit, rambut hitam pendek,
  mata titik hitam, alis tipis ekspresif, mulut kecil; badan chunky
  (kaos teal), celana gelap. Ekspresi: malu (menunduk), sedih (alis
  miring), kaget (mulut O), senang (senyum + pipi merona).
- **Bapak**: sama, tapi topi coklat, kumis, baju abu lusuh, celana
  coklat, kulit lebih gelap, sedikit membungkuk, dorong gerobak.
- **Teman**: 2 tokoh kecil (baju merah + kuning), menunjuk + tertawa.
- **Teller bank**: baju navy, senyum.
- Gerobak pemulung dipakai ulang di s1/s4/s5: bak kayu + 2 roda +
  botol plastik + karung.

## Beat table (aksi per scene)

| Scene | Latar | Aksi | Kamera |
|---|---|---|---|
| s1 | Jalan depan rumah pagi, rumah + pohon + matahari | Bapak jalan dorong gerobak pulang; Bedul menjauh menunduk malu; 2 teman menunjuk + tertawa | Wide, slow push-in |
| s2a | Jalan, sore | Teman ngejek, Bedul menunduk lalu jalan pergi | Medium, slow push-in |
| s2b | Dalam rumah, lampu gantung hangat | Bedul makan sendiri menghadap kamera, sedih; Bapak makan sendiri di teras lewat pintu | Medium, slow push-in |
| s3 | Kamar sore, lemari berlaci | Bedul buka laci, angkat buku tabungan, halaman "BUAT KULIAH BEDUL" menghadap kamera + kilau reveal | Close, slow push-in |
| s4a | Lapangan panas | Bapak membungkuk pungut botol di tanah | Medium |
| s4b | Jalan panas, matahari besar | Bapak dorong gerobak | Wide |
| s4c | Loket bank | Bapak serahkan uang, teller senyum di balik loket | Medium |
| s5 | Jalan matahari sore | Bedul + Bapak dorong gerobak bersama, pulang bareng | Wide, slow push-in |

Transisi antar scene: crossfade langit 15 frame (scene baru naik
opacity 0→1 di atas langit scene lama).

## Caption besar kapital (gaya referensi)

- Kata per kata, maksimal 3 kata tampil sekaligus; kata yang sedang
  diucapkan **kuning**, sisanya putih; font Arial Black 62–92px,
  bayangan tebal; band y ~1380–1600.
- Timing kata: proporsional berdasarkan panjang kata di dalam span VO
  tiap part (lihat `CAPTION_PARTS` / `TIMED_PARTS` di
  `BedulBapakPemulung.tsx`).

## Pelajaran teknis (diterapkan di sini)

- Lokal `--gl=angle` GAGAL membuat WebGL context untuk 3D (error
  `THREE.WebGLRenderer: Error creating WebGL context`) — lokal pakai
  `--gl=swangle --enable-unsafe-swiftshader` (jalan). GitHub tetap
  `--gl=swangle` (workflow sudah begitu).
- Kamera: pakai `state.camera` dari argumen `useFrame` + `lookAt`
  (pola DioramaTest) — JANGAN `useThree()` saat render.
- Topi Bapak: potongan half-sphere θ=π/2 menutupi mata/alis (mata
  berada DI DALAM bola topi) — dipakai θ=π/2.6 + alis turun ke y 0.16.
- Framing vertikal: lebar tampak = 2·tan(21°)·jarak·(1080/1920);
  di jarak 8 hanya ~±1,9 unit — semua tokoh/prop penting harus di
  dalam ±1,7 unit (cek frame s1/s2a/s3/s4a).
- Teman yang berdiri sejajar di z yang sama akan saling menutupi —
  pisahkan juga di z (teman ke-2 di belakang).
- Tokoh duduk menghadap meja (punggung ke kamera) kehilangan muka —
  di s2b Bedul dipindah ke sisi jauh meja MENGHADAP kamera.

## Biaya: $0

Tidak ada panggilan fal.ai / Veo / API berbayar. VO digenerate pakai
TTS lokal gratis, tanpa BGM, render lokal + GitHub Actions (runner
publik gratis). `film.py` tidak dipakai sama sekali.

## Render

```bash
# test shot hook s1 (270f) — lokal, swangle (angle gagal untuk 3D)
npx remotion render BedulBapakPemulungTest out-bedul-pemulung/BedulBapakPemulungTest.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=swangle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=BedulBapakPemulung
```

## Verifikasi GitHub (hasil final)

- **Run pertama 48695944800** (11 Des 2026 02.09 WIB): sukses, render
  6 mnt 37 dtk, MP4 60,000 dtk, 1080x1920, 13,7 MB, 0 frame hitam.
  CACAT: detik 35 halaman buku tabungan tertutup merah + moiré —
  z-fighting (plane halaman z=0 koplanar dengan muka depan kotak
  merah z=0).
- **Perbaikan:** plane halaman dimajukan ke z=0.03; dicek still lokal
  f=1050 — teks "BUKU TABUNGAN / BUAT KULIAH BEDUL / — BAPAK —"
  terbaca penuh dan tajam.
- **Run final 48697354481** (11 Des 2026 02.20 WIB):
  https://github.com/Chantod/diorama-test/actions/runs/48697354481 —
  sukses, render 4 mnt 39 dtk, MP4 **60,000 dtk, 1080x1920, H.264+AAC,
  9,1 MB, 0 frame hitam** (ukuran turun dari 13,7 MB karena moiré
  z-fighting yang berkedip sudah hilang). File:
  `out-gh-bedul-pemulung/out/BedulBapakPemulung.mp4`.
- Frame QA dari MP4 GitHub (detik 0/10/25/35/45/55/59): dtk 0 hook
  "AKU MALU" + Bapak dorong gerobak; dtk 10 teman ngejek, Bedul
  menunduk; dtk 25 buku tabungan mulai terangkat; dtk 35 halaman
  "BUAT KULIAH BEDUL" terbaca penuh; dtk 45 Bapak setor ke bank,
  teller senyum; dtk 55–59 Bedul + Bapak dorong gerobak pulang di
  bawah matahari sore, caption sudah habis di frame akhir.
- Frame QA lokal (still, sebelum GitHub): k120/k350/k550/k950/k1220/
  k1300/k1380/k1650 di `out-bedul-pemulung/` — semua scene dicek:
  s1 Bapak dorong gerobak + Bedul menunduk malu + teman menunjuk;
  s2 Bedul makan sendiri sedih menghadap kamera, Bapak makan di
  teras; s3 buku tabungan "BUAT KULIAH BEDUL" terbaca penuh; s4 Bapak
  pungut botol + dorong gerobak di panas + setor ke bank, teller
  senyum; s5 Bedul + Bapak dorong gerobak bersama di matahari sore.

## v2-smooth — perbaikan gerakan (user: "udah cakep tapi masih agak
patah-patah, animasi perbaiki lagi lebih nyata")

Gaya 3D boneka, karakter, cerita, naskah, VO, caption TIDAK berubah.
Yang berubah hanya kehalusan + realisme gerakan. Akar masalah v1
(dicatat setelah membaca kode):
1. Fase jalan konstan (`walk = f * 0.22`) sementara posisi di-ease —
   kaki melangkah dengan kecepatan tetap padahal badan melambat/
   mempercepat → kaki selip / melayang.
2. Roda gerobak diputar dari fase jalan (`-walk * 0.5`), bukan dari
   jarak — roda selip terhadap tanah.
3. Kamera loncat posisi tiap ganti scene (branch CameraRig tanpa
   transisi) + scene 3D berganti mendadak — potongan terasa patah.
4. Tidak ada kedip mata, napas, atau squash — tokoh diam seperti
   patung di antara gerakan.
5. Lengan Bapak di s4a hanya "forward" statis — tangan tidak pernah
   menyentuh botol.

Perbaikan v2 (di `BedulBapakPemulung.tsx`):
- Easing baru: `easeInOutCubic` (semua gerakan posisi/kamera),
  `easeOutCubic` (melambat ke posisi akhir), `easeOutBack`
  (overshoot ringan buku terangkat), `smoothstep` (membungkuk
  bertahap). Gerakan linear untuk tubuh/kamera dihapus.
- Siklus jalan dari JARAK: `walkPhaseFromDistance(dist)` (stride
  0,55 unit/langkah) — kaki kiri/kanan bergantian (rotasi ±0,48),
  kaki yang mengayun terangkat (foot lift 0,14), badan naik-turun
  2x per siklus + squash 2%, lengan ayun berlawanan dengan kaki.
- Roda menggelinding benar: `wheelAngle = -jarak / 0,26` (jari-jari
  roda 0,26) di s1, s4b, s5. Gerobak terasa berat: mulai pelan
  (easeInOutCubic) lalu stabil + goyangan kecil 0,015 rad.
- Kamera: 24 frame pertama tiap scene di-blend (easeInOutCubic)
  dari posisi akhir scene sebelumnya — tidak ada lagi teleport.
- Transisi: dip-to-warm 12 frame di batas scene/vignette
  (270, 734, 1178, 1260, 1342, 1425), opasitas maks 0,5.
- Secondary motion: kedip mata (periode ~110 frame, 7 frame),
  napas dada saat diam, goyangan kecil saat diam, botol di gerobak
  ikut goyang.
- s4a pungut botol: membungkuk bertahap (smoothstep 30 frame),
  tangan menyentuh botol, botol terangkat dari tanah ke gerobak
  (naik 0,55 + geser ke bak).
- Cacat lama: teman ke-2 digeser ke [2,75, -1,9] (s1) / [2,5, -1,9]
  (s2a); Bedul di s2a diputar ke rotationY -0,55 (wajah lebih
  menghadap kamera, bukan 3/4 membelakangi); Bedul di s5 digeser
  ke [x+1,0, 0,95] supaya Bapak tidak tertutup.
- Test lokal v2: test-s1 (270f, 9,0 dtk) + test-s5 (frame
  1425–1799, 12,5 dtk) — frame per 0,5 dtk dicek: kaki Bapak
  bergantian, gerobak ikut bergerak, roda berputar, Bedul+Bapak
  terpisah di s5.
- **Render GitHub v2 (run 48706933881, 11 Des 2026 10.45 WIB):**
  https://github.com/Chantod/diorama-test/actions/runs/48706933881 —
  SUCCESS, job render 5 mnt 5 dtk, MP4 **60,000 dtk, 1080x1920,
  H.264+AAC, 9,5 MB, 0 frame hitam**, audio sehat (mean -20,4 dB).
  File: `out-gh-bedul-pemulung/v2-smooth/out/BedulBapakPemulung.mp4`
  (v1 tidak ditimpa). Frame QA detik 0/10/25/35/45/55/59 lolos:
  teman ke-2 terlihat penuh di dtk 10, halaman "BUAT KULIAH BEDUL"
  terbaca di dtk 35, Bedul+Bapak terpisah di s5. Rangkaian frame
  5 fps dtk 2–4 dan 50–55: kaki bergantian, gerobak maju mulus,
  tidak ada lompatan. Cacat tersisa: wajah Bedul di segmen jalan
  pergi (dtk 50–55) hanya terlihat sepotong profil karena kamera
  mengambil dari belakang/samping — framing "berjalan menjauh".

## Cacat yang masih tersisa (jujur)

- s1/s2a: teman ke-2 masih sebagian tertutup teman ke-1 (kepala dan
  badan terlihat, tapi bahu tertutup).
- s2a: wajah Bedul masih 3/4 membelakangi kamera saat jalan pergi —
  ekspresi sedih hanya terbaca dari alis + profil.
- s3: tekstur halaman buku tabungan ada moiré (garis vertikal halus)
  di sisi kanan saat dilihat miring.
- s4a: lengan Bapak saat memungut botol hanya terangkat sedikit —
  aksi memungut terbaca lewat botol di tanah + gerobak, bukan dari
  tangan yang menyentuh botol.
- s5: Bapak masih sebagian tertutup Bedul (kepala + badan kiri
  kelihatan, badan kanan tertutup) karena mereka jalan beriringan.
- Matahari di s1/s4 tampak pucat (lingkaran krem, bukan oranye pekat).
- Warning non-fatal di log GitHub: Node.js 20 deprecated — tidak
  memengaruhi hasil.
