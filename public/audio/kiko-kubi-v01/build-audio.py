#!/usr/bin/env python3
"""Audio Kiko & Kubi Video 1 — semua dibuat dari kode (numpy + ffmpeg), $0.
- bgm.mp3: music-box ceria C mayor 100 bpm + pad lembut, 60 dtk.
- boing.wav / cring.wav: SFX sintetis.
- vo.mp3: 4 part VO suara D (sudah dibuat via tts) dipasang di timeline
  p0 1.0 dtk, p1 11.0 dtk, p2 26.0 dtk, p3 46.0 dtk, total 60 dtk,
  + boing di 1.8 / 5.5 / 14.6 dtk, cring di 34.5 dtk. loudnorm -16.
"""
import subprocess, os
import numpy as np

SR = 24000
D = os.path.dirname(os.path.abspath(__file__))
PARTS = os.path.join(D, "parts")

def m2f(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)

def tone(freq, dur, amp=0.5, decay=3.0, harm=0.25):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.exp(-decay * t)
    return amp * env * (np.sin(2 * np.pi * freq * t) + harm * np.sin(2 * np.pi * freq * 3 * t))

def pad_note(freq, dur, amp=0.10):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.4) * np.exp(-0.25 * t)
    return amp * env * (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2 * t))

def write_wav(path, data):
    data = np.clip(data, -1, 1)
    pcm = (data * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR),
                    "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", path],
                   input=pcm.tobytes(), check=True)

def read_wav_mp3(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path,
                                   "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0

# ---------------- BGM: music-box ceria ----------------
# 100 bpm -> ketuk 0.6 dtk; 25 bar @ 2.4 dtk = 60 dtk
BEAT = 0.6
# melodi 4 bar (diulang, variasi di pengulangan ke-2 & akhir)
MEL = [
    # (bar, ketuk, midi, panjang ketuk)
    (0, 0, 72, 1), (0, 1, 76, 1), (0, 2, 79, 1), (0, 3, 76, 1),
    (1, 0, 81, 1), (1, 1, 79, 1), (1, 2, 76, 1), (1, 3, 72, 1),
    (2, 0, 74, 1), (2, 1, 77, 1), (2, 2, 81, 1), (2, 3, 77, 1),
    (3, 0, 79, 1), (3, 1, 76, 1), (3, 2, 74, 1), (3, 3, 72, 2),
]
CHORDS = [  # per bar: (root midi, [interval])
    (48, [0, 4, 7]),    # C
    (43, [0, 4, 7]),    # G
    (45, [0, 3, 7]),    # Am
    (41, [0, 4, 7]),    # F
]
bgm = np.zeros(int(SR * 60))
for rep in range(6):
    base_bar = rep * 4
    for (bar, beat, midi, ln) in MEL:
        # variasi kecil: pengulangan ganjil naik oktaf di 2 not terakhir bar 3
        m = midi
        if rep % 2 == 1 and bar == 3 and beat >= 2:
            m = midi + 12
        # akhir: bar terakhir repetisi ke-6 jadi penutup (not panjang)
        start = int(SR * ((base_bar + bar) * 4 * BEAT + beat * BEAT))
        if rep == 5 and bar == 3 and beat == 3:
            ln = 4
            m = 72
        note = tone(m2f(m), ln * BEAT + 0.9, amp=0.34, decay=2.2)
        end = min(len(bgm), start + len(note))
        bgm[start:end] += note[:end - start]
    for bar in range(4):
        root, iv = CHORDS[bar]
        start = int(SR * ((base_bar + bar) * 4 * BEAT))
        for i in iv:
            p = pad_note(m2f(root + i), 4 * BEAT + 0.5, amp=0.055)
            end = min(len(bgm), start + len(p))
            bgm[start:end] += p[:end - start]
# fade in/out
n = len(bgm)
fade = np.ones(n)
fade[:int(SR * 0.5)] = np.linspace(0, 1, int(SR * 0.5))
fade[-int(SR * 2):] = np.linspace(1, 0, int(SR * 2))
bgm *= fade
bgm /= np.max(np.abs(bgm)) * 1.15
write_wav(os.path.join(D, "bgm.wav"), bgm)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(D, "bgm.wav"),
                "-af", "loudnorm=I=-20:TP=-1.5:LRA=11", "-acodec", "libmp3lame",
                "-q:a", "3", os.path.join(D, "bgm.mp3")], check=True)
print("bgm.mp3 ok")

# ---------------- SFX ----------------
# boing: sine pitch jatuh 550 -> 120 Hz, 0.4 dtk
n = int(SR * 0.45)
t = np.arange(n) / SR
freq = 120 + 430 * np.exp(-t * 9)
phase = 2 * np.pi * np.cumsum(freq) / SR
boing = 0.6 * np.exp(-t * 7) * np.sin(phase)
write_wav(os.path.join(D, "boing.wav"), boing)
# cring: C6 E6 G6 C7 staggered, music-box
cring = np.zeros(int(SR * 1.4))
for i, midi in enumerate([84, 88, 91, 96]):
    s = int(SR * i * 0.07)
    note = tone(m2f(midi), 1.2, amp=0.5, decay=2.6)
    e = min(len(cring), s + len(note))
    cring[s:e] += note[:e - s]
write_wav(os.path.join(D, "cring.wav"), cring)
print("sfx ok")

# ---------------- VO timeline ----------------
VO = [(1.0, "p0.mp3"), (11.0, "p1.mp3"), (26.0, "p2.mp3"), (46.0, "p3.mp3")]
SFX = [(1.8, "boing.wav", 0.9), (5.5, "boing.wav", 0.9),
       (14.6, "boing.wav", 1.0), (34.5, "cring.wav", 1.0)]
mix = np.zeros(int(SR * 60))
for start_s, fn in VO:
    data = read_wav_mp3(os.path.join(PARTS, fn))
    s = int(SR * start_s)
    mix[s:s + len(data)] += data
    print(f"VO {fn} @ {start_s}s dur {len(data)/SR:.2f}s")
for start_s, fn, vol in SFX:
    data = read_wav_mp3(os.path.join(D, fn)) * vol
    s = int(SR * start_s)
    mix[s:s + len(data)] += data
    print(f"SFX {fn} @ {start_s}s")
write_wav(os.path.join(D, "vo-raw.wav"), mix)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(D, "vo-raw.wav"),
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-acodec", "libmp3lame",
                "-q:a", "3", os.path.join(D, "vo.mp3")], check=True)
for f in ["vo.mp3", "bgm.mp3"]:
    d = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                 "format=duration", "-of", "csv=p=0",
                                 os.path.join(D, f)]).decode().strip()
    print(f, d, "dtk")
