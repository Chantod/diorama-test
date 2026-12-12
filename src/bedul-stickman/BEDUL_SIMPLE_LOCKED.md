# BEDUL — DESAIN SIMPLE YANG DIKUNCI (12 Des 2026)

Desain utama Bedul mulai sekarang. Semua episode / scene baru WAJIB pakai
desain ini. File kunci: `BedulSimple.tsx` (komponen) +
`BedulSimpleLocked.tsx` (showcase 5 detik, komposisi `BedulSimpleLocked`).
Video showcase: `out-bedul-simple-locked/BedulSimpleLocked.mp4`.

Dasar: gambar referensi asli user
(`workspace/user/media_library/image/958132278_18166354891567123_2261768777639653674_n.jpg`)
dan varian senyum v8 (`StickmanSmile.tsx`, diperbaiki geometri wajahnya).

## Yang dikunci

| Bagian | Kunci |
|---|---|
| Kepala | Lingkaran besar krem `#FFF6E6`, outline hitam tebal 13, pusat lokal (0,-350), r=200 |
| Rambut | Hitam `#0B0B0B`, menutupi setengah atas kepala. Tepi bawah zigzag TIDAK BERATURAN: V terdalam di kiri-tengah (x≈18, y≈-368), lebih dangkal di kanan (x≈168, y≈-378). Ujung terbawah rambut JAUH di atas alis/mata — wajah tidak boleh ketutup rambut |
| Alis | Tipis (stroke 9), di area KREM y ≈ -340, rileks sedikit terangkat — HARUS TERLIHAT (hitam di atas krem, bukan hitam di atas hitam) |
| Mata (senyum) | Melengkung ke atas (^ ^), setengah lebar 42, puncak y ≈ -324, ujung y ≈ -282. Jarak jelas dari gigi rambut — tidak boleh menyentuh rambut / membentuk "x" |
| Mulut | Senyum lebar melengkung ke atas (U), setengah lebar 58–80, pipi merona tipis, lesung pipi kecil |
| Badan | Kapsul putih polos `#F7F7F7`, outline hitam 10, 4 kancing lingkaran kecil vertikal (r=13) |
| Lengan | Garis tipis abu-abu `#A8A8A8` stroke 18, tangan titik hitam KECIL r=12 (bukan jendol/bengkak) |
| Kaki | 2 garis hitam tipis vertikal stroke 15, ujung terpotong tepi bawah frame |
| Proporsi | Kepala besar, badan kapsul, lengan/kaki kurus — stickman simple, natural. Semua garis round join / round cap |
| Gerakan | Eased (smootherstep), kamera slow push-in 1.00→1.05, senyum melebar pelan, kedip bahagia halus, napas tipis |

## YANG DILARANG (diparkir — jangan dipakai di desain ini)

- Topi (termasuk topi hitam logo B) — diparkir dari v5/v7
- Hoodie hitam aksen teal, kaos biru polos, dan semua baju "keren" v6–v9
- Aksesoris apa pun: kantong, tali, logo di dada, sneakers detail, dll.
- Mata manusia realistis (putih mata + iris + pupil + highlight) — wajah stickman, bukan wajah manusia
- Mata marah sabit tipis / alis miring marah sebagai ekspresi default (ekspresi default = SENYUM)
- Nama / teks "KDM" / "ZEUS" di mana pun (karakter ini Bedul)

## Catatan

- Komponen lama v7/v9 (`BedulStickman.tsx` — topi + hoodie) DIPARKIR, bukan
  dihapus: file-nya tetap ada sebagai arsip, tapi JANGAN dipakai untuk
  episode baru kecuali user yang minta balik.
- Varian senyum v8 (`StickmanSmile.tsx`) digantikan oleh `BedulSimple.tsx`
  (geometri wajah diperbaiki: alis terlihat, mata jauh dari rambut).
- Kalau mau varian ekspresi (marah/kaget), buat dari `BedulSimple.tsx`
  dengan mengubah mulut/mata saja — JANGAN mengubah bentuk kepala,
  rambut, badan, atau menambah aksesoris.
