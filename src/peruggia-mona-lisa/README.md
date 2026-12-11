# Peruggia dan Mona Lisa yang Hilang — stickman-advanced (63,1 dtk)

Rekonstruksi video Threads @elbiilll (post
https://www.threads.com/@elbiilll/post/DgxZl5tDcKw, caption "jujur gokil
jugaaa hasil muse", 63,1 dtk, 1080x1920, 30fps). Dibangun pakai skill
`stickman-advanced` (naskah → kode animasi Remotion + Three.js → render
GitHub Actions). Bukan AI video generator, bukan fal.ai/Veo.

- Composition: `PeruggiaMonaLisa` — 1080x1920, 30fps, **1893 frame
  (63,1 dtk)**. Test shot: `PeruggiaMonaLisaTest` — 150 frame (hook s0+s1).
- VO: `public/audio/peruggia/vo.mp3` (63,099 dtk, suara D
  avocado_v2:vg_id_m44, loudnorm -16), digenerate per part pakai
  `/opt/hatch/bin/tts`, part di-convert ke 44100 Hz stereo dulu sebelum
  concat, jeda 0,5 dtk antar part, jeda 9,312 dtk untuk montase tanpa VO.
- Storyboard: `storyboard.json` (format skill stickman-advanced).

## Naskah (131 kata, Bahasa Indonesia)

| Part | Frame | Detik | Narasi |
|---|---|---|---|
| p0 hook | 0–61 | 0,0–2,0 | Seorang pekerja museum mencuri Mona Lisa. |
| p1 | 76–142 | 2,5–4,7 | Namanya Vincenzo Peruggia, tukang kaca Italia. |
| p2 | 157–218 | 5,2–7,3 | Minggu malam, dia bersembunyi dekat galeri. |
| p3 | 233–347 | 7,8–11,6 | Senin pagi, dia menurunkan lukisan, melepas kaca, menyembunyikannya di balik pakaian. |
| p4 | 362–429 | 12,1–14,3 | Dia berjalan keluar. Tak ada yang menghentikannya. |
| p5 | 444–637 | 14,8–21,2 | Dua puluh enam jam kemudian baru ketahuan. Penjaga mengira lukisan sedang difoto. Koran dunia meledak. Ribuan orang datang melihat dinding kosong. |
| p6 | 652–878 | 21,7–29,3 | Polisi menanyai Apollinaire dan Picasso, lalu membebaskan mereka. Peruggia ditanyai, tapi tak dicurigai. Dua tahun, lukisan diam di dalam koper tak jauh dari Louvre. |
| p7 | 893–1104 | 29,8–36,8 | Desember sembilan belas tiga belas, dia ke Firenze, menawarkannya ke Alfredo Geri. Geri memanggil polisi. Hari itu juga Peruggia ditangkap. Lukisan itu asli. |
| p8 | 1119–1284 | 37,3–42,8 | Dia mengaku mencuri demi tanah airnya. Hanya tujuh bulan penjara. Mona Lisa kembali ke Louvre Januari sembilan belas empat belas. |
| p9 twist | 1299–1431 | 43,3–47,7 | Sebelum dicuri, lukisan ini belum sepopuler sekarang. Ia jadi ikon justru saat dinding kosong. |
| montase | 1446–1710 | 48,2–57,0 | (tanpa VO — lihat "Bagian 40–57 dtk" di bawah) |
| p10 penutup | 1710–1881 | 57,0–62,7 | Pada seribu sembilan ratus sebelas, seorang pekerja museum mencuri Mona Lisa. |

## Keputusan VO — penyimpangan dari speed 92 (dicatat jujur)

Spesifikasi awal menyebut suara D speed 92. Diukur nyata: naskah di atas
pada speed 92 berdurasi **71,6 dtk hanya untuk p0–p9** (nama asing
seperti Apollinaire / Vincenzo Peruggia dibaca pelan) — sudah melebihi
total video 63,1 dtk sebelum montase dan penutup. Karena syarat keras
tugas adalah total VO muat di ~63 dtk dan VO aslinya cepat, p0–p9
digenerate ulang pada **speed 150** (identitas suara sama,
avocado_v2:vg_id_m44) → 43,2 dtk. Penutup p10 sengaja tetap **speed 92**
(5,7 dtk) supaya terasa diulang pelan, sesuai video asli.

## Shot per shot (rekonstruksi vs montase)

Shot s0–s9 mengikuti rekonstruksi caption video asli (urutan + isi):
s0 hook Peruggia menunjuk lukisan; s1 Peruggia pegang panel kaca,
polisi menunjuk; s2 ngintip dari balik pilar + tong kayu; s3 turunkan
lukisan → bingkai KOSONG + pengumuman putih; s4 jalan keluar halaman
Louvre (merpati, koran terikat, polisi tak menghentikan); s5 koran
meledak (penjaga berjanggut, pengumuman 4 pin, kamera bellows +
fotografer + polisi marah, anak koran "KORAN PAGI / MONA LISA HILANG!",
4 pengunjung menatap dinding kosong); s6 interogasi Apollinaire &
Picasso → bebas → Peruggia angkat bahu → koper kayu 12 cincin +
double-exposure; s7 stasiun Firenze + kantor Geri + penangkapan;
s8 pengakuan di balik jeruji + 3 potret pejabat glitch + lukisan kembali
+ pengunjung senyum; s9 twist close-up lukisan double-exposure wajah
Peruggia + pull-back bangku.

## Bagian 40–57 dtk — TIDAK TERCAPTURE, diisi montase (jujur)

Riset browser tidak menangkap isi 40–57 dtk video asli. Bagian ini
**bukan** klaim persis: montase tanpa narasi baru (tanpa VO, tanpa fakta
baru) — ulang shot kunci dengan tempo pelan menuju penutup: koridor
galeri → bangku + lukisan kembali → dinding kosong → lukisan kembali.
Penutup 57–63 dtk mengulang kalimat hook pelan di shot koridor lalu
shot menunjuk lukisan yang sama seperti hook, lalu loop ke detik 0.
Tanpa end card.

## Gaya (style lock stickman-advanced)

- Karakter 2D flat: kepala bulat putih outline hitam tebal, mata titik
  hitam, kumis kecil, kaki garis hitam tipis, sarung tangan putih,
  sepatu coklat. Geometri diambil persis dari SVG kit (viewBox
  1024x1024, kepala r=130 di cy=300) lalu digambar ulang parametrik di
  kode supaya pose bisa berubah (menunjuk, ngintip, angkat bahu, jalan)
  tanpa mengubah desain kepala/aksesori. File kit asli disalin ke
  `public/peruggia/kit/`; prop koran `koran-mona-lisa-hilang.svg`
  dipakai apa adanya (via `<Img>`) karena headline-nya harus terbaca
  persis "MONA LISA HILANG".
- Mona Lisa: stickman kepala bulat berjubah hitam di bingkai hijau
  berbingkai emas — sengaja bukan lukisan asli.
- Set: museum 3D semi-realistik low-poly warm light di Three.js
  (galeri Louvre: dinding coklat, lantai marmer, karpet merah emas,
  pilar krem, lampu gantung emas, bingkai emas, bangku kayu, tong kayu;
  kantor Geri; penjara; stasiun Firenze; eksterior Louvre).
- Kamera: mostly static, shot ketat, slow push-in / pull-back, transisi
  double-exposure / dissolve, glitch pixel di potret pejabat.
- Caption: putih bold (Arial Black) outline hitam tebal, 1–3 kata per
  tampilan, sinkron VO (timing proporsional panjang kata), **tanpa
  highlight kuning — semua kata putih** (sesuai video ini, beda dari
  seri Bedul). Posisi tengah sepertiga bawah (y ~1450).

## Render

Jangan ubah file workflow. Commit + push, lalu:
`gh workflow run "Render Remotion" --ref main -f composition=PeruggiaMonaLisa`
Pantau run sampai selesai, download artifact, verifikasi ffprobe
(durasi 63,1 dtk + 1080x1920) + frame QA di detik kunci
(0, 5, 10, 15, 20, 25, 30, 35, 40, 58, 62).

## Revisi v2 (11 Des 2026, dari QA frame run GitHub 48746618981)

Run pertama sukses (63,104 dtk, 1080x1920, 0 black frame) tapi QA frame
menemukan cacat staging — diperbaiki sebelum run ulang:
- Karakter berdiri "di atas" meja/bangku (kaki mendarat tepat di garis
  permukaan furnitur 3D): penjaga s5, interogasi s6, jalan-keluar s6,
  penangkapan s7 — semua digeser ke bawah supaya kaki menapak lantai
  di depan furnitur.
- s2 ngintip: pilar terlalu lebar + datar, Peruggia berdiri jauh di
  kanan pilar (tidak terbaca mengintip) → pilar dipersempit + gradasi
  sisi, Peruggia digeser ke tepi pilar.
- s4 halaman: polisi tertutup pohon, piramida kaca terbaca segitiga
  datar → polisi digeser kiri, pohon ke kanan, piramida + alas +
  flatShading.
- s7 stasiun: Peruggia menumpuk lokomotif (berdiri "di atas" kereta)
  → lokomotif digeser kanan, Peruggia ke kiri peron.
- s6 koper: hantu double-exposure tertutup bola lampu gantung →
  digeser kiri-bawah. s9 twist: hantu tersembunyi di balik bingkai →
  digambar DI ATAS bingkai (transparan).
- s8 pengakuan: jeruji 2D + jeruji 3D dobel tidak sejajar → jeruji 2D
  dihapus, pakai jeruji 3D saja; Peruggia digeser ke celah jeruji.
- s5 anak koran: koran SVG berlatar beige penuh jadi seperti poster →
  di-crop ke area koran (overflow hidden).
- Janggut penjaga nyaris tak terlihat (crescent tipis) → diganti blob
  coklat menutupi dagu + mulut kecil di atasnya.

## Revisi v3 (11 Des 2026, dari QA frame run GitHub 48749203209)

- Crop koran v2 masih memotong kanan/bawah → hitung ulang (480px,
  offset -75): seluruh koran "MONA LISA HILANG" kini tampil utuh.
- Anak koran masih berdiri di atas bangku → y 780→900, kaki menapak
  karpet di depan bangku, digeser mendekat ke koran.

## Final (11 Des 2026)

- Run GitHub **48751073161** (commit 94095ff) — success.
- MP4 final: `out-gh-peruggia-v3/PeruggiaMonaLisa-FINAL.mp4`
  (63,104 dtk, 1080x1920, 30fps, h264+aac, 0 black frame).
- QA frame: detik 0, 5, 6.5, 8.5, 10, 13, 15, 17, 20, 23, 25, 28.5,
  30, 35, 38, 40, 44, 46, 50, 58, 62 — semua terbaca, caption sinkron
  VO, koran "MONA LISA HILANG" utuh, bingkai kosong + 4 kait terbaca.
