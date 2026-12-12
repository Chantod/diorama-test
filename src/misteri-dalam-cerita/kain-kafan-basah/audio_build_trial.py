"""Build 5s trial mix: VO S1 (suara G, 3.05 dtk, dipakai ulang dari v1) +
drone gelap buatan sendiri + tetes air CC0 (drop_single_174718, paespedro,
cc0 1.0 — manifest di sfx/manifest.json; tanpa kredit di mana pun).
Tetes di 2.5 dtk, -6 dB di bawah VO. Master loudnorm -15 LUFS (langkah ffmpeg)."""
import subprocess
import numpy as np

SR = 48000
DUR = 5.0
N = int(SR * DUR)
BASE = "/home/hatch/workspace/diorama-test/public/audio/kain-kafan-basah"


def load48(path):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path,
                    "-ar", "48000", "-ac", "1", "-f", "f32le", "/tmp/pt.raw"],
                   check=True)
    return np.fromfile("/tmp/pt.raw", dtype=np.float32)


def fade(x, ms=60):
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


vo = load48(f"{BASE}/parts/S1.mp3")
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
print("VO len", len(vo) / SR, "peak", round(float(np.max(np.abs(vo))), 3))

t = np.arange(N) / SR
swell = 0.75 + 0.25 * np.sin(2 * np.pi * t / 4.0)
drone = (0.5 * np.sin(2 * np.pi * 55.0 * t)
         + 0.32 * np.sin(2 * np.pi * 82.7 * t)
         + 0.18 * np.sin(2 * np.pi * 55.6 * t)) * swell
drone *= 0.11

sfx = np.zeros(N)
drop = fade(load48(f"{BASE}/sfx/drop_single_174718.mp3")[:int(0.47 * SR)], 20)
place(sfx, drop, 2.5, 0.9)

duck = np.ones(N)
duck[:int(3.05 * SR)] = 0.7
mix = vo + duck * (drone + 0.35 * sfx)
mix = mix / max(1.0, float(np.max(np.abs(mix))) * 1.02)
np.stack([mix, mix], axis=1).astype(np.float32).tofile("/tmp/pt_mix.raw")
print("mix peak", round(float(np.max(np.abs(mix))), 3))
for a in range(0, 5):
    i, j = int(a * SR), int((a + 1) * SR)
    rv = float(np.sqrt(np.mean(vo[i:j] ** 2)))
    rs = float(np.sqrt(np.mean((duck * (drone + 0.35 * sfx))[i:j] ** 2)))
    print(f"  {a}-{a+1}s VO rms={rv:.4f} bed rms={rs:.4f} diff={20*np.log10(rv/max(rs,1e-6)):.1f} dB")
