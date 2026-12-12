# BedulTest2D — TEST SHOT 10 detik, GANTI GAYA TOTAL ke 2D Flat Illustration

**Kenapa ini beda (akar, bukan lapisan):** 4 versi sebelumnya (3D boneka,
papercraft, Stikman-3D, Cartoon 3D v3) mesinnya sama — Remotion + Three.js,
karakter yang sama, naskah/VO sama — skill hanya nempel lapisan di atasnya.
User menolak semuanya ("masih aneh dan sama aja") dan memilih: ganti gaya
total, test shot 10 detik dulu.

Versi ini **TIDAK PAKAI** Three.js / WebGL / GLB / Polyfork / model 3D /
boneka / papercraft / stickman / voxel sama sekali. Semua yang terlihat
adalah **SVG 2D murni yang digambar dengan tangan di kode**:
- Orang berproporsi manusia normal: kepala, rambut, mata + alis + hidung +
  mulut + pipi, badan, lengan dengan tangan, kaki dengan sepatu. Bukan
  stickman, bukan bean-head.
- Rumah 2D lengkap: dinding, atap genteng berbaris, cerobong, pintu
  melengkung, jendela + gorden, teras, pot tanaman, pagar — digambar
  sebagai layer SVG, bukan kotak 3D.
- Gerobak 2D: bak kayu berslat, roda berputar, botol, karung, gagang yang
  menyentuh tangan Bapak.
- Gaya: ilustrasi flat hangat ala Kisah Teduh / Jadi Begini — warna flat,
  outline lembut, cel-shading 2 tone, langit sore gradasi flat.
- Gerakan 2D: squash & stretch, easeInOut, walk cycle (kaki bergantian,
  badan naik-turun), kedip tiap ~110 frame, ekspresi berubah (Bedul malu:
  mata menghindar + pipi merah + menunduk; teman tertawa: mulut terbuka).
- Kamera 2D: slow push-in 1.00→1.07 + parallax tracking (latar bergeser
  pelan), tanpa lompatan.

## Isi test shot (hook 0-10 dtk)
- 0-2,1 dtk: "Aku malu bapakku pemulung." — Bapak dorong gerobak, Bedul
  di belakang menunduk malu.
- 2,5-5,1 dtk: "Tiap pulang, bapak bau dan kotor." — Bedul menoleh menjauh.
- 5,4-8,3 dtk: "Aku pura-pura nggak kenal, kalau ada teman yang lihat."
  — 2 teman muncul (pop-in saat kata "teman", 7,38 dtk), menunjuk +
  tertawa, "HA HA" 7,4-8,7 dtk.
- 8,3-10 dtk: Bedul mempercepat langkah menjauh dari Bapak.

## Audio
- VO: potongan 0-8,488 dtk dari `public/audio/bedul-pemulung/parts/p0.wav`
  (suara D) — di-mix ke `public/audio/bedul-test2d/mix.mp3` (10,0 dtk).
- SFX prosedural dari skill cartoon-3d-short-vuxxe (`sfx_gen.py`):
  gerobak berderit, langkah kaki, burung, angin, ejekan anak (formant
  hurrah/babble — BUKAN tawa asli, dicatat jujur). Musik petik sederhana
  C mayor → A minor (malu) → C lagi. Mix: VO utuh, SFX -6 dB, musik +3 dB,
  loudnorm -16 LUFS. Script: `audio_build.py`.
- Caption: 1-3 kata, putih + kata aktif kuning, outline hitam — timing
  kata dari faster-whisper tiny (id) atas p0.wav.

## Komposisi
- `BedulTest2D` — 300 frame, 1080x1920, 30fps. HANYA test shot 10 detik,
  jangan lanjutkan ke full 60 detik tanpa verdict user.

## V2 — SFX asli CC0 + gerakan halus (12 Des 2026)
- **SFX:** semua SFX prosedural v1 (formant hurrah/babble, musik petik) DIBUANG.
  V2 pakai rekaman asli CC0 dari Openverse + piano loop CC0, satu cue satu
  momen: gerobak kayu + langkah tanah 0,6-9,6 dtk (pelan), desah sekali di
  5,0 dtk, tawa anak asli HANYA 7,4-8,9 dtk, burung + angin bed sangat pelan,
  piano loop di-duck di bawah VO. Mix baru `public/audio/bedul-test2d/mix_v2.mp3`
  (-16,1 LUFS, TP -1,61). Script: `audio_build_v2.py`.
- **Gerakan:** walk cycle lutut menekuk + langkah kecil (tanpa kaki X),
  anticipation sebelum Bedul mempercepat langkah (7,9-8,3 dtk), secondary
  motion (topi lag, gerobak bob), ekspresi di-blend 15 frame, semua easing
  smootherstep, napas + kedip selalu. Cacat v1 diperbaiki: lengan teman
  kuning tidak menyilang, kumis Bapak lebih datar, rambut spiky lebih pendek.
- Komposisi: `BedulTest2DV2` (300 frame). V1 tidak ditimpa.
