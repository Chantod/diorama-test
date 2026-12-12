"""Build the 10 s audio mix for BedulTest2D (pure code, no licensed recordings).

VO: public/audio/bedul-pemulung/parts/p0.wav (suara D, 0-8.488 s)
SFX: procedural generators from cartoon-3d-short-vuxxe templates/audio/sfx_gen.py
     (creak = gerobak, stroll_step = langkah, hurrah/babble = ejekan anak,
      bird_chirps, breeze). Music: simple plucked sine melody written here.
Mix: VO unchanged, SFX -6 dB, music +3 dB relative, loudnorm -16 LUFS via ffmpeg.
"""
import sys
import numpy as np

sys.path.insert(0, "/home/hatch/workspace/custom-skills/cartoon-3d-short-vuxxe/templates/audio")
from sfx_gen import creak, stroll_step, hurrah, babble, bird_chirps, breeze  # noqa: E402
from dsp import SR, ns  # noqa: E402

DUR = 10.0
N = ns(DUR)
r = np.random.default_rng(7)


def place(buf, x, t):
    x = np.asarray(x, dtype=float)
    if x.ndim == 2:  # beberapa generator mengembalikan stereo (2, n)
        x = x.mean(axis=0)
    i = ns(t)
    a, b = max(0, i), min(len(buf), i + len(x))
    if b > a:
        buf[a:b] += x[a - i:b - i]


def pluck(freq, dur, vel=0.3):
    n = ns(dur)
    t = np.arange(n) / SR
    env = np.exp(-t * 4.5)
    return vel * env * (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t))


# --- VO (48 kHz mono) ---
import subprocess
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", "-i",
     "/home/hatch/workspace/diorama-test/public/audio/bedul-pemulung/parts/p0.wav",
     "-ar", "48000", "-ac", "1", "-f", "f32le", "/tmp/p0_48.raw"], check=True)
vo = np.fromfile("/tmp/p0_48.raw", dtype=np.float32).copy()
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]

# --- SFX bed (mono, mixed at -6 dB = x0.5) ---
sfx = np.zeros(N)
place(sfx, breeze(DUR, r, level=0.5) * 0.5, 0.0)
place(sfx, bird_chirps(3.0, r, density=0.6) * 0.8, 0.0)
place(sfx, creak(9.4, r, rate0=95, rate1=150) * 0.9, 0.3)  # gerobak berderit
for i, t in enumerate(np.arange(0.6, 9.6, 0.62)):
    place(sfx, stroll_step(r, scuff=0.5) * (0.9 if i % 2 == 0 else 0.7), t)  # langkah
# ejekan teman saat "teman yang lihat" (~7.4-8.6 s): dua seruan + ocehan
place(sfx, hurrah(r, 210, 1.0, kid=True) * 0.4, 7.45)
place(sfx, hurrah(r, 240, 1.0, kid=True) * 0.4, 8.05)
place(sfx, babble(1.4, r, 230, 0.9, rate=5.0) * 0.35, 7.35)

# --- Musik petik sederhana: C mayor hangat -> A minor (malu, 5.4 s) -> C lagi ---
mus = np.zeros(N)
melody = [  # (t, midi)
    (0.0, 72), (0.5, 76), (1.0, 79), (1.5, 76), (2.0, 72), (2.5, 67),
    (3.0, 72), (3.5, 76), (4.0, 79), (4.5, 81), (5.0, 79),
    (5.5, 69), (6.0, 72), (6.5, 76), (7.0, 72), (7.5, 69),
    (8.5, 72), (9.0, 76), (9.5, 79),
]
for t, midi in melody:
    f = 440.0 * 2 ** ((midi - 69) / 12)
    place(mus, pluck(f, 0.9, vel=0.16), t)

mix = vo + 0.5 * sfx + 1.41 * mus
mix = mix / max(1.0, np.max(np.abs(mix)) * 1.05)
stereo = np.stack([mix, mix], axis=1).astype(np.float32)
stereo.tofile("/tmp/bedul_test2d_mix.raw")
print("mix peak", float(np.max(np.abs(mix))), "vo peak", float(np.max(np.abs(vo))))
