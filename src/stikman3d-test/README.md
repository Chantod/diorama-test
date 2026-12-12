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
| 3 | 120-179 | 4,0-6,0 | Medium berdua | Bedul berhenti (x 0,35), Bapak dorong gerobak 2,6 ke 1,95 | KETEMU BAPAK |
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

(Tulis setelah run GitHub selesai: nomor run, durasi ffprobe, black
frame, penilaian tiap frame QA + cacat jujur.)

## Biaya: $0

Render GitHub Actions runner publik gratis. Tanpa VO, tanpa API berbayar.
