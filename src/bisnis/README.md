# GorenganBisnis60 — "Gorengan Rp1.500, untungnya Rp600?"

Komposisi Remotion 60 detik (1800 frame @ 30fps, 1080x1920), Anatomi Usaha ·
Bedah Bisnis, gaya @ux.kia TERANG (template `MiePedasThemeLight`).
File: `src/bisnis/GorenganBisnis60.tsx` — terdaftar di `src/Root.tsx` sebagai
`GorenganBisnis60` (1800f) dan `GorenganBisnisTest` (300f, S0 + awal S1).

## Naskah VO (verbatim, suara D avocado_v2:vg_id_m44 speed 92)

| Part | Mulai | Naskah |
|------|-------|--------|
| p0 | 0,0 dtk | Gorengan seribu lima ratus, untungnya enam ratus perak. Kok bisa laku terus? |
| p1 | 5,5 dtk | Gerobak bekas delapan ratus ribu, kompor dan gas dua ratus lima puluh ribu, wajan seratus lima puluh ribu, bahan awal tiga ratus ribu. Total, satu juta lima ratus ribu. |
| p2 | 18,6 dtk | Satu biji dijual seribu lima ratus, modalnya sembilan ratus. Untung enam ratus per biji. Kalau laku dua ratus biji sehari, omzet tiga ratus ribu, untung seratus dua puluh ribu sehari. Sebulan, untungnya tiga juta seratus dua puluh ribu. Modal awal balik dalam tiga belas hari. |
| p3 | 39,4 dtk | Tiga kunci biar laku. Lokasi ramai, depan sekolah atau pasar. Minyak dijaga, jangan sampai hitam. Goreng sedikit-sedikit, biar selalu hangat. |
| p4 | 50,3 dtk | Jadi, gorengan bukan cuma soal murah. Ini soal hitung-hitungan yang jalan. Ingat, ini simulasi, ya. |

VO: `public/audio/gorengan-bisnis/vo.mp3` (58,27 dtk). Parts di
`public/audio/gorengan-bisnis/parts/` (p0–p4).

## Angka simulasi (terkunci)

| Item | Nilai |
|------|-------|
| Nama usaha (fiktif) | Gorengan Ceria |
| Modal awal | Rp1.500.000 = gerobak bekas Rp800.000 + kompor+gas Rp250.000 + wajan+peralatan Rp150.000 + bahan awal Rp300.000 |
| Per biji | jual Rp1.500 − modal Rp900 = untung Rp600 |
| Per hari (200 biji) | omzet Rp300.000, untung Rp120.000 |
| Per bulan (26 hari) | untung Rp3.120.000 |
| Balik modal | 13 hari (1.500.000 ÷ 120.000 = 12,5 → 13) |
| 3 kunci | 1 Lokasi ramai · 2 Minyak dijaga · 3 Selalu hangat |

## Beat table

| Scene | Frame | Detik | Headline (keyword serif biru) | Mockup | Level |
|-------|-------|-------|-------------------------------|--------|-------|
| S0 hook | 0–165 | 0–5,5 | Gorengan Rp1.500, untungnya **Rp600**? | Gerobak + Rp1.500 − Rp900 = Rp600 | MULAI |
| S1 modal | 165–558 | 5,5–18,6 | Modal awal: **Rp1,5 juta** | 4 item modal muncul satu per satu + total Rp1.500.000 | PEMULA |
| S2 hitung | 558–1170 | 18,6–39 | Untung **Rp600** per biji | Ketik "1500", bar 1500−900=600, counter omzet Rp300.000 & untung Rp120.000/hari, sebulan Rp3.120.000, balik modal 13 hari | MENENGAH |
| S3 kunci | 1170–1509 | 39–50,3 | **Tiga kunci** biar laku | 3 kartu kunci muncul satu per satu | PRO |
| S4 penutup | 1509–1800 | 50,3–60 | Bukan cuma soal murah, ini **hitung-hitungan**. | Maskot kepala chibi + logo Anatomi Usaha besar + "SIMULASI — angka bisa beda di tempat lo." | PRO |

Checklist "LEVEL UP · GORENGAN" (7 baris): 01 Gerobak bekas — Rp800.000 (f200) ·
02 Kompor + gas — Rp250.000 (f280) · 03 Wajan + bahan — Rp450.000 (f380) ·
04 Untung Rp600 / biji (f650) · 05 Untung Rp120.000 / hari (f850) ·
06 Balik modal 13 hari (f1050) · 07 3 kunci laku (f1300).

Layout tetap: bar atas hitam (logo + ANATOMI USAHA + pill BEDAH BISNIS),
headline top ~140, panel mockup putih (48/360, h 640), DataStrip (1040),
checklist (1196), SourceLine (1708), BottomBar (1746). Chip SIMULASI navy di
panel S1–S4. Kursor panah hitam meluncur antar waypoint + klik 8 frame.
Tanpa subtitle karaoke, tanpa emoji.

## Skor test (dicek frame demi frame, 10 Des 2026)

- `npx tsc --noEmit`: bersih (0 error).
- Test shot `GorenganBisnisTest` (300f, 10,0 dtk, 1,4 MB): frame dicek
  f30 (detik 1), f150 (detik 5), f210 (detik 7), f270 (detik 9).
- Still `GorenganBisnis60`: f700 (S2), f1300 (S3), f1650 (S4).
- Full 60 dtk lokal: `out-gorengan-bisnis-60.mp4`, 60,06 dtk, 7,5 MB
  (render 3 chunk 600f + concat; render satu jalanan kena SIGTERM di
  ~5 menit, jadi dipecah chunk). Frame dicek f1150 (akhir S2) & f1750
  (akhir S4). Blackframe scan: 0 frame hitam.
- Skor: bentuk 9/10 · keterbacaan 9/10 · angka 10/10 (semua angka
  terverifikasi di frame: modal Rp1.500.000, 1500−900=600,
  omzet Rp300.000, untung Rp120.000/hari, Rp3.120.000/bulan, 13 hari).
- Cacat yang diperbaiki saat test: (1) panel S0 kosong di tengah —
  gerobak diperbesar 0,92→1,12; (2) baris mockup/checklist yang belum
  reveal menyisakan void putih — kini collapse, konten tumbuh ke bawah,
  S1/S3 di-center vertikal di panel; (3) "Rp0"/"0 hari" sempat tampil
  sebelum reveal di S2 — kini disembunyikan sampai f1000/f1050.
- Cacat tersisa (minor): kursor kadang menutupi sepatah kata checklist
  saat melintas (perilaku sama seperti template); DataStrip S3
  menampilkan ketiga chip kunci sekaligus di f1250, sedangkan kartu
  kunci 2–3 baru muncul f1330/f1420; di detik 0–5 area checklist masih
  kosong karena checklist baru muncul f170 (sesuai template).
