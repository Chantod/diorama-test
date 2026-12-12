# Kain Kafan yang Basah — Misteri Dalam Cerita, Bagian 1/3

**Cerita ORIGINAL (bukan jiplak @kelamaksara).** Gaya yang ditiru: motion comic 2D
digital-painted ala video "Tiga Kali Dikafani" — satu ilustrasi ditahan per shot,
slow push-in, perubahan kecil (mata kebuka, lilin berkedip, air menetes) yang kerasa.
Tokoh, nama, dialog, dan twist semuanya baru. JANGAN pakai Bude Lasmi, susuk,
Wak Karto, daun kelor, atau kalimat dari video itu.

- Channel: Misteri Dalam Cerita — @misteridalamcerita
- Format: 1080x1920, 30fps, target 60–70 detik (ideal 67 dtk)
- VO: narator suara G (`avocado_v2:vg_id_f32`, speed 92), satu suara konsisten.
  TTS: `/opt/hatch/bin/tts speak --voice avocado_v2:vg_id_f32 --language id --speed 92`
- Palet: hitam, coklat tua, arang; cahaya lilin amber/oranye; bulan biru-abu;
  kafan putih elemen paling terang. MERAH hanya untuk kata kunci horor.
- Subtitle: putih serif bold bayangan gelap, tengah bawah, satu fragmen sekali;
  kata si sosok / kata kunci warna merah/oranye; label nama kecil beige/gold.
- Audio: drone gelap buatan sendiri (aman copyright) + SFX asli CC0 dari Openverse
  (tetes air, langkah, ember, angin malam). JANGAN SFX prosedural formant.
  Satu cue satu momen, SFX -6 dB di bawah VO, master -15 LUFS.
  Jangan cantumkan kredit di mana pun.
- Template Misteri: kotak atas "MISTERI DALAM CERITA / @misteridalamcerita / judul",
  tanpa pill 'BEDAH HARI INI' (sudah dihapus dari Misteri).

## Tokoh

- **Pak Darman (58)** — tukang kayu paling rapi di kampung. Wajah dalam frame oval
  gelap (seperti potret di kafan): kulit pucat, mata berat, bibir tipis.
- **Narator** — anak Pak Darman ("bapakku"). Tidak pernah terlihat wajahnya,
  hanya siluet hitam.
- **Sosok di sumur** — siluet membungkuk mencuci kain putih di sumur tua.
  Tangannya sama persis seperti tangan Pak Darman: jari-jari, bekas luka kapak
  di ibu jari.

## Naskah lengkap (VO narator, kalimat pendek, fragment)

| ID | Teks VO | Fungsi |
|----|---------|--------|
| S1 | Sudah tiga kali bapakku dikafani. | Hook |
| S2 | Tiga pagi berturut-turut, kain putih basah kuyup tergeletak di atas kuburnya. Padahal malamnya tidak hujan. | Hook / misteri |
| S3 | Bapakku tukang kayu paling rapi di kampung. Tangannya tidak pernah kotor. | Backstory |
| S4 | Tapi kain itu selalu bau kayu basah... dan air sumur. | Backstory / petunjuk |
| S5 | Magrib itu, napasnya berhenti. Kami mengafaninya. Kami memakamkannya. | Kematian |
| S6 | Pagi pertama, kain itu ada di sana. Pagi kedua, sama. Pagi ketiga... aku begadang. | Eskalasi |
| S7 | Tengah malam, aku mengintip ke sumur tua di belakang rumah. Ada sosok membungkuk... mencuci kain putih. | Pengintaian |
| S8 | Tangannya... sama persis seperti tangan bapakku. Jari-jarinya. Bekas luka kapak di ibu jarinya. | Reveal |
| S9 | Sosok itu menoleh sedikit. Tersenyum. Lalu mengangkat kain itu tinggi-tinggi. | Ketegangan |
| S10 | Lalu ia berbisik. | Jembatan twist |
| S11 | Bukan untuk bapakmu. | Twist (MERAH) |
| S12 | Untuk yang berikutnya. | Twist (MERAH) |

End card (tanpa VO, ~4 dtk): **BERSAMBUNG — Bagian 2 — Yang Berikutnya**
+ "Misteri Dalam Cerita" + "@misteridalamcerita".

## Storyboard shot-per-shot (waktu = perkiraan, kunci ke timing VO asli)

| Segmen | Waktu | Visual (1 ilustrasi per shot, slow push-in) | Subtitle | SFX |
|--------|-------|----------------------------------------------|----------|-----|
| 1 Hook | 0–7 dtk | Title card: wajah Pak Darman dalam frame oval gelap, mata tertutup, lilin di kanan. Mata TERBUKA pelan di ~3 dtk. Label kecil "PAK DARMAN". | "Sudah tiga kali bapakku dikafani." / "Tiga pagi berturut-turut, kain putih basah kuyup tergeletak di atas kuburnya." | Drone gelap masuk; lilin berdesis pelan |
| 2 Backstory | 7–14 dtk | Bengkel kayu senja: siluet Pak Darman menyerut kayu, serbuk kayu melayang, tangan bersih. | "Bapakku tukang kayu paling rapi di kampung. Tangannya tidak pernah kotor." / "Tapi kain itu selalu bau kayu basah... dan air sumur." | Serutan kayu pelan; angin senja |
| 3 Kematian | 14–21 dtk | Jenazah berkafan putih di dipan bambu, ruang kayu gelap, lilin + jendela bulan purnama. Siluet berlutut mengikat kafan. | "Magrib itu, napasnya berhenti. Kami mengafaninya. Kami memakamkannya." | Langkah pelan; kain bergesek |
| 4 Pagi | 21–28 dtk | Kuburan tanah pagi buta: kain putih basah tergeletak di atas gundukan, air menetes dari ujung kain, embun. | "Pagi pertama, kain itu ada di sana. Pagi kedua, sama. Pagi ketiga... aku begadang." | Tetes air (satu-satu, jelas); burung pagi jauh |
| 5 Sumur | 28–38 dtk | Sumur tua malam: narator siluet mengintip dari balik pohon; sosok membungkuk mencuci kain putih di ember, tali + ember, bulan. Kain bergoyang pelan di air. | "Tengah malam, aku mengintip ke sumur tua di belakang rumah. Ada sosok membungkuk... mencuci kain putih." | Air dikucek pelan; angin malam; katak jauh |
| 6 Tangan | 38–46 dtk | CLOSE-UP: dua tangan mencuci kain di air gelap; jari-jari + bekas luka kapak di ibu jari terlihat jelas. Air menetes dari jari. | "Tangannya... sama persis seperti tangan bapakku. Jari-jarinya. Bekas luka kapak di ibu jarinya." | Tetes air makin jelas; hening |
| 7 Menoleh | 46–55 dtk | Sosok menoleh sedikit (setengah profil, wajah tetap gelap), senyum tipis, mengangkat kain basah tinggi-tinggi; air menetes dari kain. | "Sosok itu menoleh sedikit. Tersenyum. Lalu mengangkat kain itu tinggi-tinggi." | Air menetes deras sejenak, lalu hening |
| 8 Twist | 55–63 dtk | Wajah Pak Darman dalam frame oval lagi, mata terbuka, senyum tipis. Lingkaran samar di belakang. Kata MERAH muncul satu-satu. | "Lalu ia berbisik." / MERAH: "Bukan untuk bapakmu." / MERAH: "Untuk yang berikutnya." | Drone menegang (nada rendah naik); hening total di kata terakhir |
| 9 End card | 63–67 dtk | Hitam + lilin kecil + wajah kecil Pak Darman di atas. Teks: BERSAMBUNG / Bagian 2 / Yang Berikutnya / Misteri Dalam Cerita. | — | Drone reda; satu tetes air terakhir |

## Catatan logika cerita (jangan dilanggar)

- Kain putih itu BUKAN kafan yang dipakai mengubur bapak (itu sudah di dalam tanah).
  Kain itu muncul sendiri tiap pagi di atas kubur — kain putih basah yang sama,
  dicuci ulang tiap malam oleh sosok di sumur. Itu misterinya.
- Sosok di sumur tidak pernah terlihat wajahnya jelas di Bagian 1. Hanya tangan,
  setengah profil, dan senyum.
- "Untuk yang berikutnya" = kain itu dicuci untuk orang berikutnya yang akan
  dikafani. Siapa — itu Bagian 2. Jangan dijelaskan di Bagian 1.

## Catatan teknis

- Composition: `KainKafanBasah`, folder `src/misteri-dalam-cerita/kain-kafan-basah/`,
  Remotion + SVG/Canvas 2D murni — BUKAN Three.js / WebGL / 3D.
- Reuse pola gambar orang 2D dari `src/bedul-test2d/BedulTest2DV2.tsx`
  (Person SVG berproporsi normal) tapi restyle gelap/horor; jangan copy mentah
  gaya terang Bedul.
- Caption timing dari faster-whisper atas VO final, bukan perkiraan.
- Render GitHub: `gh workflow run "Render Remotion" --ref main -f composition=KainKafanBasah`
  (concurrency=4, --gl=swangle, --enable-unsafe-swiftshader — sudah di workflow).
  JANGAN ubah file workflow. Verifikasi: ffprobe durasi + 1080x1920, blackframe scan,
  frame QA tiap segmen.
- Ini Bagian 1 saja. JANGAN bangun Bagian 2.
