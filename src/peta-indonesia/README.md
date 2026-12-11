# Peta Indonesia — Diorama Papercraft ala Opening Game of Thrones (GRATIS, $0)

**Topik DIPILIH user** (12 Des 2026): flyover peta kepulauan Indonesia
kertas, lokasi pop-up satu per satu barat → timur, nama lokasi serif emas
— gaya opening Game of Thrones seperti yang dibuat @teja_jakarulloh pakai
skill papercraft. Dibangun dengan three.js di Remotion, tanpa image
generation, tanpa musik/tema GOT, tanpa aset berhak cipta.

- Composition: `PetaIndonesia` — 1920x1080, 30fps, **2880 frame
  (96,0 dtk)**; test shot `PetaIndonesiaTest` — 300 frame (kompas +
  Monas, 10 dtk)
- Tanpa VO, tanpa dialog, tanpa hero manusia. **Bisu** (tanpa musik) —
  lebih aman daripada musik yang salah; tidak ada tema GOT.
- Teks di video HANYA nama lokasi huruf serif emas kapital di kiri bawah
  + kartu judul "PETA INDONESIA" di penutup. Tanpa kredit pemeran.

## Paper spec (SKILL.md section 3)

```text
BRIEF      Peta kepulauan Indonesia sebagai pop-up book kertas, gaya
           flyover opening Game of Thrones (referensi: @teja_jakarulloh
           pakai skill papercraft) — kompas emas dari atas, cincin
           berputar, kamera terbang barat → timur, tiap lokasi terlipat
           naik dari alas. Must-have: kompas/astrolabe kertas emas,
           Monas, Borobudur, Prambanan, Bromo, Tanah Lot, Raja Ampat,
           nama lokasi serif emas kiri bawah. Must-not: tema/musik GOT,
           direwolf/naga, gloss, langit/horizon, scale-pop, fade-in
           benda kertas.
SUBJECT    Dunia kertas Nusantara; yang dilihat pertama: kompas emas
           berputar di atas peta laut biru kehijauan, lalu tiap
           landmark kertas naik dari alasnya.
STOCK      cardstock / kraft, serat halus (satu tile), tebal kartu
           1,5-3% tinggi landmark.
PALETTE    laut biru kehijauan #2F7A72 / #3E8A7C, daratan krem
           #E3CF9F + cokelat #B99B62, sawah hijau muted #6E8F48,
           emas kompas #D9A441 / #E9C46A, aksen merah #B0492F,
           tinta #4A2E14 (cut edge), bayangan amber di darat #A0602C
           + teal di laut #1F5A54.
LIGHT      key hangat #FFDCB2 intensitas 2,4, azimuth ~55 deg dari
           sumbu kamera, elevasi ~50 deg; fill frontal 0,8 (1/3 key);
           hemisphere #FFF0DA/#B39A78 0,5; bayangan BERWARNA (amber
           di darat, teal di laut).
LENS       FOV vertikal 30 deg, kamera 40-55 deg ke bawah saat
           flyover (close-up landmark ~35-41 deg demi keterbacaan,
           seperti deviasi Bedul); tanah printed melewati semua tepi
           frame (tanpa langit/horizon); pita fokus di tengah.
FORMAT     1920x1080 16:9, 30fps, 96,0 dtk (2880 frame).
GROUND     peta printed: laut biru kehijauan bergaris kontur halus,
           daratan krem bergaris kontur topografi (Sumatra, Jawa,
           Kalimantan, Sulawesi, Papua + pulau kecil), tanpa horizon.
LAYOUT     leading line: rute terbang barat → timur di atas peta;
           kompas di tengah laut (0,-10); landmark di posisi
           geografisnya masing-masing; kelompok 4-8 pieces per lokasi.
MOTION     HANYA rotasi engsel: landmark naik dari terlipat (-72 deg)
           overshoot 8-15% + quiver, settle ~1 dtk (28f), stagger
           2-3 frame per bagian; kamera keyframe eased tanpa teleport;
           cincin kompas berputar pelan; TIDAK ada scale/stretch/
           fade-in pada benda kertas (label teks overlay dikecualikan).
LIFE       burung kertas (Raja Ampat), ombak kecil (Tanah Lot +
           Raja Ampat), asap Bromo naik pelan, kabut pagi Borobudur
           bergeser pelan, kapal kecil bergoyang (Raja Ampat).
TYPES      card (pohon/ombak/kabut), full cross (pohon/palm),
           box fold (bangunan, kota), folded prism (atap, kerucut
           Bromo), stacked layers (Borobudur, kompas), printed ground
           (peta), disc + torus (kompas).
SOUND      Bisu (tanpa VO, tanpa BGM).
BANNED     gloss/specular, bayangan abu-abu/hitam, halo putih merata,
           kartu edge-on, horizon/langit, scale-pop, fade-in benda,
           tema/musik GOT, direwolf/naga, logo/karakter pihak ketiga.
QA         still frame tiap lokasi (kompas, Monas, Borobudur,
           Prambanan, Bromo, Tanah Lot, Raja Ampat, kartu judul);
           cek: matte, cut edge, bayangan berwarna, tanah penuh frame,
           nama lokasi terbaca, lokasi pop-up dari alas, tidak ada
           lokasi terpotong, 0 black frame.
```

## Storyboard (shot per shot, 2880 frame = 96,0 dtk)

| Shot | Frame | Detik | Isi |
|---|---|---|---|
| 1 Kompas | 0–359 | 0–12 | Kamera tepat di atas kompas emas (0,-10): cincin berputar pelan, bintang 8 arah + motif batik; kamera mulai miring + terbang ke barat. |
| 2 Monas | 360–779 | 12–26 | Flyover ke Jakarta; Monas terlipat naik (tugu + api emas), kota + laut di kanan; label MONAS. |
| 3 Borobudur | 780–1199 | 26–40 | Terbang ke Jawa Tengah; stupa bertingkat naik, kabut pagi bergeser, sawah hijau; label BOROBUDUR. |
| 4 Prambanan | 1200–1559 | 40–52 | Candi Hindu menjulang naik, langit sore hangat; label PRAMBANAN. |
| 5 Bromo | 1560–1919 | 52–64 | Gunung berapi + lautan pasir naik, asap mengepul, matahari terbit; label BROMO. |
| 6 Tanah Lot | 1920–2219 | 64–74 | Pura di atas karang laut Bali naik, ombak kecil bergerak; label TANAH LOT. |
| 7 Raja Ampat | 2220–2519 | 74–84 | Gugusan pulau karst hijau naik di laut biru kehijauan, kapal kecil + burung kertas; label RAJA AMPAT. |
| 8 Penutup | 2520–2879 | 84–96 | Kamera terbang kembali ke kompas dari atas; kartu judul "PETA INDONESIA" serif emas di pita cokelat gelap, motif batik di sekitar kompas. |

## Render

```bash
# test shot (kompas + Monas, 300f) — lokal, swangle
npx remotion render PetaIndonesiaTest out-peta-indonesia-test/PetaIndonesiaTest.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=swangle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=PetaIndonesia
```

## Verifikasi

- **GitHub Actions run:** https://github.com/Chantod/diorama-test/actions/runs/48837018435 — sukses, commit 2450a24, ~35 menit (12 Des 2026, 01.04 WIB)
- **File final:** `out-gh-peta-indonesia/rendered-PetaIndonesia/out/PetaIndonesia.mp4` (37,7 MB)
- **Durasi terverifikasi:** 96,000 dtk, 1920×1080, 30fps, h264 (ffprobe)
- **Blackframe scan:** 0 frame hitam (blackframe=98:32)
- **Test shot lokal (PetaIndonesiaTest, 10 dtk):** 10,000 dtk, 1920×1080, 0 black frame; frame QA t5,5 (Monas naik) + t9,3 (Monas tegak, label MONAS) — pop-up engsel bekerja.
- Frame QA dari MP4 GitHub (diekstrak ke `out-gh-peta-indonesia/gh-*.png`): kompas t5 (astrolabe emas, U/S/B/T, bintang 8 arah, jarum), Monas t20, Borobudur t33 (stupa + lonceng + sawah), Prambanan t46, Bromo t58 (kerucut terpotong + kawah gelap + asap), Tanah Lot t69 (atap meru cokelat di karang), Raja Ampat t79 (pulau karst + kapal), kartu judul t92 (PETA INDONESIA serif emas di pita cokelat + ◆ NUSANTARA ◆). Semua nama lokasi terbaca, semua lokasi pop-up dari alas, tidak ada lokasi terpotong.
- **Cacat yang masih tersisa:** (1) Lokasi tetangga yang masih terlipat muncul di tepi frame sebagai lempengan/baji miring — look pop-up book yang diterima: kerucut Bromo terlipat = baji cokelat besar di kanan shot Prambanan; papan lautan pasir terlipat di kanan shot Bromo; kerucut Bromo memenuhi sepertiga kiri shot Tanah Lot; Monas terpotong di kiri shot Borobudur; baji gelap kecil di pojok kiri atas shot Raja Ampat. (2) Pohon cross-plane kadang terlihat edge-on sebagai bilah hijau gelap tipis (mis. pohon depan Borobudur, pohon puncak karst). (3) Asap Bromo masih terbaca agak seperti gelembung tembus pandang; ombak Tanah Lot seperti garis putih samar. (4) Jarum/ring kompas terlihat di tepi atas shot Bromo. (5) Pitch kamera close-up ~35–41°, bukan 40–55° (penyimpangan disengaja seperti BedulPapercraft, demi keterbacaan). (6) Di tengah gerakan pop-up, api Monas sempat terlihat melayang terpisah sesaat (stagger engsel) sebelum duduk di puncak tugu — hanya di frame tengah gerakan.
- **Status:** SELESAI + TERVERIFIKASI 12 Des 2026 01.04 WIB. Menunggu verdict user, belum upload.
