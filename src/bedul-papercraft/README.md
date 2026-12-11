# Bedul dan Bapak Pemulung — RESET ke PAPERCRAFT pop-up book (GRATIS, $0)

**RESET dari 3D boneka** (11 Des 2026, user setuju pakai skill baru
papercraft v0.7.0, xikhar, MIT — `~/workspace/custom-skills/papercraft/`).
Gaya baru: **pop-up book / diorama kertas** — kartu cardstock datar
bertepi potong tipis yang terlipat naik dari alas, bayangan lembut
BERWARNA dunia, lensa macro tilt-shift, gerakan engsel yang tenang.
Dibangun dengan three.js di Remotion, tanpa image generation, tanpa
fal.ai/Veo. Naskah / VO / cerita / caption **TIDAK berubah** dari
versi 3D boneka (`src/bedul-pemulung/`).

- Composition: `BedulPapercraft` — 1080x1920, 30fps, **1800 frame
  (60,0 dtk)**; test shot `BedulPapercraftTest` — 270 frame (hook s1)
- VO: `public/audio/bedul-pemulung/vo.mp3` (57,962 dtk, suara D
  avocado_v2:vg_id_m44, speed 92) — dipakai ulang, tidak dibuat baru
- Storyboard: `storyboard.json` (salinan dari versi 3D boneka)

## Paper spec (SKILL.md section 3)

```text
BRIEF      Kampung Indonesia, sore hari, hangat, haru. Bedul malu
           bapaknya pemulung -> twist buku tabungan -> ikut narik
           gerobak pulang bareng. Must-have: buku tabungan "BUAT
           KULIAH BEDUL" terbaca, gerobak pemulung, matahari sore.
           Must-not: gloss, langit/horizon, stickman, boneka halus.
SUBJECT    Dunia kertas kampung sore; yang dilihat pertama: Bedul
           dan Bapak kertas di jalan tanah, gerobak botol.
STOCK      cardstock / kraft, serat halus (satu tile, 2 skala),
           tebal kartu 1,5-3% tinggi hero.
PALETTE    #E8D9B0 ground krem pucat, #C9A06B jalan tanah, #F2E3C2
           rumah krem, #B0492F atap bata, #5E8F3E daun kertas,
           #2E7D6B teal Bedul, #8D8578 abu Bapak, aksen #FFD60A +
           #FF8A3D senja, tinta #4A2E14 (cut edge), bayangan #A0602C.
LIGHT      key hangat #FFDCB2 intensitas 2,4, azimuth ~55 deg dari
           sumbu kamera, elevasi ~50 deg; fill frontal 0,8 (1/3 key);
           hemisphere #FFF0DA/#B39A78 0,5; bayangan amber hangat.
LENS       FOV vertikal 30 deg, kamera ~30 deg ke bawah, tanah
           printed melewati semua tepi frame (tanpa langit/horizon);
           pita fokus di tengah; kartu rumput lembut di tepi bawah.
FORMAT     1080x1920 Reel 9:16, 30fps, 60,0 dtk.
GROUND     jalan tanah kampung printed (jalan membengkok 2x +
           rumput + bunga kertas + kerikil), ground lebih pucat/
           muted dari kartu.
LAYOUT     leading line jalan tanah; landmark rumah + pohon +
           gerobak; hero di tengah-bawah; kelompok 4-8 pieces.
MOTION     HANYA rotasi engsel: naik cepat overshoot 8-15% +
           quiver, settle ~1 dtk (28f); stagger 2-3 frame per
           bagian; jalan dari jarak (kaki menapak, roda
           menggelinding); TIDAK ada scale/stretch/fade-in benda.
LIFE       daun jatuh (s1/s5), asap cerobong (s2b), burung kertas
           (s5), debu sore (s4).
TYPES      card (rumput/bunga), full cross (pohon), box fold
           (rumah, lemari, loket), folded prism (atap), figure
           (PaperDoll ~14 kartu), printed ground, mover (gerobak).
SOUND      VO narasi saja (tanpa BGM, seperti v3D boneka).
BANNED     gloss/specular, bayangan abu-abu/hitam, halo putih
           merata, kartu edge-on, horizon/langit, scale-pop,
           fade-in benda, boneka halus, stickman.
QA         still frame detik 0/10/25/35/45/55/59 + test shot hook;
           cek: matte, cut edge, bayangan amber, tanah penuh frame,
           buku tabungan terbaca, caption sinkron VO.
```

## Yang berubah dari versi 3D boneka ke papercraft

- Karakter: dari boneka 3D halus (sphere/cylinder, shading lembut)
  menjadi **PaperDoll** — model kertas ~14 kartu: kepala/badan/
  lengan/kaki box lipat, muka dari lembar tipis berlapis, cut edge
  coklat gelap di setiap siluet, tone tiap lembar bervariasi +-5%.
- Dunia: dari langit gradient + tanah polos menjadi **tanah printed**
  penuh frame (jalan, rumput, bunga, kerikil, serat) — tanpa langit,
  tanpa horizon; rumah box-fold + atap prisma lipat; pohon 2 bidang
  bersilangan 90 deg dengan print daun kolase; matahari disc kertas
  + sinar.
- Cahaya: dari lampu standar menjadi key hangat samping + bayangan
  amber + contact darkening di kaki setiap benda (shadow map 2048).
- Gerakan: dari easing posisi menjadi **engsel pop-up** — setiap
  bagian naik dari terlipat (-72 deg) dengan overshoot saat scene
  dimulai, stagger 2-3 frame; jalan/gerobak tetap dari jarak.
- Hidup: daun jatuh, asap cerobong, burung kertas.
- Penyimpangan jujur dari hukum skill: pitch kamera ~30 deg (bukan
  40-55 deg) — pitch penuh akan membuat dinding/pintu/loket dan
  buku tabungan tidak terbaca; FOV 30 deg dan tanah penuh frame
  tetap dipatuhi. Tilt-shift DOF penuh (post blur berbasis depth)
  tidak diimplementasikan — diganti vignette hangat + kartu rumput
  lembut di tepi bawah.

## Naskah (5 scene, sama seperti v3D boneka)

| Scene | Frame | Narasi |
|---|---|---|
| s1 hook | 0–269 | Aku malu bapakku pemulung. Tiap pulang, bapak bau dan kotor. Aku pura-pura nggak kenal, kalau ada teman yang lihat. |
| s2 konflik | 270–733 | Teman-teman ngejek, bapak lo pemulung ya? Aku cuma diam. Di rumah, aku makan sendiri, nggak mau duduk bareng bapak. Bapak makan di teras, sendirian, sambil senyum ke aku. Senyum yang bikin aku makin nggak enak. |
| s3 twist | 734–1177 | Suatu sore, aku buka laci bapak. Ada buku tabungan. Aku buka pelan-pelan. Isinya, buat kuliah aku. Tanganku gemetar. Di halaman pertama, ada tulisan tangan bapak: buat kuliah Bedul. |
| s4 kilas balik | 1178–1424 | Ternyata tiap botol yang bapak pungut, tiap gerobak yang bapak dorong di bawah matahari, itu semua buat aku kuliah. |
| s5 penutup | 1425–1799 | Besoknya, aku ikut bapak narik gerobak. Pulang bareng, di bawah matahari sore. Hari itu, untuk pertama kalinya, aku nggak malu jalan di samping bapak. |

## Render

```bash
# test shot hook s1 (270f) — lokal, swangle (angle gagal untuk 3D)
npx remotion render BedulPapercraftTest out-bedul-papercraft/BedulPapercraftTest.mp4 \
  --codec=h264 --crf=20 --concurrency=1 \
  --gl=swangle --enable-unsafe-swiftshader

# GitHub Actions (hasil final yang diverifikasi)
gh workflow run "Render Remotion" --ref main -f composition=BedulPapercraft
```

## Verifikasi

- **GitHub Actions run 48824202115** (commit 37d490e) — SUCCESS,
  https://github.com/Chantod/diorama-test/actions/runs/48824202115
  (render ~19 menit, lebih lama dari biasa karena shadow map 2048 +
  1800 frame).
- **File final:** `out-gh-bedul-papercraft/rendered-BedulPapercraft/out/BedulPapercraft.mp4`
  — **60,000 dtk, 1080x1920, 30fps, h264 + aac, 16,95 MB**.
- **Blackframe scan: 0 frame hitam.**
- Frame QA dari MP4 GitHub (detik 0/10/25/35/45/55/59): semua terbaca
  kertas (matte, cut edge, bayangan amber, tanah printed penuh frame,
  tanpa langit); buku tabungan "BUKU TABUNGAN / BUAT KULIAH BEDUL /
  — BAPAK —" terbaca penuh di detik ~35; caption sinkron VO di semua
  frame yang dicek; test shot lokal hook (270f, 2,7 MB, 0 black frame)
  menunjukkan buku pop-up terbuka di detik 0,5 lalu settle di 1,5 dtk.
- **Cacat yang masih tersisa:** (1) ~1 detik pertama gerobak masih
  setengah terpotong tepi kiri saat Bapak masuk frame; (2) di s2b kaki
  meja makan hanya 1 kaki yang jelas terlihat (kaki belakang tertutup
  meja) — meja terkesan 1 kaki; (3) pitch kamera ~30 deg, bukan 40-55
  deg seperti hukum skill (sengaja, demi keterbacaan pintu/loket/buku
  tabungan); (4) tilt-shift DOF penuh tidak diimplementasikan — diganti
  vignette hangat + rumput kertas tepi bawah; (5) ekspresi "happy"
  Bedul di penutup terbaca agak datar dari sudut kamera atas.
- **Status: SELESAI + TERVERIFIKASI, menunggu verdict user, belum upload.**
