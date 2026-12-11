# Bedul dan Bapak Pemulung — RESET ke gaya kit Stikman-3D (stickman-advanced v3)

**RESET dari 3D boneka dan papercraft**: gaya baru dari kit
`~/workspace/custom-skills/stikman-3d/` (stickman-advanced v3, kit
author, SKILL.md hasil konversi dari CLAUDE.md kit). Orang kartun 2D
flat (kepala bulat krem, muka hitam kecil, kostum gambar, anggota
tubuh tipis, topi) berdiri di dalam set 3D PENUH — bukan latar kosong.
Kamera film: lensa sangat lebar dekat ke orang, snap lalu creep,
framing baru kira-kira tiap 2 detik, dissolve lembut 8 frame antar
shot, hard cut hanya di momen pukulan. Caption 1-3 kata PUTIH,
sinkron kata, di ~70% ke bawah frame. Wajah selalu di atas caption.
Ekspresi berubah di kata kunci. Finish grade hangat, saturasi +10%,
vignette lembut. Tanpa em dash / en dash di teks layar mana pun.

## Yang diambil dari kit — dan yang TIDAK

| Dari kit | Dipakai? | Catatan |
|---|---|---|
| Orang flat 2D di set 3D penuh | YA | `FlatPerson`: kepala bulat krem + outline tinta, muka hitam kecil, badan/baju tipis flat (meshBasicMaterial, tanpa shading), topi, tangan krem. Set 3D: rumah, gerobak, pohon, pagar, tong, bangku, tiang lampu, rak buku, skyline, awan, detail tanah. |
| Kamera film (lensa lebar, snap-then-creep, framing baru) | YA | fov 60, kamera dekat (4,8-12,5 m), 31 keyframe kamera, easing snap (65% gerak di 30% awal shot, sisanya creep). |
| Dissolve 8 frame antar shot | YA, diwujudkan sebagai dip | Render satu pass di Remotion tidak bisa double-exposure dua gambar; dissolve diwujudkan sebagai dip hangat 8 frame (maks opasitas 0,20) selagi kamera tetap bergerak. Bukan dissolve sungguhan — dicatat jujur di sini. |
| Prop dekat lensa (~1 dari 5 shot) | YA | 6 shot: crate, barrel, bush, pot — 2,8 m di depan kamera, 0,95 m ke kanan, pojok bawah, tidak menutupi wajah/caption. |
| Ekspresi berubah di kata kunci | YA | malu (s1), sedih (s2), kaget (s3, buku terbuka), senyum (s4c, s5). Kedip mata ~110 frame. |
| Finish grade hangat, saturasi +10%, vignette | YA | `filter: saturate(1.1)` di wrapper 3D + vignette radial 12%. |
| Caption 1-3 kata putih, ~70% bawah | YA | Semua kata putih (tanpa highlight kuning — mengikuti kit, bukan versi boneka). Top 1340 dari 1920. |
| Art pack `kit/art_v3b/` (129 gambar AI-generated) | TIDAK | User BELUM menyetujui pemakaiannya; aturan tetap user melarang gambar AI generatif tanpa izin eksplisit. Jalur code-painted (v2) dari kit: bentuk, warna dan ink dari kode. |
| Render Blender EEVEE | TIDAK | Kit butuh GPU (diuji RTX 3070, 1880 frame = 96,7 menit); VM ini dan runner GitHub CPU tidak punya GPU, render penuh akan makan waktu berjam-jam dan bisa melebihi batas 6 jam. Diterjemahkan ke Remotion + Three.js, render GitHub Actions. |
| Kokoro voice | TIDAK | Narasi Bedul sudah ada: VO suara D dipakai ulang (`public/audio/bedul-pemulung/vo.mp3`, 57,962 dtk). |

## Karakter (gaya kit, dari kode — bukan art pack)

- **Bedul**: kepala bulat krem, muka hitam kecil, kaos teal, celana gelap, **topi dibalik** (ciri Bedul yang sudah dikunci).
- **Bapak**: kepala bulat krem, kumis, topi coklat, kemeja abu lusuh, celana coklat, gerobak dorong.
- **Teman**: 2 orang — baju merah + topi datar, baju kuning + topi jerami. Dibedakan lewat topi + warna baju di ukuran HP.
- **Teller bank**: baju navy + topi bowler.

## Naskah (SAMA seperti BedulBapakPemulung, jangan diubah)

| Scene | Frame | Detik | Narasi |
|---|---|---|---|
| s1 hook | 0-269 | 0,0-9,0 | Aku malu bapakku pemulung. Tiap pulang, bapak bau dan kotor. Aku pura-pura nggak kenal, kalau ada teman yang lihat. |
| s2 konflik | 270-733 | 9,0-24,4 | Teman-teman ngejek, bapak lo pemulung ya? Aku cuma diam. Di rumah, aku makan sendiri, nggak mau duduk bareng bapak. Bapak makan di teras, sendirian, sambil senyum ke aku. Senyum yang bikin aku makin nggak enak. |
| s3 twist | 734-1177 | 24,5-39,2 | Suatu sore, aku buka laci bapak. Ada buku tabungan. Aku buka pelan-pelan. Isinya, buat kuliah aku. Tanganku gemetar. Di halaman pertama, ada tulisan tangan bapak: buat kuliah Bedul. |
| s4 kilas balik | 1178-1424 | 39,3-47,5 | Ternyata tiap botol yang bapak pungut, tiap gerobak yang bapak dorong di bawah matahari, itu semua buat aku kuliah. |
| s5 penutup | 1425-1799 | 47,5-60,0 | Besoknya, aku ikut bapak narik gerobak. Pulang bareng, di bawah matahari sore. Hari itu, untuk pertama kalinya, aku nggak malu jalan di samping bapak. |

## Shot list (31 keyframe kamera, ikat ke kata VO)

| Shot | Frame | Detik | Framing | Aksi / kata kunci |
|---|---|---|---|---|
| 1 | 0-41 | 0,0-1,4 | Wide jalan pagi | Bapak dorong gerobak pulang |
| 2 | 42-89 | 1,4-3,0 | Medium Bapak | "bapak bau dan kotor" |
| 3 | 90-139 | 3,0-4,6 | MCU Bedul malu | "pura-pura nggak kenal" + crate dekat lensa |
| 4 | 140-189 | 4,7-6,3 | Medium teman | Teman menunjuk + tertawa |
| 5 | 190-239 | 6,3-8,0 | Wide jalan | Bedul menjauh |
| 6 | 240-269 | 8,0-9,0 | Medium Bedul pergi | Transisi ke s2 |
| 7 | 270-319 | 9,0-10,6 | Medium teman ngejek | "bapak lo pemulung ya?" |
| 8 | 320-369 | 10,7-12,3 | MCU Bedul jalan pergi | "aku cuma diam" |
| 9 | 370-419 | 12,3-14,0 | Wide jalan sore | Transisi ke dalam rumah |
| 10 | 420-479 | 14,0-16,0 | Wide meja makan | Bedul makan sendiri |
| 11 | 480-539 | 16,0-18,0 | CU Bedul sedih | "nggak mau duduk bareng bapak" + barrel dekat lensa |
| 12 | 540-599 | 18,0-20,0 | Medium Bapak di teras | "bapak makan di teras, sendirian" |
| 13 | 600-669 | 20,0-22,3 | CU Bedul sedih | "senyum yang bikin aku makin nggak enak" |
| 14 | 670-733 | 22,3-24,4 | Wide dalam rumah | Transisi ke s3 |
| 15 | 734-799 | 24,5-26,6 | Wide kamar | "suatu sore, aku buka laci bapak" |
| 16 | 800-869 | 26,7-29,0 | MCU Bedul di laci | "ada buku tabungan" + pot dekat lensa |
| 17 | 870-949 | 29,0-31,6 | CU buku terangkat | "aku buka pelan-pelan" |
| 18 | 950-1029 | 31,7-34,3 | Macro buku tabungan | "buat kuliah aku" — halaman BUAT KULIAH BEDUL terbaca |
| 19 | 1030-1109 | 34,3-37,0 | CU Bedul kaget | "tanganku gemetar" + crate dekat lensa |
| 20 | 1110-1177 | 37,0-39,2 | Wide kamar | "tulisan tangan bapak: buat kuliah Bedul" |
| 21 | 1178-1219 | 39,3-40,6 | Medium Bapak membungkuk | "tiap botol yang bapak pungut" |
| 22 | 1220-1259 | 40,7-42,0 | CU botol terangkat | Botol dari tanah ke gerobak |
| 23 | 1260-1299 | 42,0-43,3 | Wide gerobak di panas | "tiap gerobak yang bapak dorong" |
| 24 | 1300-1341 | 43,3-44,7 | Medium dorong gerobak | "di bawah matahari" |
| 25 | 1342-1379 | 44,7-46,0 | Wide loket bank | Bapak serahkan uang |
| 26 | 1380-1424 | 46,0-47,5 | CU Bapak + uang | "itu semua buat aku kuliah" + barrel dekat lensa |
| 27 | 1425-1499 | 47,5-50,0 | Wide matahari sore | "besoknya, aku ikut bapak narik gerobak" |
| 28 | 1500-1579 | 50,0-52,6 | Medium berdua | "pulang bareng, di bawah matahari sore" |
| 29 | 1580-1659 | 52,7-55,3 | Medium wajah berdua | "hari itu, untuk pertama kalinya" + bush dekat lensa |
| 30 | 1660-1739 | 55,3-58,0 | Wide pulang bareng | "aku nggak malu jalan di samping bapak" |
| 31 | 1740-1799 | 58,0-60,0 | CU wajah bahagia | Penutup, caption habis |

## Perbaikan setelah QA GitHub v1 (run 48849361291)

- **Topi bowler teller menutupi seluruh muka** (cakram hitam di depan
  kepala, hanya mata yang mengintip di tepi bawah): brim dipindah ke
  belakang kepala (z negatif), kubah jadi setengah lingkaran di atas.
  Cacat yang sama pada topi jerami sudah diperbaiki sebelum render v1.
- **Kepala Bedul + Bapak di s5 terlalu pipih** (rotationY 1,05 = 60
  derajat dari kamera, lebar tampak 50%): diubah ke 0,6 rad (34
  derajat, lebar tampak 83%) supaya wajah tetap terbaca — sesuai kit
  ("selalu menghadap kamera"). s1/s4b tetap 1,05 karena di frame lebar
  3/4 terbaca baik.

## Verifikasi GitHub

- **Run v1 48849361291** (12 Des 2026 01.37 WIB): SUCCESS, MP4
  **60,000 dtk, 1080x1920, H.264+AAC, 16,0 MB, 0 frame hitam**,
  audio mean -20,4 dB. File:
  `out-gh-bedul-stikman3d/out/BedulStikman3D.mp4` (v1 tidak ditimpa).
  Frame QA dtk 0/10/25/35/45/55/59: hook "AKU MALU" + Bapak 3/4,
  teman ngejek, buku "BUAT KULIAH BEDUL" terbaca penuh dtk 35,
  caption putih sinkron VO, wajah di atas caption. Cacat v1: topi
  bowler teller menutupi muka + kepala s5 terlalu pipih.
- **Run v2 48851440384** (12 Des 2026 01.59 WIB): SUCCESS, MP4
  **60,000 dtk, 1080x1920, H.264+AAC, 16,0 MB, 0 frame hitam**. File:
  `out-gh-bedul-stikman3d/v2/out/BedulStikman3D.mp4`. Frame QA dtk 45
  dan 59: muka teller kini terlihat penuh (senyum, topi bowler kecil
  di atas), wajah Bedul + Bapak di penutup bulat dan terbaca.
- Test shot lokal hook (270f, 9,0 dtk, 2,8 MB, 0 black frame):
  frame 0,5/2,0/3,7/5,3/7,3/8,7 dtk dicek — gaya stickman-advanced
  terbaca (orang flat di set 3D penuh, caption putih).

## Cacat yang masih tersisa (jujur)

- Dinding interior (s2b/s3/s4c) tingginya 3,4 unit — di atasnya
  terlihat langit gradasi, jadi interior terbaca seperti set panggung
  tanpa plafon.
- Sepertiga atas frame luar ruangan kadang kosong (langit polos +
  2-3 awan) — kit melarang langit kosong; awan + matahari belum cukup
  padat di shot wide.
- Prop dekat lensa (crate) di pojok kanan bawah terbaca sebagai balok
  coklat besar — tidak menutupi wajah/caption, tapi kasar.
- Dissolve 8 frame diwujudkan sebagai dip hangat (bukan
  double-exposure sungguhan) — keterbatasan render satu pass.
- Teman ke-2 masih sebagian tertutup teman ke-1 di shot MCU s1.

## Render

```bash
# test shot hook s1 (270f) — lokal, swangle (angle gagal untuk 3D)
npx remotion render BedulStikman3DTest out-bedul-stikman3d/BedulStikman3DTest.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=swangle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=BedulStikman3D
```

## Biaya: $0

Tidak ada fal.ai / Veo / API berbayar. VO dipakai ulang, render
lokal + GitHub Actions (runner publik gratis). Art pack AI tidak
dipakai, Blender tidak dipakai.
