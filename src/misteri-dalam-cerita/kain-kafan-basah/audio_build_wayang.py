"""Build the audio mix for KainKafanBasahWayang — drone gelap buatan sendiri
+ SFX asli CC0 dari Openverse + gamelan jauh CC0 (sangat pelan).

VO: vo_wayang.wav (suara G, speed 92), 0-65.20 s, tidak diubah.
Drone: dua osilator rendah (55 Hz + 82.5 Hz detuned) + swell lambat, dibuat
dengan kode — aman copyright. Menegang di twist (58.12-65.20 s): tambah 110 Hz.
Gamelan: "Java Jurami" (SieuAmThanh, cc0, Freesound preview) — RMS sangat
stabil (musik kontinu), dipakai sebagai bed JAUH: slice 10-70 dtk, lowpass
900 Hz, gain sangat rendah, fade-out sebelum twist (55-60 s). TIDAK
diverifikasi dengan telinga (tidak ada playback di VM); levelnya -20 dB di
bawah VO jadi hanya shimmer jauh. Kalau terdengar salah, hapus cue ini.
SFX (satu cue satu momen, -6 dB di bawah VO) — reuse file v1 (cc0, manifest
di sfx/manifest.json; gamelan dicatat di sfx_w/manifest_wayang.json):
- wind_night_22331: bed angin malam 0-65 s, sangat pelan
- steps_dirt_352870: langkah di tanah, slice 5-11 s -> 18.5 s (kematian)
- drops_long_181890: tetes air berulang, slice 10-18 s -> 28.5 s (misteri)
- birds_chirps3_182796: burung pagi jauh, 0-8 s -> 28.5 s
- laundry_handwash_810878: kucek kain, slice 13-18 s loop -> 45.5 + 50.5 s (sumur)
- frogs_night_523906: katak malam jauh, 0-8 s -> 44.0 s
- drop_single_174718: tetes tunggal -> 50.5, 53.0, 55.5 s (tangan)
- bucket_splash_415668: cipratan ember 0-3 s -> 57.2 s (angkat kain)
- drop_single_174718: satu tetes terakhir -> 68.5 s (end card)
Master: loudnorm two-pass -15 LUFS.
"""
import json
import subprocess
import numpy as np

SR = 48000
DUR = 69.2
N = int(SR * DUR)
BASE = "/home/hatch/workspace/diorama-test/public/audio/kain-kafan-basah"
SFX = f"{BASE}/sfx"
VO_END = 65.20
TWIST_START = 58.12


def load48(path):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", path,
         "-ar", "48000", "-ac", "1", "-f", "f32le", "/tmp/kkbw.raw"], check=True)
    return np.fromfile("/tmp/kkbw.raw", dtype=np.float32)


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


# --- VO (tidak diubah, dipad ke DUR) ---
vo = load48(f"{BASE}/vo_wayang.wav")
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
print("VO peak", round(float(np.max(np.abs(vo))), 3),
      "VO rms", round(float(np.sqrt(np.mean(vo[:int(VO_END * SR)] ** 2))), 4))

# --- drone gelap buatan sendiri ---
t = np.arange(N) / SR
swell = 0.75 + 0.25 * np.sin(2 * np.pi * t / 23.0)
drone = (0.5 * np.sin(2 * np.pi * 55.0 * t)
         + 0.32 * np.sin(2 * np.pi * 82.7 * t)
         + 0.18 * np.sin(2 * np.pi * 55.6 * t)) * swell
tension = np.zeros(N)
i0, i1 = int(TWIST_START * SR), int(VO_END * SR)
tension[i0:i1] = np.linspace(0, 1, i1 - i0) ** 2
drone = drone + tension * 0.22 * np.sin(2 * np.pi * 110.0 * t)
drone[int(VO_END * SR):] *= np.linspace(1, 0.25, N - int(VO_END * SR))
drone *= 0.09

# --- gamelan jauh: slice 10-70 s, lowpass 900 Hz (one-pole numpy), gain sangat rendah ---
gamelan = slice_of(f"{BASE}/sfx_w/gamelan_java_jurami_preview.mp3", 10.0, 70.0)
# lowpass di numpy (one-pole, cukup untuk bed jauh)
def one_pole_lp(x, fc=900.0):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = acc + (1 - a) * (v - acc)
        y[i] = acc
    return y
gamelan = one_pole_lp(gamelan.astype(float))
# fade in 0-3 s, fade out 55-60 s
g = np.zeros(N)
g[:len(gamelan)] = gamelan[:N]
g[:int(3 * SR)] *= np.linspace(0, 1, int(3 * SR))
g[int(55 * SR):int(60 * SR)] *= np.linspace(1, 0, int(5 * SR))
g[int(60 * SR):] = 0.0
gamelan_bed = g * 0.05

# --- SFX bed + cue ---
sfx = np.zeros(N)
wind = fade(slice_of(f"{SFX}/wind_night_22331.mp3", 11.0, 19.0), 400)
for tt in np.arange(0, 62, 8.0):
    place(sfx, wind, float(tt), 0.15)
place(sfx, fade(slice_of(f"{SFX}/steps_dirt_352870.mp3", 5.0, 11.0), 120), 18.5, 2.2)
place(sfx, fade(slice_of(f"{SFX}/drops_long_181890.mp3", 10.0, 18.0), 200), 28.5, 0.6)
place(sfx, fade(slice_of(f"{SFX}/birds_chirps3_182796.mp3", 0.0, 8.0), 300), 28.5, 1.2)
wash = fade(slice_of(f"{SFX}/laundry_handwash_810878.mp3", 13.0, 18.0), 150)
place(sfx, wash, 45.5, 0.5)
place(sfx, wash, 50.5, 0.5)
place(sfx, fade(slice_of(f"{SFX}/frogs_night_523906.mp3", 0.0, 8.0), 300), 44.0, 0.4)
drop = fade(slice_of(f"{SFX}/drop_single_174718.mp3", 0.0, 0.47), 20)
for tt in (50.5, 53.0, 55.5):
    place(sfx, drop, tt, 0.9)
place(sfx, fade(slice_of(f"{SFX}/bucket_splash_415668.mp3", 0.0, 3.0), 80), 57.2, 0.35)
place(sfx, drop, 68.5, 0.9)

# ducking: drone + sfx + gamelan 0.7x saat VO bicara (0-65.20), penuh di jeda/end
duck = np.ones(N)
duck[:int(VO_END * SR)] = 0.7

mix = vo + duck * (drone + 0.25 * sfx + gamelan_bed)
mix = mix / max(1.0, float(np.max(np.abs(mix))) * 1.02)
np.stack([mix, mix], axis=1).astype(np.float32).tofile("/tmp/kkbw_mix.raw")
print("mix peak", round(float(np.max(np.abs(mix))), 3),
      "drone peak", round(float(np.max(np.abs(drone))), 3),
      "sfx peak", round(float(np.max(np.abs(0.25 * sfx))), 3),
      "gamelan peak", round(float(np.max(np.abs(gamelan_bed))), 3))
for a in range(0, 70, 5):
    i, j = int(a * SR), int(min(a + 5, DUR) * SR)
    rv = float(np.sqrt(np.mean(vo[i:j] ** 2))) if j > i else 0
    rs = float(np.sqrt(np.mean((duck * (drone + 0.35 * sfx + gamelan_bed))[i:j] ** 2))) if j > i else 0
    print(f"  {a:2d}-{a+5:2d}s VO rms={rv:.4f} bed rms={rs:.4f} diff={20*np.log10(rv/max(rs,1e-6)):.1f} dB")

# --- loudnorm two-pass ke -15 LUFS -> mix_wayang.mp3 ---
WAV = "/tmp/kkbw_mix.wav"
OUT = f"{BASE}/mix_wayang.mp3"
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "48000",
     "-ac", "2", "-i", "/tmp/kkbw_mix.raw", WAV], check=True)
r1 = subprocess.run(
    ["ffmpeg", "-v", "info", "-i", WAV, "-af",
     "loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json",
     "-f", "null", "-"], capture_output=True, text=True, check=True)
js = r1.stderr[r1.stderr.rindex("{"):r1.stderr.rindex("}") + 1]
m = json.loads(js)
print("loudnorm pass1:", {k: m.get(k) for k in
                          ("input_i", "input_tp", "input_lra", "input_thresh",
                           "target_offset", "linear")})
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", "-i", WAV, "-af",
     "loudnorm=I=-15:TP=-1.5:LRA=11"
     f":measured_I={m['input_i']}:measured_TP={m['input_tp']}"
     f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}"
     f":offset={m.get('target_offset', 0)}:linear={str(m.get('linear', True)).lower()}",
     "-codec:a", "libmp3lame", "-b:a", "192k", OUT], check=True)
r2 = subprocess.run(
    ["ffmpeg", "-v", "info", "-i", OUT, "-af",
     "loudnorm=print_format=json", "-f", "null", "-"],
    capture_output=True, text=True, check=True)
js2 = r2.stderr[r2.stderr.rindex("{"):r2.stderr.rindex("}") + 1]
m2 = json.loads(js2)
print("mix_wayang.mp3 measured:", {k: m2[k] for k in
                                   ("input_i", "input_tp", "input_lra")})
print("wrote", OUT)
