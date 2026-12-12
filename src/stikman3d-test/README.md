# Stikman-3D Test 10 Detik

Test visual saja (TANPA VO) untuk membuktikan gaya kit Stikman-3D
(stickman-advanced v3) jalan end-to-end lewat pipeline Remotion +
Three.js + GitHub Actions. Bukan video penuh, jangan di-upload.

Composition: `Stikman3DTest10s` — 300 frame @ 30 fps = 10,0 detik,
1080x1920 vertikal. File: `Stikman3DTest.tsx`.

## Micro-story

Bedul jalan santai di trotoar kampung, ketemu Bapak dorong gerobak
botol, berhenti, senyum, melambai, lalu pulang bareng.

## Shot list (5 shot, framing baru tiap ~2 detik)

| Shot | Frame | Detik | Framing | Aksi | Caption |
|---|---|---|---|---|---|
| 1 | 0-59 | 0,0-2,0 | Wide jalan pagi | Bedul jalan di trotoar, x -2,6 ke -1,2 | BEDUL PULANG |
| 2 | 60-119 | 2,0-4,0 | Medium Bedul | Bedul jalan, x -1,2 ke 0,0, crate dekat lensa | JALAN SANTAI |
| 3 | 120-179 | 4,0-6,0 | Medium berdua | Bedul berhenti (x 0,35), Bapak dorong gerobak 2,6 ke 2,0, gerobak DI DEPAN Bapak | KETEMU BAPAK |
| 4 | 180-239 | 6,0-8,0 | MCU Bedul | Ekspresi netral ke senyum (f 180), melambai (f 200-239) | SENYUM DULU |
| 5 | 240-299 | 8,0-10,0 | Wide pulang bareng | Berdua jalan ke -x, Bapak senyum | GEROBAK BOTOL |

## Aturan gaya skill yang dipakai

- Orang flat 2D (kepala bulat krem, muka hitam kecil, kostum flat,
  topi) di set 3D PENUH: rumah, pagar, pohon, tiang lampu, tong,
  bangku, semak, crate, skyline, awan, detail tanah, matahari.
- Kamera film: fov 60, dekat ke orang (5,5-11,5 m), keyframe kamera
  dengan easing snap-then-creep (65% gerak di 30% awal shot).
- Dissolve 8 frame antar shot diwujudkan sebagai dip hangat maks 0,20
  selagi kamera tetap bergerak (bukan double-exposure sungguhan —
  keterbatasan render satu pass, sama seperti BedulStikman3D).
- Caption PUTIH 1-2 kata, top 1340 dari 1920 (~70% bawah frame),
  satu caption per shot. Wajah selalu di atas caption.
- Ekspresi berubah: netral (shot 1-3) ke senyum (shot 4-5). Kedip mata
  tiap ~110 frame.
- Finish grade: hangat, saturasi +10% (`filter: saturate(1.1)`),
  vignette lembut 12%.
- Tanpa em dash / en dash di teks layar mana pun.
- Skala natural (pelajaran Bedul Lihat Mantan v2): rumah scale 1,5
  (tinggi ~5,3 unit, sekitar 2,2x tinggi Bedul 2,4 unit). Bedul jalan
  di TROTOAR (strip terang z 0,0-1,8), bukan tengah jalan.
- Prop dekat lensa: crate di shot 2 (2,8 m di depan kamera, 0,95 m ke
  kanan, pojok bawah, tidak menutupi wajah/caption).

## Yang TIDAK dipakai

- Art pack `kit/art_v3b/` (129 gambar AI, BELUM disetujui user).
  Code-painted saja.
- Render Blender EEVEE (OOM exit 137 + EGL_BAD_MATCH di VM, tanpa GPU).
- VO / audio (test visual saja).

## Render

```bash
# bundling + typecheck lokal dulu
npx remotion compositions
npm run typecheck

# GitHub Actions (hasil final)
gh workflow run "Render Remotion" --ref main -f composition=Stikman3DTest10s
```

## Verifikasi

### v1 — run GitHub Actions 48979843368 (SUCCESS, 2 mnt 37 dtk)

- MP4: `out-gh-stikman3d-test/rendered-Stikman3DTest10s/out/Stikman3DTest10s.mp4`
  (2,4 MB, 10,000 dtk, 1080x1920, 30 fps, H.264), **0 black frame**.
- Frame QA (dilihat sendiri):
  - dtk 0 "BEDUL PULANG": wide jalan, Bedul di trotoar, rumah + tong +
    semak + tiang lampu. Wajah di atas caption.
  - dtk 2,5 "JALAN SANTAI": Bedul mid-stride, crate dekat lensa pojok
    kanan bawah. Wajah terbaca, topi dibalik jelas.
  - dtk 5 "KETEMU BAPAK": Bedul besar di tengah, tapi **Bapak terpotong
    setengah badan oleh tepi kanan frame**; gerobak tidak kelihatan.
  - dtk 7,5 "SENYUM DULU": Bedul senyum + melambai, tapi framing
    **kebaca wide, bukan MCU** (kamera sudah creep ke wide shot 5).
  - dtk 9,5 "GEROBAK BOTOL": berdua jalan bareng senyum, gerobak botol
    kelihatan penuh. Wajah di atas caption.
- Cacat v1: Bapak terpotong (shot 3), MCU tidak tertahan (shot 4),
  crate ganda pojok kanan bawah (shot 2), pita tanah kosong ~30-35%
  di bawah caption pada shot wide, sepertiga atas langit kosong.

### v2 — run GitHub Actions 48980258784 (SUCCESS)

- MP4: `out-gh-stikman3d-test/v2/rendered-Stikman3DTest10s/out/Stikman3DTest10s.mp4`
  (2,1 MB, 10,000 dtk, 1080x1920, 30 fps, H.264), **0 black frame**.
- Perbaikan: Bapak berhenti lebih dekat (x 1,7) + kamera shot 3
  digeser; MCU ditahan sampai f 240 lalu pull-out 12 frame; look y
  wide naik ke 1,5 + litter diperluas ke jalan; crate statis dihapus.
- Frame QA v2 (dilihat sendiri):
  - dtk 0: sama seperti v1, litter kini kelihatan di jalan.
  - dtk 2,5: tinggal SATU crate pojok kanan bawah (dekat lensa).
  - dtk 5 "KETEMU BAPAK": **PERBAIKAN JALAN — Bapak utuh di frame**
    (kepala, badan, kaki, kumis), roda gerobak kelihatan di tepi kanan.
  - dtk 7,5 "SENYUM DULU": **PERBAIKAN JALAN — MCU beneran.** Bedul
    besar di tengah, senyum + pipi merona + tangan melambai terangkat;
    Bapak besar di kanan. Wajah jauh di atas caption.
  - dtk 9,5: berdua senyum jalan bareng, gerobak botol penuh kelihatan.
- Cacat yang TERSISA (jujur): pita tanah/jalan kosong di bawah caption
  pada shot wide hanya berkurang sedikit (look y naik tidak cukup);
  sepertiga atas langit masih kosong (matahari + 1-2 awan); lengan
  "push" Bapak terbaca seperti tongkat abu-abu menunjuk ke Bedul,
  bukan tangan di gerobak (gerobak justru di belakangnya) — staging
  bawaan pose push dari kit aslinya; atap rumah piramida merah datar
  (gaya kartun, masih konsisten).

### v3 — revisi SEMUA cacat v2 (user: "semuanya dibenerin")

Perbaikan (4 item, semua di `Stikman3DTest.tsx`):

1. **Lengan push Bapak:** gerobak dipindah DI DEPAN Bapak searah dorong
   (posisi `bapakX - 0,63`, z 1,0; rotasi `-0,9 - PI/2` supaya gagang
   menghadap Bapak), bukan di belakangnya seperti v2. Pose push
   dilunakkan (-1,35 ke -1,15 rad) supaya tangan mengarah ke bawah ke
   gagang. Gerobak diberi palang gagang melintang supaya gagang yang
   digenggam jelas. Bapak berhenti lebih jauh (x 2,0, bukan 1,7) dan
   jalan bareng 2,0 ke 1,65 supaya ujung gerobak tidak menutupi Bedul;
   kamera MCU shot 4 digeser (pos/look x 0,5 ke 0,9) supaya kepala
   Bapak tetap utuh di frame.
2. **Langit kosong:** komponen baru `SkyFill` — 8 awan tinggi (y 5,6-7,4,
   variasi ukuran), 3 burung yang melayang pelan, 2 bukit jauh di balik
   skyline.
3. **Pita tanah kosong:** `Litter` diperluas (95 butir, x -7..7,5,
   z -2,6..8,5) + komponen baru `GrassTufts` (26 rumpun rumput) dan
   `Pebbles` (12 batu) di foreground dekat kamera (z 2,4-8,2, rendah).
   Look y shot wide dinaikkan (1,5 ke 1,75; shot 3 ke 1,55) supaya
   frame lebih condong ke langit yang kini terisi.
4. **Atap datar:** `House` kini punya varian atap — piramida diberi
   lis atap (fascia), 2 lajur genteng (cincin cone lebih gelap),
   cerobong + tutup; rumah tengah jadi atap pelana (2 panel miring +
   nok + segitiga gable + cerobong). Warna atap dibedakan per rumah
   (#B0492F, #8A3A28, #A85638).

Verifikasi v3 — run GitHub Actions 48989429322 (ronde 1) + 48989985332
(ronde 2, FINAL). MP4 final:
`out-gh-stikman3d-test/v3/rendered-Stikman3DTest10s/out/Stikman3DTest10s.mp4`
(2,5 MB, 10,000 dtk, 1080x1920, 30 fps, H.264), **0 black frame**.
File ronde 1 disimpan di `out-gh-stikman3d-test/v3-run1/` (2,3 MB).

Penilaian 4 perbaikan (frame QA dilihat sendiri, detik 0 / 2,5 / 5 / 7,5 / 9,5):

1. **Lengan push Bapak — BERHASIL.** Gerobak kini DI DEPAN Bapak
   searah dorong di semua shot (dtk 5, 7,5, 9,5): lengan abu-abu
   menjangkau ke bawah ke arah gagang/botol gerobak, bukan lagi
   menunjuk ke Bedul. Bedul tidak tertutupi gerobak (dtk 5: Bedul
   utuh di kiri, gerobak di kanan). Catatan jujur: tangan tidak
   benar-benar menempel di palang gagang (palang tertutup badan
   gerobak/botol dari sudut kamera ini) — yang terbaca adalah
   "mendorong gerobak di depan", bukan "menunjuk".
2. **Langit kosong — BERHASIL.** Awan tinggi (8), burung (3), bukit
   jauh, dan matahari kini mengisi sepertiga atas di semua shot wide
   (dtk 0, 2,5, 9,5). Tidak ada lagi bidang langit polos yang lebar.
3. **Pita tanah kosong — SEBAGIAN BESAR BERHASIL.** Ronde 1: shot 1
   (dtk 0) jauh lebih baik (rumput + batu + litter di seluruh pita),
   tapi shot 3/4/5 masih sepi. Ronde 2 (42 rumpun, 20 batu, 7 bercak
   tanah): dtk 0 dan 9,5 kini terisi jelas — rumpun rumput di
   kiri/tengah/kanan, batu, litter, dan bercak tanah elips besar
   memecah bidang tan. Sisa: shot 3 (dtk 5) masih yang paling sepi —
   cuma 1 rumpun besar + 1 batu di pita bawah caption (~70% masih
   tan polos), karena FOV horizontal shot ini sempit sehingga sedikit
   item yang masuk frame. Shot 4 (MCU, dtk 7,5) juga masih sepi di
   bawah caption, tapi frame-nya sudah penuh wajah + gerobak.
4. **Atap datar — BERHASIL.** Piramida kini punya lis atap, 2 lajur
   genteng (garis horizontal jelas terlihat di dtk 2,5 dan 0), dan
   cerobong. Rumah tengah atap pelana dengan nok + 4 lajur genteng
   (garis horizontal jelas di dtk 9,5 dan 0) + cerobong. Warna atap
   dibedakan (terakota, coklat gelap, oranye-coklat).

Cacat yang TERSISA (jujur, setelah 2 run render revisi):

- Pita tanah di bawah caption pada shot 3 (dtk 5) masih ~70% tan
  polos — FOV sempit shot ini membuat item tersebar jarang masuk
  frame. Perlu penempatan item yang diikat ke kamera/shot, bukan
  tersebar acak, kalau mau benar-benar penuh.
- Di MCU shot 4 (dtk 7,5) gerobak tampil BESAR di tengah-kanan frame
  dan bersaing dengan momen senyum Bedul — staging dorongnya benar,
  tapi komposisi MCU jadi lebih ramai dari v2.
- Tangan Bapak tidak benar-benar menggenggam palang gagang (palang
  tertutup badan gerobak dari sudut kamera) — terbaca "mendorong",
  bukan "menggenggam".

## Kesimpulan

**Gaya Stikman-3D TERBACA dan jalan end-to-end.** Orang flat 2D
kepala krem + outline tinta di set kampung 3D penuh, Bedul kaos teal
+ topi dibalik, Bapak kumis + topi coklat + gerobak botol, caption
putih 1-2 kata, grade hangat, reframing tiap ~2 detik, ekspresi
netral ke senyum + lambaian. Jalur Remotion + Three.js + GitHub
Actions terbukti (2 run sukses, masing-masing ~2,5 menit).
Tidak di-upload ke mana pun.

## Biaya: $0

Render GitHub Actions runner publik gratis. Tanpa VO, tanpa API berbayar.
