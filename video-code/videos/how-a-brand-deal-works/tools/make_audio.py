"""Sound effects and a soft music bed for "How a brand deal works". All original, synthesized.

  python video-code/videos/how-a-brand-deal-works/tools/make_audio.py

Writes video-assets/how-a-brand-deal-works/sfx/* and music-tonight.mp3 (warm pad, no beat, about 60 s).
The voice-over (voice.mp3) is supplied by the team and is not made here. Needs numpy and ffmpeg.
"""
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[4]
PUB = ROOT / "video-assets" / "how-a-brand-deal-works"
sys.path.insert(0, str(ROOT / "video-studio" / "tools"))
import sfx_lib  # noqa: E402

SR = 48000
DUR = 60.0
BPM = 84
chords = [(220.0, 277.18, 329.63), (174.61, 220.0, 261.63), (196.0, 246.94, 293.66), (164.81, 207.65, 246.94)]
tt = np.arange(int(SR * DUR)) / SR
bar = 60 / BPM * 4
mix = np.zeros_like(tt)
for i in range(int(DUR / bar) + 1):
    s, e = int(i * bar * SR), min(len(tt), int((i + 1) * bar * SR))
    if s >= len(tt):
        break
    seg = tt[s:e] - tt[s]
    swell = np.minimum(1, seg / 0.6) * np.minimum(1, (bar - seg) / 0.6)
    for f in chords[i % 4]:
        mix[s:e] += np.sin(2 * np.pi * f * seg) * 0.12 * swell + np.sin(2 * np.pi * f * 2.003 * seg) * 0.03 * swell
    mix[s:e] += np.sin(2 * np.pi * chords[i % 4][0] / 2 * seg) * 0.16 * swell
mix *= np.minimum(1, tt / 1.5) * np.minimum(1, (DUR - tt) / 2.5)
mix = np.clip(mix / max(1e-6, np.abs(mix).max()) * 0.6, -1, 1)
PUB.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    w = Path(tmp) / "m.wav"
    with wave.open(str(w), "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((np.stack([mix, mix], 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(w), "-codec:a", "libmp3lame", "-q:a", "3", str(PUB / "music-tonight.mp3")], check=True)
made = sfx_lib.build(PUB / "sfx")
print("wrote music-tonight.mp3 and", len(made), "effects to", PUB)
