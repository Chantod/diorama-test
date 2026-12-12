"""Build the audio mix v2 for KainKafanBasahV2 — drone gelap buatan sendiri
+ SFX asli CC0 dari Openverse (lisensi cc0 terverifikasi per file di
sfx/manifest.json; tidak ada kredit di mana pun, per perintah user).

Sama seperti audio_build.py v1 (VO + cue yang sama, scene boundary sama),
di-rebuild sebagai mix_v2.mp3 dengan loudnorm two-pass ke -15 LUFS di dalam
script ini. VO: vo_full.wav (suara G, speed 92), 0-65.46 s, tidak diubah.
Drone: dua osilator rendah (55 Hz + 82.5 Hz detuned) + swell lambat, dibuat
dengan kode — aman copyright. Menegang di twist (58.4-65.46 s): tambah 110 Hz.
SFX (satu cue satu momen, -6 dB di bawah VO):
- wind_night_22331: bed angin malam 0-65 s, sangat pelan
- steps_dirt_352870: langkah di tanah, slice 5-11 s -> 23.5 s (kematian)
- drops_long_181890: tetes air berulang, slice 10-18 s -> 29.2 s (pagi)
- birds_chirps3_182796: burung pagi jauh, 0-8 s -> 29.2 s
- laundry_handwash_810878: kucek kain, slice 13-18 s loop -> 37.2 s (sumur)
- frogs_night_523906: katak malam jauh, 0-8 s -> 37.0 s
- drop_single_174718: tetes tunggal -> 46.0, 48.5, 51.0 s (tangan)
- bucket_splash_415668: cipratan ember 0-3 s -> 56.5 s (angkat kain)
- drop_single_174718: satu tetes terakhir -> 68.5 s (end card)
Master: loudnorm two-pass -15 LUFS (toleransi +-1.5 LUFS).
"""
import json
import subprocess
import numpy as np

SR = 48000
DUR = 69.46
N = int(SR * DUR)
BASE = "/home/hatch/workspace/diorama-test/public/audio/kain-kafan-basah"
SFX = f"{BASE}/sfx"


def load48(path):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", path,
         "-ar", "48000", "-ac", "1", "-f", "f32le", "/tmp/kkb2.raw"], check=True)
    return np.fromfile("/tmp/kkb2.raw", dtype=np.float32)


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
vo = load48(f"{BASE}/vo_full.wav")
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
print("VO peak", round(float(np.max(np.abs(vo))), 3),
      "VO rms", round(float(np.sqrt(np.mean(vo[:int(65.46 * SR)] ** 2))), 4))

# --- drone gelap buatan sendiri ---
t = np.arange(N) / SR
swell = 0.75 + 0.25 * np.sin(2 * np.pi * t / 23.0)  # napas lambat ~23 dtk
drone = (0.5 * np.sin(2 * np.pi * 55.0 * t)
         + 0.32 * np.sin(2 * np.pi * 82.7 * t)
         + 0.18 * np.sin(2 * np.pi * 55.6 * t)) * swell
# menegang di twist: 110 Hz masuk pelan 58.4-65.46
tension = np.zeros(N)
i0, i1 = int(58.4 * SR), int(65.46 * SR)
tension[i0:i1] = np.linspace(0, 1, i1 - i0) ** 2
drone = drone + tension * 0.22 * np.sin(2 * np.pi * 110.0 * t)
# drone reda di end card
drone[int(65.46 * SR):] *= np.linspace(1, 0.25, N - int(65.46 * SR))
drone *= 0.11

# --- SFX bed + cue ---
sfx = np.zeros(N)
wind = fade(slice_of(f"{SFX}/wind_night_22331.mp3", 11.0, 19.0), 400)
for tt in np.arange(0, 62, 8.0):
    place(sfx, wind, float(tt), 0.15)
# langkah di tanah — kematian (23.5 s)
place(sfx, fade(slice_of(f"{SFX}/steps_dirt_352870.mp3", 5.0, 11.0), 120), 23.5, 2.2)
# pagi: tetes berulang + burung jauh (29.2 s)
place(sfx, fade(slice_of(f"{SFX}/drops_long_181890.mp3", 10.0, 18.0), 200), 29.2, 0.8)
place(sfx, fade(slice_of(f"{SFX}/birds_chirps3_182796.mp3", 0.0, 8.0), 300), 29.2, 1.8)
# sumur: kucek kain (loop 2x) + katak jauh (37.0 s)
wash = fade(slice_of(f"{SFX}/laundry_handwash_810878.mp3", 13.0, 18.0), 150)
place(sfx, wash, 37.2, 0.8)
place(sfx, wash, 42.2, 0.8)
place(sfx, fade(slice_of(f"{SFX}/frogs_night_523906.mp3", 0.0, 8.0), 300), 37.0, 0.4)
# tangan: tetes tunggal, satu-satu jelas (46.0 / 48.5 / 51.0)
drop = fade(slice_of(f"{SFX}/drop_single_174718.mp3", 0.0, 0.47), 20)
for tt in (46.0, 48.5, 51.0):
    place(sfx, drop, tt, 0.9)
# menoleh: cipratan ember saat kain diangkat (56.5 s)
place(sfx, fade(slice_of(f"{SFX}/bucket_splash_415668.mp3", 0.0, 3.0), 80), 56.5, 0.35)
# end card: satu tetes terakhir (68.5 s)
place(sfx, drop, 68.5, 0.9)

# ducking: drone + sfx 0.7x saat VO bicara (0-65.46), penuh di jeda/end card
duck = np.ones(N)
duck[:int(65.46 * SR)] = 0.7

mix = vo + duck * (drone + 0.35 * sfx)
mix = mix / max(1.0, float(np.max(np.abs(mix))) * 1.02)
np.stack([mix, mix], axis=1).astype(np.float32).tofile("/tmp/kkb2_mix.raw")
print("mix peak", round(float(np.max(np.abs(mix))), 3),
      "drone peak", round(float(np.max(np.abs(drone))), 3),
      "sfx peak", round(float(np.max(np.abs(0.35 * sfx))), 3))
# RMS per jendela 5 dtk: VO vs (drone+sfx) — cek SFX -6 dB di bawah VO
for a in range(0, 70, 5):
    i, j = int(a * SR), int(min(a + 5, DUR) * SR)
    rv = float(np.sqrt(np.mean(vo[i:j] ** 2))) if j > i else 0
    rs = float(np.sqrt(np.mean((duck * (drone + 0.35 * sfx))[i:j] ** 2))) if j > i else 0
    print(f"  {a:2d}-{a+5:2d}s VO rms={rv:.4f} bed rms={rs:.4f} diff={20*np.log10(rv/max(rs,1e-6)):.1f} dB")

# --- loudnorm two-pass ke -15 LUFS -> mix_v2.mp3 ---
WAV = "/tmp/kkb2_mix.wav"
OUT = f"{BASE}/mix_v2.mp3"
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "48000",
     "-ac", "2", "-i", "/tmp/kkb2_mix.raw", WAV], check=True)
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
print("mix_v2.mp3 measured:", {k: m2[k] for k in
                               ("input_i", "input_tp", "input_lra")})
print("wrote", OUT)
