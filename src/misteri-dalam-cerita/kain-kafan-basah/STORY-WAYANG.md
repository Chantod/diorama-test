# Kain Kafan yang Basah — VERSI WAYANG (v3) — Misteri Dalam Cerita, Bagian 1/3

**Cerita ORIGINAL, alur ditulis ulang dari nol (v1/v2 TIDAK dipakai).**
Perbaikan logika vs v1: yang basah itu **KAIN KAFAN CADANGAN yang tertinggal
di rumah (lemari)**, BUKAN kain yang sudah dipakai mengubur bapak. Yang dikubur
sudah selesai — tidak ada lagi kafan dicek basah di atas kubur.

- Channel: Misteri Dalam Cerita — @misteridalamcerita
- Format: 1080x1920, 30fps, target ~67 detik (VO + end card 4 dtk)
- VO: narator suara G (`avocado_v2:vg_id_f32`, speed 92), satu suara konsisten.
  TTS per kalimat: `/opt/hatch/bin/tts speak --voice avocado_v2:vg_id_f32
  --language id --speed 92 --text "..." --output parts_w/Sn.mp3`
  lalu concat dengan `silence03.wav` (0,3 dtk) antar kalimat — pola yang sama
  seperti v1 (`public/audio/kain-kafan-basah/concat.txt`).
- GAYA: **wayang kulit** — siluet hitam pekat di atas layar kelir yang menyala
  (amber/kuning hangat di tengah, gelap di tepi), ornamen ukir wayang di tepi
  layar, gunungan (kayon) di awal dan akhir. Kain kafan putih = SATU-SATUNYA
  elemen putih terang (kontras dengan siluet hitam). Cahaya seperti lampu
  blencong di belakang kelir — flicker pelan, bayangan tokoh di layar.
- GERAKAN WAYANG (subtle, TIDAK aneh): tokoh digerakkan pelan seperti dalang
  menggerakkan wayang — ayun pelan, menunduk, menoleh pelan, tangan mencuci
  bergerak naik-turun pelan. DILARANG: kepala miring aneh, tangan meraih ke
  kamera, mata merah menyala, puppet layer yang terpotong. Kamera: slow
  push-in maks 1.05 + slow pan, cross-dissolve 12 frame antar scene.
- Palet: hitam pekat, amber kelir, kain putih; MERAH hanya untuk kata kunci
  horor (bisikan sosok).
- Subtitle: putih serif bold bayangan gelap, tengah bawah, satu fragmen sekali;
  kata si sosok warna merah; kata aktif amber.
- Audio: drone gelap buatan sendiri (aman copyright) + SFX asli CC0 dari
  Openverse (tetes air, langkah, angin malam, cuci kain) + gamelan pelan JAUH
  di latar kalau ada yang CC0 dan cocok (sangat pelan, jangan menutupi VO;
  kalau tidak ada yang cocok, tanpa gamelan). JANGAN SFX prosedural.
  Satu cue satu momen, SFX -6 dB di bawah VO, master -15 LUFS.
  Jangan cantumkan kredit di mana pun.
- Template Misteri: kotak atas "MISTERI DALAM CERITA / @misteridalamcerita /
  judul", tampil di semua adegan kecuali end card; tanpa pill 'BEDAH HARI INI'.
- Composition: `KainKafanBasahWayang`, folder
  `src/misteri-dalam-cerita/kain-kafan-basah/` (file BARU — jangan timpa v1/v2,
  jangan timpa trial Pocong). Keyframe: `public/misteri/wayang/*.webp`.

## Tokoh (wayang kulit)

- **Pak Darman (58)** — tukang kayu paling rapi di kampung. Siluet wayang:
  profil wayang (hidung panjang), blangkon/sanggul, mata putih, tangan panjang
  beruas. Di bengkel memegang serutan kayu.
- **Narator** — anak Pak Darman ("bapakku"). Siluet hitam, tidak pernah
  terlihat wajahnya jelas.
- **Sosok di sumur** — siluet membungkuk mencuci kain putih di sumur tua.
  Tangannya sama persis seperti tangan Pak Darman: jari-jari, bekas luka kapak
  di ibu jari.

## Naskah lengkap (VO narator, kalimat pendek)

| ID | Teks VO | Fungsi |
|----|---------|--------|
| S1 | Bapakku meninggal magrib. Tapi kain kafannya... masih di rumah. | Hook |
| S2 | Bapakku tukang kayu. Orangnya rapi sekali. Semua kainnya selalu kering, dilipat rapi. | Backstory |
| S3 | Kain kafan cadangan itu dia yang beli sendiri. Disimpan di lemari. | Backstory / logika |
| S4 | Magrib itu napasnya berhenti. Kami mengafaninya dengan kain pertama, lalu memakamkannya. | Kematian |
| S5 | Kain cadangan tinggal di lemari. Kering. | Kematian / logika |
| S6 | Pagi pertama, kain itu basah kuyup, bau air sumur. | Misteri |
| S7 | Dijemur sampai kering. Pagi kedua, basah lagi. Pagi ketiga, basah lagi. | Misteri / eskalasi |
| S8 | Padahal tidak hujan. Lemari pun kering. | Misteri / mustahil |
| S9 | Malam itu aku begadang. Mengintip sumur tua. | Pengintaian |
| S10 | Ada sosok membungkuk... mencuci kain putih. | Pengintaian |
| S11 | Tangannya sama persis seperti tangan bapakku. Bekas luka kapak di ibu jari. | Reveal |
| S12 | Sosok itu menoleh. Tersenyum. | Ketegangan |
| S13 | Lalu ia berbisik. | Jembatan twist |
| S14 | Kain ini bukan untukku. Aku sudah dikafani. Ini... untuk yang berikutnya. | Twist (MERAH) |

End card (tanpa VO, ~4 dtk): **BERSAMBUNG — Bagian 2 — Yang Berikutnya**
+ gunungan kecil + "Misteri Dalam Cerita" + "@misteridalamcerita".

## Storyboard shot-per-shot (waktu = perkiraan, kunci ke timing VO asli)

| Segmen | Waktu | Visual wayang (1 keyframe per scene, slow push-in) | Subtitle | SFX |
|--------|-------|------------------------------------------------------|----------|-----|
| 1 Hook | 0–7 dtk | Kelir menyala + gunungan (kayon) di tengah, lalu siluet wayang Pak Darman profil di samping gunungan. Kain putih terlipat rapi di bawah. | S1 | Drone masuk; blencong mendesis pelan |
| 2 Backstory | 7–14 dtk | Bengkel kayu senja di kelir: siluet Pak Darman menyerut kayu, serbuk kayu melayang, tumpukan kain terlipat rapi. | S2 + S3 | Serutan kayu pelan; angin senja |
| 3 Kematian | 14–28 dtk | Jenazah berkafan putih (satu-satunya putih terang) di dipan, siluet berlutut mengikat kafan, lilin wayang di sisi. Lalu lemari tertutup, kain cadangan terlipat di dalamnya — kering. | S4 + S5 | Langkah pelan; kain bergesek |
| 4 Misteri | 28–44 dtk | Lemari terbuka pagi: kain putih basah kuyup menggantung, air menetes dari ujung kain, embun pagi. Kain dijemur (kering), lalu basah lagi. | S6 + S7 + S8 | Tetes air (satu-satu, jelas); burung pagi jauh |
| 5 Sumur | 44–58 dtk | Sumur tua malam: narator siluet mengintip dari balik pohon; sosok membungkuk mencuci kain putih di ember, bulan di atas sumur. | S9 + S10 + S11 | Air dikucek pelan; angin malam; katak jauh |
| 6 Menoleh | — | (masih scene sumur, push-in ke sosok) Sosok menoleh pelan, senyum tipis, mengangkat kain basah tinggi-tinggi; air menetes dari kain. | S12 | Air menetes deras sejenak, lalu hening |
| 7 Twist | 58–63 dtk | Close-up siluet wayang sosok, mata putih, senyum tipis, kain putih di tangan. Kata MERAH muncul satu-satu. | S13 + S14 (MERAH) | Drone menegang (nada rendah naik); hening total di kata terakhir |
| 8 End card | 63–67 dtk | Kelir gelap + gunungan kecil + lilin. Teks: BERSAMBUNG / Bagian 2 / Yang Berikutnya / Misteri Dalam Cerita. | — | Drone reda; satu tetes air terakhir |

## Catatan logika cerita (jangan dilanggar)

- Kain cadangan itu BUKAN kafan yang dipakai mengubur bapak (itu sudah di
  dalam tanah, selesai). Kain cadangan dibeli bapak sendiri, disimpan di
  lemari, kering — lalu basah sendiri tiap pagi. Itu misterinya.
- Sosok di sumur mencuci kain cadangan itu tiap malam. "Untuk yang
  berikutnya" = kain itu dicuci untuk orang berikutnya yang akan dikafani.
  Siapa — itu Bagian 2. Jangan dijelaskan di Bagian 1.
- Sosok di sumur tidak pernah terlihat wajahnya jelas di Bagian 1. Hanya
  tangan, setengah profil, dan senyum.

## Catatan teknis

- Render GitHub: `gh workflow run "Render Remotion" --ref main
  -f composition=KainKafanBasahWayang` (concurrency=4, --gl=swangle,
  --enable-unsafe-swiftshader — sudah di workflow). JANGAN ubah file workflow.
  Verifikasi: ffprobe durasi + 1080x1920, blackframe scan, frame QA tiap
  segmen.
- Caption timing dari faster-whisper atas VO final (venv
  `~/workspace/.venv-whisper/bin/python`, model tiny cached), bukan perkiraan.
- Ini Bagian 1 saja. JANGAN bangun Bagian 2.
