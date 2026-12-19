"""Make a STAND-IN voice track (syllable-like tone bursts, not speech) so a video can be test-rendered
before the real voice-over MP3 exists. Never deliver a render made with it.

  python video-studio/tools/standin_voice.py video-assets/brand-deal-reply/voice.mp3 --seconds 66

Needs numpy and ffmpeg. The output is git-ignored with the other generated audio.
"""
import argparse
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("out")
ap.add_argument("--seconds", type=float, default=60)
a = ap.parse_args()
SR = 48000
rng = np.random.default_rng(3)
tt = np.arange(int(SR * a.seconds)) / SR
x = np.zeros_like(tt)
pos = 0.3
while pos < a.seconds - 0.5:
    n = int(rng.integers(3, 7))
    for _ in range(n):
        d = float(rng.uniform(0.12, 0.22))
        f0 = float(rng.uniform(110, 190))
        i, j = int(pos * SR), min(len(tt), int((pos + d) * SR))
        if j <= i:
            break
        s = (np.arange(j - i)) / SR
        env = np.sin(np.pi * s / d) ** 2
        x[i:j] += env * sum(np.sin(2 * np.pi * f0 * h * s) / h for h in range(1, 7)) * 0.2
        pos += d + 0.03
    pos += float(rng.uniform(0.3, 0.7))
x = x / max(1e-6, np.abs(x).max()) * 0.5
with tempfile.TemporaryDirectory() as tmp:
    w = Path(tmp) / "v.wav"
    with wave.open(str(w), "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(w), "-codec:a", "libmp3lame", "-q:a", "4", a.out], check=True)
print("wrote stand-in voice", a.out)
