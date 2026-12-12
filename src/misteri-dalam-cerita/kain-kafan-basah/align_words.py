"""Align whisper word timings (words.json) to the script display words.
Whisper tiny mishears some words but timings are solid; fragments are merged
manually per the verified whisper dump. Output: aligned_words.json with
script words + whisper start/end."""
import json

# (display, whisper_start, whisper_end) — verified against words.json dump
ALIGNED = [
 ("Sudah",0.00,0.70),("tiga",0.70,1.14),("kali",1.14,1.64),("bapakku",1.98,2.24),("dikafani.",2.40,3.00),
 ("Tiga",3.70,3.90),("pagi",3.90,4.30),("berturut-turut,",4.30,5.38),("kain",5.64,5.82),("putih",5.82,6.16),
 ("basah",6.16,6.82),("kuyup",6.82,7.08),("tergeletak",7.08,7.84),("di",7.84,7.96),("atas",7.96,8.20),
 ("kuburnya.",8.20,9.02),("Padahal",9.26,9.78),("malamnya",10.04,10.44),("tidak",10.44,10.70),("hujan.",10.70,11.50),
 ("Bapakku",11.98,12.68),("tukang",12.68,13.24),("kayu",13.24,13.48),("paling",13.48,13.90),("rapi",13.90,14.36),
 ("di",14.36,14.66),("kampung.",14.66,15.20),("Tangannya",15.46,16.02),("tidak",16.02,16.42),("pernah",16.42,16.86),
 ("kotor.",16.86,17.42),
 ("Tapi",17.96,18.40),("kain",18.72,18.88),("itu",18.88,19.18),("selalu",19.18,19.66),("bau",19.66,20.00),
 ("kayu",20.00,20.32),("basah...",20.32,21.18),("dan",21.18,21.62),("air",21.62,22.02),("sumur.",22.02,22.58),
 ("Magrib",23.20,23.66),("itu,",23.66,23.98),("napasnya",24.20,24.66),("berhenti.",24.66,25.34),
 ("Kami",25.82,26.18),("mengafaninya.",26.18,27.22),("Kami",27.56,27.66),("memakamkannya.",27.66,29.02),
 ("Pagi",29.02,29.54),("pertama,",29.54,30.02),("kain",30.38,30.54),("itu",30.54,30.88),("ada",30.88,31.12),
 ("di",31.12,31.24),("sana,",31.24,31.84),("Pagi",32.32,32.38),("kedua,",32.38,32.92),("sama,",32.92,33.64),
 ("Pagi",34.16,34.30),("ketiga...",34.30,35.14),("aku",35.58,35.70),("begadang.",35.70,36.74),
 ("Tengah",37.00,37.22),("malam,",37.22,37.86),("aku",38.16,38.32),("mengintip",38.32,38.92),("ke",38.92,39.38),
 ("sumur",39.38,39.68),("tua",39.68,40.00),("di",40.00,40.18),("belakang",40.18,40.52),("rumah.",40.52,41.06),
 ("Ada",41.52,41.72),("sosok",41.72,42.10),("membungkuk...",42.10,43.18),("mencuci",43.38,43.76),("kain",43.76,44.14),("putih.",44.14,45.06),
 ("Tangannya...",45.44,46.02),("sama",46.42,46.72),("persis",46.72,47.44),("seperti",47.44,47.80),("tangan",47.80,48.14),
 ("bapakku.",48.14,49.02),("Jari-jarinya.",49.30,50.46),("Bekas",50.58,50.80),("luka",50.80,51.16),("kapak",51.16,51.60),
 ("di",51.60,51.76),("ibu",51.76,51.94),("jarinya.",51.94,52.90),
 ("Sosok",53.26,53.46),("itu",53.46,53.94),("menoleh",53.94,54.40),("sedikit.",54.40,54.88),
 ("Tersenyum.",55.48,56.20),("Lalu",56.36,56.60),("mengangkat",56.60,57.06),("kain",57.06,57.36),("itu",57.36,57.68),
 ("tinggi-tinggi.",57.68,58.40),
 ("Lalu",58.40,59.54),("ia",59.82,60.02),("berbisik.",60.02,60.96),
 ("Bukan",61.34,61.82),("untuk",61.82,62.40),("bapakmu.",62.40,63.32),
 ("Untuk",63.68,64.18),("yang",64.18,64.66),("berikutnya.",64.66,65.38),
]
words = [{"w": w, "s": s, "e": e} for w, s, e in ALIGNED]
json.dump(words, open("aligned_words.json", "w"), ensure_ascii=False, indent=1)
print("aligned words:", len(words))
# sentence starts (first word of each S-sentence) for scene switching
starts = [0.00, 3.70, 11.98, 17.96, 23.20, 29.02, 37.00, 45.44, 53.26, 58.40, 61.34, 63.68]
print("sentence starts:", starts)
