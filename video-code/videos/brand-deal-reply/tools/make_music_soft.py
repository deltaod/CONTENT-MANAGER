"""Soft original music bed for v3 (no kick, no claps): warm pad chords, round bass on each bar, a quiet pluck.
Written after the user's feedback that the beats of the v2 bed were distracting.
Writes public/.../music-soft.wav and archives to assets/audio/music-soft.wav. Run with the media-reader venv python.
"""
import shutil
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent.parent
ROOT = HERE.parents[5]
PUB = ROOT / "motion-studio" / "public" / "clients" / "dealdock" / "brand-deal-reply"
ARCH = HERE / "assets" / "audio"
SR = 48000
BPM = 96
beat = 60 / BPM
bar = beat * 4
dur = 67.0
N = int(SR * dur)
mix = np.zeros(N)


def t(sec):
    return np.arange(int(SR * sec)) / SR


def add(x, at, gain=1.0):
    i = int(at * SR)
    j = min(N, i + len(x))
    if i < N:
        mix[i:j] += x[: j - i] * gain


def lowpass(x, cut):
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


# I - V - vi - IV in C, voiced warm and low
chords = [[261.6, 329.6, 392.0], [246.9, 293.7, 392.0], [220.0, 261.6, 329.6], [220.0, 261.6, 349.2]]
bass = [65.4, 49.0, 55.0, 43.7]
nbars = int(dur / bar) + 1
for b in range(nbars):
    at = b * bar
    ch = chords[b % 4]
    L = bar + 0.6
    tt = t(L)
    envp = np.minimum(1, tt / 0.6) * np.minimum(1, np.maximum(0, (L - tt)) / 0.6)
    pad = sum(np.sin(2 * np.pi * f * tt + np.sin(2 * np.pi * 0.3 * tt) * 0.4) + 0.3 * np.sin(2 * np.pi * f * 2.003 * tt) for f in ch) / 3
    add(pad * envp, at, 0.22)
    bt = t(bar * 0.9)
    add(np.sin(2 * np.pi * bass[b % 4] * bt) * np.exp(-bt * 1.2), at, 0.32)
    # quiet pluck on beats 1 and 3, chord tones an octave up
    for k, s in enumerate((0, 2)):
        pt = t(beat * 1.5)
        f = ch[(b + k) % 3] * 2
        add(np.sin(2 * np.pi * f * pt) * np.exp(-pt * 6), at + s * beat, 0.07)

mix = lowpass(mix, 4500)
mix *= 0.6 / np.max(np.abs(mix))
fade = np.ones(N)
fade[: SR] = np.linspace(0, 1, SR)
fade[-SR * 2:] = np.linspace(1, 0, SR * 2)
x = np.clip(mix * fade, -1, 1)
data = (np.stack([x, x], 1) * 32767).astype(np.int16)
with wave.open(str(PUB / "music-soft.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(data.tobytes())
shutil.copy(PUB / "music-soft.wav", ARCH / "music-soft.wav")
print("music-soft.wav", dur, "s")
