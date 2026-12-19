"""Extra original synthesized effects for the motion graphics only version (v2).
whip, glitch, sparkle, bell, swoosh-up, swoosh-down, plane, tap, rumble.
Run with the media-reader venv python. Writes to public/... and archives to assets/audio/sfx.
"""
import shutil
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent.parent
ROOT = HERE.parents[5]
PUB = ROOT / "motion-studio" / "public" / "clients" / "dealdock" / "brand-deal-reply" / "sfx"
ARCH = HERE / "assets" / "audio" / "sfx"
SR = 48000
rng = np.random.default_rng(11)


def t(sec):
    return np.arange(int(SR * sec)) / SR


def save(path, x):
    x = np.clip(x, -1, 1)
    d = np.stack([x, x], 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((d * 32767).astype(np.int16).tobytes())


def onepole(x, cut):
    """Time varying one pole lowpass; cut may be an array."""
    cut = np.broadcast_to(cut, x.shape)
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def bandnoise(sec, f0, f1, shape):
    n = rng.standard_normal(int(SR * sec))
    tt = t(sec)
    cut = f0 * (f1 / f0) ** (tt / sec)
    hi = onepole(n, cut * 1.6)
    lo = onepole(n, cut * 0.5)
    return (hi - lo) * shape


fx = {}
tt = t(0.28)
fx["whip"] = bandnoise(0.28, 600, 7000, np.sin(np.pi * tt / 0.28) ** 2) * 2.2
tt = t(0.6)
fx["swoosh-up"] = bandnoise(0.6, 300, 6000, np.sin(np.pi * tt / 0.6) ** 1.5) * 1.8
fx["swoosh-down"] = bandnoise(0.6, 6000, 300, np.sin(np.pi * tt / 0.6) ** 1.5) * 1.8
# glitch: stuttered square bursts and digital noise
g = np.zeros(int(SR * 0.4))
for k in range(7):
    i = int(k * SR * 0.055)
    L = int(SR * 0.03)
    f = rng.choice([180, 360, 720, 1440])
    seg = np.sign(np.sin(2 * np.pi * f * t(L / SR))) * 0.35 + rng.standard_normal(L) * 0.25
    g[i:i + L] += seg[: len(g) - i]
fx["glitch"] = onepole(g, 7000) * 1.2
# sparkle: quick rising bell partials
sp = np.zeros(int(SR * 0.9))
for k, f in enumerate([2093, 2637, 3136, 4186]):
    i = int(k * SR * 0.06)
    x = t(0.9 - k * 0.06)
    sp[i:i + len(x)] += np.sin(2 * np.pi * f * x) * np.exp(-x * 7) * 0.22
fx["sparkle"] = sp
bl = t(1.4)
fx["bell"] = (np.sin(2 * np.pi * 880 * bl) + 0.5 * np.sin(2 * np.pi * 2210 * bl) * np.exp(-bl * 3) + 0.3 * np.sin(2 * np.pi * 1320 * bl)) * np.exp(-bl * 3.2) * 0.35
tt = t(0.9)
fx["plane"] = bandnoise(0.9, 900, 3500, np.sin(np.pi * tt / 0.9) ** 2) * 1.4 + np.sin(2 * np.pi * np.cumsum(np.interp(tt, [0, 0.9], [500, 1200])) / SR) * np.sin(np.pi * tt / 0.9) * 0.08
tp = t(0.06)
fx["tap"] = (np.sin(2 * np.pi * 1800 * tp) * np.exp(-tp * 90) * 0.5 + onepole(rng.standard_normal(len(tp)), 5000) * np.exp(-tp * 120) * 0.4)
rb = t(1.2)
fx["rumble"] = onepole(rng.standard_normal(len(rb)), 140) * np.minimum(1, rb / 0.3) * np.exp(-np.maximum(rb - 0.4, 0) * 4) * 3.0

ARCH.mkdir(parents=True, exist_ok=True)
for k, x in fx.items():
    x = x / max(1e-6, np.max(np.abs(x))) * 0.8
    save(PUB / f"{k}.wav", x)
    shutil.copy(PUB / f"{k}.wav", ARCH / f"{k}.wav")
print("wrote", ", ".join(fx))
