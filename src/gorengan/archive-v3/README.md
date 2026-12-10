# Arsip v3 — Gorengan Terakhir Pak Darno

Diarsipkan 10 Des 2026 14.48 WIB sebelum RESET TOTAL v4.

- `GorenganHaru60.tsx` — v3 (gaya cartoon drawing, patch dari v2)
- `characters.tsx` — v3 (outline tebal, mata besar, mulut di bawah hidung)

Render GitHub v3: run 48497378379 SUCCESS, job 2 mnt 35 dtk,
`out-gh-gorengan/v3/out/GorenganHaru60.mp4` — 60,000 dtk, 1080x1920, 11 MB,
blackframe scan 0.

Cacat v3 yang memicu reset v4 (bukan patch):
- Gerobak S5 klimaks masih terpotong jadi kotak biru saat push-in 1.09.
- S3 detik 30: kaleng koin menutupi sebagian kaki kiri Pak Darno.
- Wajan S2 masih terbaca agak top-view (elips minyak datar).
- Uap S2/S4 masih halus; cipratan/riak hujan halus di still frame.
- S1: lengan kanan sempat kepotong tepi frame (diperbaiki ad-hoc x 800->760).

v4 menulis ulang kedua file dari nol dengan sistem baru (lihat README.md):
sistem wajah tunggal `Face` (mulut dijamin di bawah hidung oleh geometri),
komponen `GerobakCart` SVG tunggal untuk S3+S5, `WajanSide` side-view murni,
layout safe-zone 70..1010 px, kamera klimaks max zoom 1.03.
