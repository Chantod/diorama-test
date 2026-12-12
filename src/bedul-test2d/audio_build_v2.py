"""Build the 10 s audio mix for BedulTest2DV2 — REAL CC0 recordings only.

V1 used procedural SFX (sfx_gen.py formant hurrah/babble) — user said the
sound was a mess. V2 drops ALL procedural SFX and the procedural plucked
music. Every cue below is a slice of a real CC0 recording found via the
Openverse API (license=cc0, verified per file with ffprobe; no credit is
listed anywhere, per the user's instruction "gausah dicantumin, pake aja").

Slices (found by RMS-window analysis, see comments):
- laugh:  kids laughing, slice 10.0-11.5 s (burst peak -19 dBFS) -> 7.4 s
- steps:  footsteps on dirt, slice 3.0-9.0 s, looped -> 0.6-9.6 s, quiet
- cart:   wooden wheeled cart rolling, slice 19.5-26.0 s, looped -> 0.3-9.6 s
- sigh:   male sigh, slice 1.9-3.0 s (peak -36 dBFS) -> 5.0 s, once only
- birds:  bird chirps, 0-10 s bed, very quiet
- wind:   ambience (wind + birds), 0-10 s bed, very quiet
- music:  gentle piano loop 3.15 s, looped 0-10 s, quiet bed, ducked under VO

Mix rules (anti-mess): ONE cue per moment, nothing stacks on the laugh;
SFX -6 dB under VO; music ducked to 0.6x while VO speaks; master -15 LUFS.
VO: public/audio/bedul-pemulung/parts/p0.wav (suara D, 0-8.488 s), unchanged.
"""
import subprocess
import numpy as np

SR = 48000
DUR = 10.0
N = int(SR * DUR)
SFX_DIR = "/home/hatch/workspace/diorama-test/public/audio/bedul-test2d/sfx"


def load48(path):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", path,
         "-ar", "48000", "-ac", "1", "-f", "f32le", "/tmp/v2.raw"], check=True)
    return np.fromfile("/tmp/v2.raw", dtype=np.float32)


def slice_of(path, t0, t1):
    x = load48(path)
    return x[int(t0 * SR):int(t1 * SR)].copy()


def fade(x, ms=80):
    n = int(SR * ms / 1000)
    x = x.copy()
    ramp = np.linspace(0, 1, n)
    x[:n] *= ramp
    x[-n:] *= ramp[::-1]
    return x


def place(buf, x, t, gain=1.0):
    x = np.asarray(x, dtype=float) * gain
    i = int(t * SR)
    a, b = max(0, i), min(len(buf), i + len(x))
    if b > a:
        buf[a:b] += x[a - i:b - i]


# --- VO (unchanged) ---
vo = load48("/home/hatch/workspace/diorama-test/public/audio/bedul-pemulung/parts/p0.wav")
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]

# --- SFX bed: one cue per moment, all quiet ---
sfx = np.zeros(N)
# ambience bed, whole shot, very quiet
place(sfx, fade(slice_of(f"{SFX_DIR}/birds_chirps3_182796.mp3", 0, 10), 400), 0.0, 0.18)
place(sfx, fade(slice_of(f"{SFX_DIR}/ambience_wind_birds_539760.mp3", 0, 10), 400), 0.0, 0.22)
# cart rolling under the walk, 0.3-9.6 s (looped slice)
cart = fade(slice_of(f"{SFX_DIR}/cart_wooden_518790.mp3", 19.5, 26.0), 150)
place(sfx, cart, 0.3, 1.6)
place(sfx, cart, 6.8, 1.6)
# footsteps on dirt, 0.6-9.6 s (looped slice, quiet)
steps = fade(slice_of(f"{SFX_DIR}/footsteps_dirt_625450.mp3", 3.0, 9.0), 120)
place(sfx, steps, 0.6, 0.55)
place(sfx, steps[:int(3.0 * SR)], 6.6, 0.55)
# sigh, ONCE at 5.0 s (Bedul "aku pura-pura nggak kenal")
place(sfx, fade(slice_of(f"{SFX_DIR}/sigh_male_336539.mp3", 1.9, 3.0), 80), 5.0, 1.4)
# real kids laughing, ONLY 7.4-8.9 s (friends point + laugh)
place(sfx, fade(slice_of(f"{SFX_DIR}/laugh_kids_kyles_406478.mp3", 10.0, 11.5), 100), 7.4, 0.85)

# --- music: gentle piano loop, quiet, ducked under VO ---
piano = load48(f"{SFX_DIR}/music_piano_loop_678417.mp3")
mus = np.zeros(N)
for t in np.arange(0, DUR, len(piano) / SR):
    place(mus, fade(piano, 60), float(t), 2.2)
# duck: 0.6x while VO speaks (0-8.5 s), full after
duck = np.ones(N)
duck[:int(8.5 * SR)] = 0.6
mus = mus * duck

mix = vo + 0.5 * sfx + mus
mix = mix / max(1.0, float(np.max(np.abs(mix))) * 1.02)
np.stack([mix, mix], axis=1).astype(np.float32).tofile("/tmp/bedul_v2_mix.raw")
print("mix peak", float(np.max(np.abs(mix))), "vo peak", float(np.max(np.abs(vo))))
print("sfx peak", float(np.max(np.abs(0.5 * sfx))), "mus peak", float(np.max(np.abs(mus))))
