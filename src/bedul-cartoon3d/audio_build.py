#!/usr/bin/env python3
"""Bedul v3 — mix audio: VO suara D (dipakai ulang) + musik original
(musicbox + pad, dari templates/audio/instruments.py skill VUXXE)
+ SFX prosedural sesuai emosi (templates/audio/sfx_gen.py, 48+ generator).

Cue sheet (timestamp = detik video, VO part p0 0-8.5s, p1 9-24s,
p2 24.5-38.8s, p3 39.3-47s, p4 47.5-58s):
  0.0-9.0   burung pagi + langkah Bapak + gerobak berderit (hook, malu)
  5.0       tawa ejekan teman (hurrah x2, pan kiri/kanan)
  10.0      tawa ejekan + ocehan (babble) saat "bapak lo pemulung ya?"
  9.6-12.0  langkah Bedul pergi
  16.5      desah sedih (sigh) saat makan sendiri
  24.5      whoosh kecil (masuk kamar)
  26.0      laci berderit (creak)
  30.5      kertas buku (paper_flutter)
  32.3      GASP + sting timpani + nada tinggi (buku terbuka: "buat kuliah aku")
  31.5-33.5 musik nyaris hening (jeda kaget)
  39.3      whoosh kecil (kilas balik)
  40.0-47.0 gerobak berderit + botol berdenting (rattle)
  46.0      koin (clink x3 + toll_coin) di loket bank
  47.0-60.0 angin sore + langkah berdua + gerobak (haru, penutup)
Musik: hangat C mayor (0-9), minor Am pelan (9-24, sedih), tegang
menipis (24-31.5), hening (31.5-33.5), harapan (33.5-47),
swell hangat (47-60, fade 1.5 dtk terakhir).
Mix: music +3 dB, SFX -6 dB, voice tidak diubah, master -15 LUFS /
-1,2 dBTP, speech ducking (musik/SFX diturunkan saat VO bicara).
Output: public/audio/bedul-cartoon3d/mix.mp3 (+ stem wav untuk verifikasi).
"""
import os
import subprocess
import sys

import numpy as np

SKILL_AUDIO = "/home/hatch/workspace/custom-skills/cartoon-3d-short-vuxxe/templates/audio"
sys.path.insert(0, SKILL_AUDIO)

from dsp import SR, fades, ns, pan, place, read_wav, st, write_wav  # noqa: E402
import sfx_gen as G  # noqa: E402
import instruments as I  # noqa: E402

PROJ = "/home/hatch/workspace/diorama-test"
OUT_DIR = os.path.join(PROJ, "public/audio/bedul-cartoon3d")
STEM_DIR = os.path.join(PROJ, "src/bedul-cartoon3d/audio_stems")
os.makedirs(STEM_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)
DUR = 60.0
N = ns(DUR)
r = np.random.default_rng(20261212)


def mono(x):
    x = np.asarray(x, float)
    return x[0] if x.ndim == 2 else x


def place_st(buf, x, t, gain=1.0, p=0.0):
    """Place mono/stereo clip into stereo buffer at time t (s)."""
    x = np.asarray(x, float)
    if x.ndim == 1:
        x = pan(x, p)
    place(buf, x * gain, t)


# ------------------------------------------------------------------ VO
vo_wav = "/tmp/bedul_v3_vo48.wav"
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-i",
     os.path.join(PROJ, "public/audio/bedul-pemulung/vo.mp3"),
     "-ar", "48000", "-ac", "1", vo_wav],
    check=True,
)
vo, sr = read_wav(vo_wav)
assert sr == 48000, sr
vo = mono(vo)
voice = np.zeros((2, N))
v = np.zeros(N)
v[: min(len(vo), N)] = vo[:N]
voice[0] = v
voice[1] = v
vo_peak = float(np.max(np.abs(v)))
print(f"VO: {len(vo)/SR:.3f}s peak {vo_peak:.3f}")

# ------------------------------------------------------------------ musik (original, musicbox + pad)
music = np.zeros((2, N))
CH = {
    "C": [60, 64, 67], "Am": [57, 60, 64], "F": [53, 57, 60],
    "G": [55, 59, 62], "Dm": [50, 53, 57], "Em": [52, 55, 59],
}


def chord_pad(t0, dur, name, vel):
    freqs = [I.m2f(m) for m in CH[name]]
    place_st(music, I.pad(freqs, dur + 0.9, vel=vel, r=r), t0, gain=1.0)


def melody(t0, notes, vel):
    """notes: list of (offset_s, midi, dur_s)."""
    for off, m, d in notes:
        place_st(music, I.musicbox(I.m2f(m), vel=vel, r=r, dur=d + 0.6), t0 + off, gain=1.0)


# 0-9 hangat C mayor
for i, c in enumerate(["C", "F", "C", "G"]):
    chord_pad(i * 2.25, 2.4, c, 0.32)
melody(0.0, [(0.0, 72, 0.5), (0.5, 76, 0.5), (1.0, 79, 0.7), (2.0, 76, 0.5),
             (2.5, 72, 0.5), (3.0, 74, 0.5), (3.5, 76, 0.7), (4.5, 79, 0.5),
             (5.0, 76, 0.5), (5.5, 74, 0.5), (6.0, 72, 0.9), (7.0, 76, 0.5),
             (7.5, 79, 0.5), (8.0, 81, 0.9)], 0.5)
# 9-24 sedih Am, pelan
for i, c in enumerate(["Am", "F", "Dm", "Am", "F", "Am", "Dm", "Am"]):
    chord_pad(9.0 + i * 1.9, 2.0, c, 0.22)
melody(9.0, [(0.0, 69, 0.9), (1.0, 67, 0.9), (2.0, 64, 1.2), (4.0, 65, 0.9),
             (5.0, 64, 0.9), (6.0, 62, 1.2), (8.0, 64, 0.9), (9.0, 65, 0.9),
             (10.0, 67, 1.2), (12.0, 69, 1.4)], 0.32)
# 24-31.5 tegang menipis
chord_pad(24.0, 7.5, "Dm", 0.18)
melody(24.0, [(0.5, 62, 0.8), (2.5, 65, 0.8), (4.5, 62, 0.8), (6.0, 57, 1.0)], 0.28)
# 31.5-33.5 hening (tidak ada musik)
# 33.5-47 harapan
for i, c in enumerate(["C", "G", "Am", "F", "C", "G"]):
    chord_pad(33.5 + i * 2.25, 2.4, c, 0.30)
melody(33.5, [(0.0, 72, 0.5), (0.5, 76, 0.5), (1.0, 79, 0.7), (2.5, 76, 0.5),
              (3.0, 74, 0.5), (4.0, 76, 0.7), (5.5, 79, 0.5), (6.5, 81, 0.9),
              (8.0, 79, 0.5), (9.0, 76, 0.9), (11.0, 74, 1.0)], 0.42)
# 47-60 swell hangat
for i, c in enumerate(["C", "G", "Am", "F", "C", "G", "C"]):
    chord_pad(47.0 + i * 1.9, 2.0, c, 0.38)
melody(47.0, [(0.0, 72, 0.5), (0.5, 76, 0.5), (1.0, 79, 0.5), (1.5, 81, 0.7),
              (2.5, 79, 0.5), (3.0, 76, 0.5), (4.0, 74, 0.7), (5.0, 76, 0.5),
              (6.0, 79, 0.5), (7.0, 81, 0.9), (8.5, 79, 0.5), (9.5, 76, 0.5),
              (10.5, 74, 0.7), (11.5, 72, 1.2)], 0.5)
# fade musik 1.5 dtk terakhir
fade_n = ns(1.5)
music[:, -fade_n:] *= np.linspace(1, 0, fade_n)[None, :] ** 2

# ------------------------------------------------------------------ SFX
sfx = np.zeros((2, N))


def steps(t0, t1, interval, gain=0.5, p=0.0):
    t = t0
    i = 0
    while t < t1:
        place_st(sfx, G.stroll_step(r, scuff=0.5), t, gain=gain, p=p if i % 2 == 0 else -p)
        t += interval
        i += 1


# burung pagi + langkah + gerobak (hook)
place_st(sfx, G.bird_chirps(9.0, r, density=0.5), 0.0, gain=0.22)
steps(0.5, 8.5, 0.55, gain=0.5)
place_st(sfx, G.creak(8.0, r, rate0=90, rate1=140), 0.5, gain=0.28)
# tawa ejekan teman: 5.0 (s1) dan 10.0 (s2a)
for t0 in (5.0, 10.0):
    place_st(sfx, G.hurrah(r, base=210, scale=1.0, kid=True), t0, gain=0.55, p=-0.3)
    place_st(sfx, G.hurrah(r, base=250, scale=1.0, kid=True), t0 + 0.28, gain=0.5, p=0.3)
place_st(sfx, G.babble(1.5, r, base=220, scale=0.8), 10.4, gain=0.3, p=0.2)
# langkah Bedul pergi
steps(9.6, 12.0, 0.5, gain=0.45)
# desah sedih 16.5: napas keluar 1.4 dtk (noise bandpass + nada turun)
n = ns(1.4)
tt = np.arange(n) / SR
from dsp import bp, colored  # noqa: E402
sigh = bp(colored(n, r, 0.6), 400, 1200, 1) * np.exp(-tt / 0.7) * 0.55
sigh += 0.25 * np.sin(2 * np.pi * (180 - 40 * tt) * tt) * np.exp(-tt / 0.9)
place_st(sfx, sigh, 16.5, gain=0.8)
# whoosh masuk kamar + laci + kertas + gasp
place_st(sfx, G.whoosh(0.6, r, peak=0.25), 24.5, gain=0.5)
place_st(sfx, G.creak(0.9, r, rate0=70, rate1=110), 26.0, gain=1.8)
place_st(sfx, G.paper_flutter(1.0, r), 30.5, gain=0.7)
# gasp 32.3: tarik napas (noise naik) + sting timpani + nada tinggi
gasp_n = ns(0.35)
gt = np.arange(gasp_n) / SR
gasp = bp(colored(gasp_n, r, 0.4), 900, 3000, 1) * np.clip(gt / 0.1, 0, 1) * np.exp(-gt / 0.18) * 0.9
place_st(sfx, gasp, 32.3, gain=0.8)
place_st(sfx, I.timpani(I.m2f(41), vel=0.9, r=r, dur=1.6), 32.3, gain=0.7)
place_st(sfx, I.musicbox(I.m2f(84), vel=0.6, r=r, dur=1.6), 32.4, gain=0.6)
# kilas balik: whoosh + gerobak + botol
place_st(sfx, G.whoosh(0.6, r, peak=0.25), 39.3, gain=0.5)
place_st(sfx, G.creak(7.0, r, rate0=90, rate1=150), 40.0, gain=0.3)
place_st(sfx, G.rattle(6.0, r, density=20.0), 40.5, gain=0.25)
# koin di loket bank 46.0
for i, t0 in enumerate((46.0, 46.25, 46.5)):
    place_st(sfx, G.clink(r), t0, gain=0.6)
place_st(sfx, G.toll_coin(r), 46.0, gain=0.55)
# penutup: angin sore + langkah berdua + gerobak
place_st(sfx, G.breeze(13.0, r, level=0.7), 47.0, gain=0.3)
steps(47.8, 59.5, 0.55, gain=0.5, p=0.15)
place_st(sfx, G.creak(12.0, r, rate0=80, rate1=130), 47.5, gain=0.25)

# ------------------------------------------------------------------ mix
# speech ducking: musik + SFX turun 6 dB saat VO bicara (jendela 0.08/0.12)
vo_env = np.abs(v)
vo_env = np.convolve(vo_env, np.ones(ns(0.05)) / ns(0.05), mode="same")
duck = np.where(vo_env > 0.02, 0.5, 1.0)
# ratakan duck dengan moving average 0.15 dtk
duck = np.convolve(duck, np.ones(ns(0.15)) / ns(0.15), mode="same")
duck = np.clip(duck, 0.5, 1.0)
music_d = music * duck[None, :]
sfx_d = sfx * duck[None, :]
# gain standar skill: music +3 dB (x1.41), SFX -6 dB (x0.5), voice x1.0
mix = voice * 1.0 + music_d * 1.41 * 0.35 + sfx_d * 0.5
mix = np.clip(mix, -0.98, 0.98)

write_wav(os.path.join(STEM_DIR, "stem_voice.wav"), voice)
write_wav(os.path.join(STEM_DIR, "stem_music.wav"), music_d * 1.41 * 0.35)
write_wav(os.path.join(STEM_DIR, "stem_sfx.wav"), sfx_d * 0.5)
write_wav(os.path.join(STEM_DIR, "mix_raw.wav"), mix)

# master: ffmpeg loudnorm ke -15 LUFS / -1.2 dBTP
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-i", os.path.join(STEM_DIR, "mix_raw.wav"),
     "-af", "loudnorm=I=-15:TP=-1.2:LRA=11:linear=true",
     "-b:a", "192k", os.path.join(OUT_DIR, "mix.mp3")],
    check=True,
)
print("mix.mp3 written")

# ------------------------------------------------------------------ verifikasi: RMS stem SFX per cue
sfx_mono = np.mean(sfx_d * 0.5, axis=0)


def rms_db(t0, t1):
    a, b = ns(t0), ns(t1)
    seg = sfx_mono[a:b]
    return 20 * np.log10(float(np.sqrt(np.mean(seg ** 2))) + 1e-12)


print("SFX stem RMS per cue (dBFS, harus > -45 di cue aktif):")
for name, t0, t1 in [
    ("burung+langkah 0-9", 0.0, 9.0), ("tawa 5.0", 5.0, 6.2), ("tawa 10.0", 10.0, 11.5),
    ("desah sedih 16.5", 16.5, 17.9), ("laci 26.0", 26.0, 26.9),
    ("kertas 30.5", 30.5, 31.5), ("gasp+sting 32.3", 32.3, 33.5),
    ("gerobak+botol 40-47", 40.0, 47.0), ("koin 46.0", 46.0, 47.0),
    ("angin+langkah 47-60", 47.0, 60.0), ("hening kaget 31.5-32.3 (musik 0)", 31.5, 32.3),
]:
    print(f"  {name}: {rms_db(t0, t1):.1f} dBFS")

# loudness final
res = subprocess.run(
    ["ffmpeg", "-i", os.path.join(OUT_DIR, "mix.mp3"), "-af", "loudnorm=print_format=json",
     "-f", "null", "-"],
    capture_output=True, text=True,
)
import json
import re as _re
m = _re.search(r"\{[^}]*\}", res.stderr)
print("loudnorm final:", m.group(0) if m else res.stderr[-500:])
