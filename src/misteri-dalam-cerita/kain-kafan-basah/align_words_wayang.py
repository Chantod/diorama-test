"""Align whisper word timings (words_wayang.json) to the script display words
for KainKafanBasahWayang. Whisper tiny mishears some words but timings are
solid; merged words are split proportionally. Output: words_wayang.ts with
script words + whisper start/end, and FRAGMENTS for subtitles."""
import json

# (display, whisper_start, whisper_end) — verified against words_wayang.json
ALIGNED = [
 # S1
 ("Bapakku", 0.00, 0.70), ("meninggal", 0.70, 1.12), ("magrib.", 1.12, 1.86),
 ("Tapi", 1.96, 2.44), ("kain", 2.44, 2.84), ("kafannya...", 2.84, 3.52),
 ("masih", 3.52, 4.08), ("di", 4.08, 4.32), ("rumah.", 4.32, 4.72),
 # S2 (whisper "tuh"+"kangkayu" = tukang kayu, split 5.95)
 ("Bapakku", 5.30, 5.60), ("tukang", 5.60, 5.95), ("kayu.", 5.95, 6.48),
 ("Orangnya", 6.48, 7.28), ("rapi", 7.28, 7.86), ("sekali.", 7.86, 8.36),
 ("Semua", 8.76, 9.02), ("kainnya", 9.02, 9.54), ("selalu", 9.54, 9.88),
 ("kering,", 9.88, 10.48), ("dilipat", 10.64, 10.98), ("rapi.", 10.98, 11.74),
 # S3 (whisper "di"+"ayang" = dia yang, split 13.88)
 ("Kain", 12.08, 12.24), ("kafan", 12.24, 12.60), ("cadangan", 12.60, 13.00),
 ("itu", 13.00, 13.56), ("dia", 13.56, 13.88), ("yang", 13.88, 14.20),
 ("beli", 14.20, 14.44), ("sendiri.", 14.44, 15.26),
 ("Disimpan", 15.74, 16.00), ("di", 16.00, 16.14), ("lemari.", 16.14, 16.72),
 # S4
 ("Magrib", 17.12, 17.48), ("itu", 17.48, 18.20), ("napasnya", 18.20, 18.80),
 ("berhenti.", 18.80, 19.82),
 ("Kami", 20.08, 20.20), ("mengafaninya", 20.20, 20.92), ("dengan", 20.92, 21.22),
 ("kain", 21.22, 21.50), ("pertama,", 21.50, 22.00), ("lalu", 22.40, 22.82),
 ("memakamkannya.", 22.82, 23.96),
 # S5
 ("Kain", 24.16, 24.38), ("cadangan", 24.38, 25.04), ("tinggal", 25.04, 25.50),
 ("di", 25.50, 25.74), ("lemari.", 25.74, 26.32), ("Kering.", 26.82, 27.38),
 # S6
 ("Pagi", 27.38, 27.92), ("pertama,", 27.92, 28.54), ("kain", 28.94, 29.10),
 ("itu", 29.10, 29.54), ("basah", 29.54, 30.02), ("kuyup,", 30.02, 30.70),
 ("bau", 30.70, 31.14), ("air", 31.14, 31.50), ("sumur.", 31.50, 32.00),
 # S7 (whisper "Di"+"jamur" = Dijemur; "bahasa" kedua durasi 0 -> beri 37.22-37.48)
 ("Dijemur", 32.28, 32.66), ("sampai", 32.66, 32.98), ("kering.", 32.98, 33.44),
 ("Pagi", 34.00, 34.18), ("kedua,", 34.18, 34.70), ("basah", 35.10, 35.16),
 ("lagi.", 35.16, 35.80),
 ("Pagi", 36.22, 36.42), ("ketiga,", 36.42, 37.02), ("basah", 37.22, 37.48),
 ("lagi.", 37.48, 38.08),
 # S8 (whisper "pada"+"hal" = Padahal)
 ("Padahal", 38.42, 38.76), ("tidak", 38.76, 39.02), ("hujan.", 39.02, 39.88),
 ("Lemari", 40.20, 40.50), ("pun", 40.50, 40.78), ("kering.", 40.78, 41.44),
 # S9 (whisper "sumurtua." split 44.68)
 ("Malam", 41.66, 41.86), ("itu", 41.86, 42.30), ("aku", 42.30, 42.60),
 ("begadang.", 42.60, 43.40),
 ("Mengintip", 43.66, 44.30), ("sumur", 44.30, 44.68), ("tua.", 44.68, 45.06),
 # S10
 ("Ada", 45.34, 45.72), ("sosok", 45.72, 46.18), ("membungkuk...", 46.18, 47.10),
 ("mencuci", 47.10, 47.94), ("kain", 47.94, 48.28), ("putih.", 48.28, 48.68),
 # S11 (whisper "diibujari," split tiga: di / ibu / jari.)
 ("Tangannya", 48.94, 49.60), ("sama", 49.60, 49.96), ("persis", 49.96, 50.66),
 ("seperti", 50.66, 51.06), ("tangan", 51.06, 51.42), ("bapakku.", 51.42, 52.28),
 ("Bekas", 52.28, 52.78), ("luka", 52.78, 53.08), ("kapak", 53.08, 53.68),
 ("di", 53.78, 54.00), ("ibu", 54.00, 54.35), ("jari.", 54.35, 54.70),
 # S12
 ("Sosok", 55.10, 55.34), ("itu", 55.34, 55.60), ("menoleh.", 55.60, 56.38),
 ("Tersenyum.", 57.08, 57.76),
 # S13
 ("Lalu", 58.12, 58.70), ("ia", 58.98, 59.12), ("berbisik.", 59.12, 59.80),
 # S14 (whisper "di"+"kafani." = dikafani.)
 ("Kain", 60.00, 60.20), ("ini", 60.20, 60.72), ("bukan", 60.72, 60.96),
 ("untukku.", 60.96, 61.74),
 ("Aku", 61.74, 62.14), ("sudah", 62.14, 62.32), ("dikafani.", 62.32, 63.12),
 ("Ini...", 63.50, 63.92), ("untuk", 63.92, 64.38), ("yang", 64.38, 64.56),
 ("berikutnya.", 64.56, 65.18),
]
words = [{"w": w, "s": s, "e": e} for w, s, e in ALIGNED]
assert len(words) == 118, len(words)

# Fragments: (first_word_idx, last_word_idx_exclusive, red)
FRAGMENTS = [
    (0, 9, False),      # S1
    (9, 15, False),     # S2a
    (15, 21, False),    # S2b
    (21, 32, False),    # S3
    (32, 36, False),    # S4a
    (36, 43, False),    # S4b
    (43, 49, False),    # S5
    (49, 58, False),    # S6
    (58, 61, False),    # S7a: Dijemur sampai kering.
    (61, 69, False),    # S7b: Pagi kedua, basah lagi. Pagi ketiga, basah lagi.
    (69, 75, False),    # S8: Padahal tidak hujan. Lemari pun kering.
    (75, 82, False),    # S9: Malam itu aku begadang. Mengintip sumur tua.
    (82, 88, False),    # S10
    (88, 94, False),    # S11a
    (94, 100, False),   # S11b
    (100, 104, False),  # S12
    (104, 107, False),  # S13
    (107, 111, True),   # S14a MERAH
    (111, 118, True),   # S14b MERAH
]

def ts(w):
    return '{ w: "%s", s: %s, e: %s }' % (w["w"], w["s"], w["e"])

out = []
out.append("// Word timings dari faster-whisper (tiny, id) atas vo_wayang.wav —")
out.append("// kata tampilan = naskah STORY-WAYANG.md, timing = whisper (alignment")
out.append("// manual di align_words_wayang.py; kata gabungan whisper di-split).")
out.append("export type CapWord = { w: string; s: number; e: number };")
out.append("export const WORDS: CapWord[] = [")
for w in words:
    out.append("  " + ts(w) + ",")
out.append("];")
out.append("export const FRAGMENTS: { a: number; b: number; red: boolean }[] = [")
for a, b, red in FRAGMENTS:
    out.append("  { a: %d, b: %d, red: %s }," % (a, b, "true" if red else "false"))
out.append("];")
open("words_wayang.ts", "w").write("\n".join(out) + "\n")
print("wrote words_wayang.ts:", len(words), "words,",
      len(FRAGMENTS), "fragments")
print("sentence starts:", [0.00, 5.30, 12.08, 17.12, 24.16, 27.38, 32.28,
                           38.42, 41.66, 45.34, 48.94, 55.10, 58.12, 60.00])
print("VO end: 65.18")
