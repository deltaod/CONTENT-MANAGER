"""Audio assets for the DealDock brand deal reel. Running this file also runs make_music_soft.py and make_sfx_v2.py, so it makes everything the video asks for.
- voice-env.json: mouth opening per video frame (30 fps) from the Priya voiceover, for lip sync
- sfx/*.wav: original synthesized cartoon effects (pop, boing, ding, scratch, buzzer, wah, thud, cricket, tick)
- music.wav: original synthesized upbeat bed, 112 BPM, about 66 s
The shared effects (whoosh, click, chime, riser, shutter, impact) come from video-studio/tools/sfx_lib.py, also synthesized.
Run with python (needs numpy and ffmpeg). Output goes to video-assets/brand-deal-reply/.
"""
import json
import shutil
import subprocess
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent.parent
ROOT = HERE.parents[2]  # repo root
PUB = ROOT / "video-assets" / "brand-deal-reply"
import sys
sys.path.insert(0, str(ROOT / "video-studio" / "tools"))
import sfx_lib  # noqa: E402

(PUB / "sfx").mkdir(parents=True, exist_ok=True)
SR = 48000
rng = np.random.default_rng(7)


def save(path, x, stereo=True):
    x = np.clip(x, -1, 1)
    data = np.stack([x, x], 1) if stereo else x
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2 if stereo else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((data * 32767).astype(np.int16).tobytes())


def t(sec):
    return np.arange(int(SR * sec)) / SR


def env(sec, attack=0.004, decay=8.0):
    tt = t(sec)
    return np.minimum(1, tt / attack) * np.exp(-tt * decay)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def sweep(f0, f1, sec):
    tt = t(sec)
    f = f0 * (f1 / f0) ** (tt / sec)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


# ---- voice envelope for lip sync -------------------------------------------
# The voice-over MP3 is supplied by the team (never generated here). Put it at
# video-assets/brand-deal-reply/voice.mp3 (or pass --voice). Skipped when absent.
voice = Path(sys.argv[sys.argv.index("--voice") + 1]) if "--voice" in sys.argv else PUB / "voice.mp3"
if voice.exists():
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(voice), "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], capture_output=True, check=True).stdout
    v = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    hop = SR // 30
    rms = np.array([np.sqrt(np.mean(v[i:i + hop] ** 2)) for i in range(0, len(v), hop)])
    db = 20 * np.log10(np.maximum(rms, 1e-5))
    open_ = np.clip((db + 42) / 26, 0, 1)
    smooth = np.convolve(open_, [0.25, 0.5, 0.25], mode="same")
    (PUB / "voice-env.json").write_text(json.dumps([round(float(x), 3) for x in smooth]))
    shutil.copy(PUB / "voice-env.json", HERE / "notes" / "voice-env.json")
    if voice.resolve() != (PUB / "voice.mp3").resolve():
        shutil.copy(voice, PUB / "voice.mp3")
else:
    smooth = []
    print("no voice file at", voice, "- skipped voice-env.json")

# ---- synthesized effects ----------------------------------------------------
fx = {}
fx["pop"] = sweep(500, 1400, 0.09) * env(0.09, 0.002, 30) * 0.8
fx["pop-low"] = sweep(260, 700, 0.12) * env(0.12, 0.002, 22) * 0.8
tb = t(0.7)
fx["boing"] = np.sin(2 * np.pi * np.cumsum(220 + 90 * np.sin(2 * np.pi * 14 * tb) * np.exp(-tb * 4)) / SR) * env(0.7, 0.003, 4.5) * 0.7
ding = t(1.2)
fx["ding"] = (np.sin(2 * np.pi * 1318 * ding) * np.exp(-ding * 4) + 0.6 * np.sin(2 * np.pi * 1760 * ding) * np.exp(-np.maximum(ding - 0.12, 0) * 4) * (ding > 0.12)) * 0.45
n = rng.standard_normal(int(SR * 0.42))
sc = np.sin(2 * np.pi * np.cumsum(np.interp(t(0.42), [0, 0.15, 0.42], [200, 2400, 300])) / SR)
fx["scratch"] = lowpass(n * 0.6 + sc * 0.5, 3500) * env(0.42, 0.005, 3) * 1.4
bz = t(0.45)
fx["buzzer"] = lowpass(np.sign(np.sin(2 * np.pi * 150 * bz)) * 0.5 + np.sign(np.sin(2 * np.pi * 153 * bz)) * 0.5, 1800) * np.minimum(1, bz / 0.01) * (bz < 0.42) * 0.5
notes = [392, 370, 349, 311]
wah = np.concatenate([lowpass(((2 * ((t(0.32 if i < 3 else 0.9) * f) % 1) - 1) * (1 + 0.2 * np.sin(2 * np.pi * 5 * t(0.32 if i < 3 else 0.9)))), 900 + 500 * np.sin(np.pi * i / 3)) * env(0.32 if i < 3 else 0.9, 0.03, 2.5 if i < 3 else 1.6) for i, f in enumerate(notes)])
fx["sad-wah"] = wah * 0.5
th = t(0.5)
fx["thud"] = (np.sin(2 * np.pi * np.cumsum(np.interp(th, [0, 0.5], [120, 45])) / SR) * np.exp(-th * 9) + lowpass(rng.standard_normal(len(th)), 900) * np.exp(-th * 30) * 0.5) * 0.9
cr = t(1.6)
chirp = np.sin(2 * np.pi * 4300 * cr) * (np.sin(2 * np.pi * 28 * cr) > 0.3) * ((cr % 0.4) < 0.22)
fx["cricket"] = chirp * 0.18
fx["tick"] = lowpass(rng.standard_normal(int(SR * 0.03)), 6000) * env(0.03, 0.0005, 160) * 0.6
fx["stamp"] = fx["thud"] * 0.9 + np.concatenate([lowpass(rng.standard_normal(int(SR * 0.08)), 4000) * env(0.08, 0.001, 50) * 0.5, np.zeros(len(fx["thud"]) - int(SR * 0.08))])
for k, x in fx.items():
    save(PUB / "sfx" / f"{k}.wav", x)

sfx_lib.build(PUB / "sfx")

# ---- original music bed, 112 BPM --------------------------------------------
BPM = 112
beat = 60 / BPM
dur = 66.0
N = int(SR * dur)
mix = np.zeros(N)


def add(x, at, gain=1.0):
    i = int(at * SR)
    j = min(N, i + len(x))
    if i < N:
        mix[i:j] += x[: j - i] * gain


kick = np.sin(2 * np.pi * np.cumsum(np.interp(t(0.35), [0, 0.08, 0.35], [140, 55, 42])) / SR) * np.exp(-t(0.35) * 9)
hat = lowpass(rng.standard_normal(int(SR * 0.05)), 12000)
hat = (hat - lowpass(hat, 6000)) * env(0.05, 0.001, 70)
clap = lowpass(rng.standard_normal(int(SR * 0.18)), 5000) * env(0.18, 0.002, 22)
chords = [[261.6, 329.6, 392.0], [196.0, 246.9, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 349.2]]
bass = [65.4, 49.0, 55.0, 43.7]
pl = t(beat * 0.5)
beats = int(dur / beat)
for b in range(beats):
    at = b * beat
    bar = (b // 4) % 4
    add(kick, at, 0.9)
    add(hat, at + beat / 2, 0.35)
    if b % 4 in (1, 3):
        add(clap, at, 0.45)
    for s in (0, 0.5):
        tone = sum(np.sin(2 * np.pi * f * 2 * pl) for f in chords[bar]) / 3
        add(tone * np.exp(-pl * 10), at + s * beat, 0.22)
    bt = t(beat * 0.9)
    add(np.tanh(2 * np.sin(2 * np.pi * bass[bar] * bt)) * np.exp(-bt * 3), at, 0.35)
mix = lowpass(mix, 9000)
mix *= 0.6 / np.max(np.abs(mix))
fade = np.ones(N)
fade[: SR // 2] = np.linspace(0, 1, SR // 2)
fade[-SR * 2:] = np.linspace(1, 0, SR * 2)
save(PUB / "music.wav", mix * fade)
print("voice frames", len(smooth), "| sfx", len(list((PUB / 'sfx').iterdir())), "| music", dur, "s")

# ---- the other two audio tools, so one command makes everything the composition asks for ----
import runpy  # noqa: E402

for extra in ("make_music_soft.py", "make_sfx_v2.py"):
    runpy.run_path(str(Path(__file__).resolve().parent / extra), run_name="__main__")
