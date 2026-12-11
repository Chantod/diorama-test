# Bedul dan Bapak Pemulung — V3 "BedulCartoon3D"

Rebuild "Bedul dan Bapak Pemulung" (naskah + VO sama dengan v1/v2) dengan skill
**cartoon-3d-short versi VUXXE** (`~/workspace/custom-skills/cartoon-3d-short-vuxxe/`).
Menjawab 4 keluhan user atas v2 Stikman-3D:

1. **Rumah kurang kayak rumah** → rumah, pohon, tong, bangku, tiang lampu, semak,
   batu, dan gedung bank kini model 3D asli (GLB, aset CC0) yang dimuat lewat
   GLTFLoader + delayRender dan dikonversi ke two-tone MeshLambertMaterial.
   Rumah utama: rumah sederhana lusuh (dinding, atap merah, pintu, jendela,
   cerobong, jalan setapak, rumput); tetangga: rumah kayu + rumah sederhana.
   Interior (kamar Bedul, rumah makan, loket bank) memakai **RoomShell**: lantai
   kayu, dinding belakang + samping, **plafon** + lis plafon/lantai, jendela,
   lampu gantung, meja, rak, kasur, laci — bukan lagi set panggung tanpa plafon
   (cacat v2). Kalau GLB gagal dimuat, fallback kode (HouseCode/dll) tampil.
2. **Frame patah-patah** → kamera gliding **smootherstep** (bukan snapEase v2),
   creep push-in terus-menerus di setiap hold (maks 5%), dip hangat di batas
   shot dihapus (bikin berkedip) — sisa dip 12 frame maks 0,30 hanya di batas
   scene. Gerakan karakter: spring rig + planted feet + walk bob + lean +
   idle motion selalu (tidak ada yang frozen).
3. **Ekspresi muka tidak ada** → face library 10 ekspresi (mata dulu baru aksi):
   neutral, ashamed, sad, shock, happy, smile, laugh, angry, worried,
   determined. Mata beda per ekspresi (bulat lebar / setengah / tertutup arc /
   menyipit), alis bersudut, mulut (senyum arc, tawa terbuka + lidah, kaget O,
   sedih frown, datar), + pipi merah / tetes keringat biru / air mata.
   Kedip tiap ~110 frame. Brim topi di belakang kepala (pelajaran v2: jangan
   menutupi muka). Teman ke-2 digeser supaya tidak tertutup teman ke-1.
4. **SFX sesuai emosi** → SFX prosedural + musik original dari generator skill
   VUXXE (`templates/audio/sfx_gen.py` + `instruments.py`), lihat cue sheet di
   bawah. Mix: music +3 dB, SFX −6 dB, voice tidak diubah, speech ducking,
   master −15 LUFS / −1,2 dBTP. VO suara D dipakai ulang
   (`public/audio/bedul-pemulung/vo.mp3`, 57,962 dtk) — kewajiban Mark /
   Chatterbox English di skill VUXXE diabaikan (video Bahasa Indonesia).

## Naskah (TETAP, sama di semua versi)

- s1 (0–9,0 dtk): "Aku malu bapakku pemulung. Tiap pulang, bapak bau dan kotor.
  Aku pura-pura nggak kenal, kalau ada teman yang lihat."
- s2 (9,0–24,4 dtk): teman ngejek, Bedul diam, makan sendiri, tidak mau duduk
  bareng bapak; Bapak makan di teras sendirian sambil senyum.
- s3 (24,5–39,2 dtk): suatu sore buka laci bapak, ada buku tabungan,
  "buat kuliah aku", tangan gemetar, tulisan tangan bapak
  "buat kuliah Bedul".
- s4 (39,3–47,5 dtk): tiap botol yang bapak pungut, tiap gerobak yang bapak
  dorong di bawah matahari, itu semua buat aku kuliah.
- s5 (47,5–60,0 dtk): besoknya ikut bapak narik gerobak, pulang bareng di bawah
  matahari sore, untuk pertama kalinya tidak malu jalan di samping bapak.

## Shot, ekspresi, dan cue SFX

| Shot | Detik | Frame | Visual | Ekspresi | SFX / musik |
|---|---|---|---|---|---|
| 1 | 0–3 | 0–89 | Hook: jalan kampung, Bapak narik gerobak, Bedul di depan rumah | Bedul **ashamed** (mata menghindar, pipi merah), Bapak neutral | Burung pagi, langkah kaki Bapak, gerobak berderit; musik hangat C mayor (musicbox + pad) |
| 2 | 3–9 | 90–269 | Teman muncul, menunjuk, tertawa | Teman **laugh** (mulut terbuka + lidah, mata tertutup arc); Bedul ashamed | Tawa ejekan (hurrah) ~5 dtk |
| 3 | 9–15 | 270–449 | Teman ngejek "bapak lo pemulung ya?", Bedul diam lalu pergi | Teman laugh; Bedul **sad** | Tawa + ocehan (babble) ~10 dtk; langkah Bedul pergi; musik minor Am pelan |
| 4 | 15–18 | 450–539 | Bedul makan sendiri di meja, sepi | Bedul sad | **Desah sedih (sigh)** ~16,5 dtk |
| 5 | 18–24 | 540–734 | Bapak makan di teras sendirian sambil senyum | Bapak **smile** | Musik minor pelan |
| 6 | 24–31 | 735–944 | Kamar Bedul, buka laci bapak | Bedul neutral → **worried** (f>865) | Whoosh kecil 24,5; **laci berderit** (creak) ~26 dtk; musik tegang menipis |
| 7 | 31–36 | 945–1079 | Buku tabungan terbuka, tulisan "BUKU TABUNGAN / BUAT KULIAH BEDUL / — BAPAK —" terbaca penuh | Bedul **shock** (mata bulat lebar, mulut O, keringat biru) | **Kertas** (paper flutter) ~30,5; **gasp + sting timpani + nada tinggi** ~32,3; musik nyaris hening 31,5–33,5 |
| 8 | 36–39 | 1080–1177 | Tangan Bedul gemetar pegang buku, mata berkaca-kaca | Bedul sad (air mata) | Musik harapan mulai 33,5 |
| 9 | 39–44 | 1178–1319 | Kilas balik: Bapak memungut botol di jalan | Bapak **determined** | Whoosh 39,3; gerobak berderit + botol berdenting (rattle) 40–47 |
| 10 | 44–47 | 1320–1424 | Loket bank, teller, Bapak menyetor | Teller **smile**, Bapak smile | **Koin** (clink x3 + toll_coin) ~46 dtk |
| 11 | 47–55 | 1425–1649 | Bedul ikut narik gerobak, jalan bareng, matahari sore | Bedul **happy** (senyum + pipi), Bapak smile | Angin sore, langkah berdua, gerobak; musik swell hangat |
| 12 | 55–60 | 1650–1799 | Penutup: pulang bareng, siluet matahari sore | Bedul happy, Bapak smile | Musik swell + fade 1,5 dtk terakhir |

## Teknis

- Composition: `BedulCartoon3D` (1800 frame, 1080x1920, 30fps) +
  `BedulCartoon3DTest` (270 frame, hook 0–9 dtk). Kode:
  `src/bedul-cartoon3d/BedulCartoon3D.tsx` (1914 baris).
- Audio: `public/audio/bedul-cartoon3d/mix.mp3` (60,000 dtk, −15,7 LUFS,
  TP −1,45 dBTP, 192k) — dibangun `src/bedul-cartoon3d/audio_build.py`
  (import generator dari skill VUXXE). Stem verifikasi di
  `src/bedul-cartoon3d/audio_stems/` (voice/music/sfx/mix_raw wav).
- Karakter (gaya cartoon-3d-short): bean head h/w ~0,94, plum ink `#241726`,
  mata 0,26 W apart, dewasa 3,5 head-heights, stick limbs, ink-dot hands.
  Bedul kaos teal + topi dibalik; Bapak kumis + topi coklat + kemeja abu
  lusuh; teman baju merah + topi datar vs baju kuning + topi jerami; teller
  navy + bowler (brim di belakang kepala).
- Kamera: fov 60, jarak 4,8–12,5 m, 31 keyframe, glide smootherstep +
  creep push-in, tanpa hold statis ≥4 frame.
- Caption: 1–3 kata, PUTIH semua (Arial Black, outline hitam tebal 7px),
  tanpa highlight kuning, ~70% bawah frame.
- Finish grade: saturasi +10%, vignette 12%, ink outline, DOF ringan.
- Render: GitHub Actions (Chantod/diorama-test, workflow "Render Remotion"),
  `--concurrency=4 --gl=swangle --enable-unsafe-swiftshader` (setting
  terbukti; runner CPU tanpa GPU). Lokal: `--concurrency=1`.
- Audio final di-mux: Remotion menulis track audio bisu — mux dengan
  `-map 0:v:0 -map 1:a:0` (lihat workflow / catatan render).
