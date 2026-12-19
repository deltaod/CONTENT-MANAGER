"""Original synthesized sound effects for DealDock videos. No recorded or third-party audio, so there is no licence to track.

The DealDock videos ask for these file names through staticFile("<slug>/sfx/<name>"). Run it once per video:

  python video-studio/tools/sfx_lib.py --out video-assets/brand-deal-reply/sfx
  python video-studio/tools/sfx_lib.py --out video-assets/how-a-brand-deal-works/sfx

Writes whoosh, click, chime, riser, shutter (wav) and impact, impact-cine, click-camera, swoosh-quick,
transition-snap, transition-soft, whoosh-fast (mp3, encoded with ffmpeg). Needs numpy and ffmpeg.
The cartoon effects (pop, boing, ding...) come from video-code/videos/brand-deal-reply/tools/make_audio.py.
"""
from __future__ import annotations

import argparse
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 48000
RNG = np.random.default_rng(21)


def t(sec: float) -> np.ndarray:
    return np.arange(int(SR * sec)) / SR


def env(sec: float, attack: float = 0.004, decay: float = 8.0) -> np.ndarray:
    tt = t(sec)
    return np.minimum(1, tt / attack) * np.exp(-tt * decay)


def lowpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def highpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    return x - lowpass(x, cutoff)


def sweep(f0: float, f1: float, sec: float) -> np.ndarray:
    tt = t(sec)
    f = f0 * (f1 / f0) ** (tt / sec)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def noise(sec: float) -> np.ndarray:
    return RNG.standard_normal(int(SR * sec))


def whoosh(sec: float = 0.7, f0: float = 300, f1: float = 4000, peak: float = 0.45) -> np.ndarray:
    tt = t(sec)
    shape = np.sin(np.pi * np.clip(tt / sec, 0, 1)) ** 1.5
    band = highpass(lowpass(noise(sec), f1), f0)
    return band * shape * 1.6 * (peak / 0.45) * 0.45


def click() -> np.ndarray:
    return highpass(noise(0.03), 1500) * env(0.03, 0.0005, 150) * 0.7


def chime() -> np.ndarray:
    tt = t(1.4)
    return (np.sin(2 * np.pi * 1046.5 * tt) * np.exp(-tt * 3.2)
            + 0.55 * np.sin(2 * np.pi * 1568 * tt) * np.exp(-tt * 4.2)
            + 0.25 * np.sin(2 * np.pi * 2093 * tt) * np.exp(-tt * 6)) * 0.4


def riser(sec: float = 1.6) -> np.ndarray:
    tt = t(sec)
    n = highpass(lowpass(noise(sec), 6000), 400)
    return (n * (tt / sec) ** 2 * 0.5 + sweep(200, 1800, sec) * (tt / sec) ** 2 * 0.3)


def shutter() -> np.ndarray:
    a = highpass(noise(0.025), 2500) * env(0.025, 0.0004, 160)
    b = highpass(noise(0.04), 1800) * env(0.04, 0.0004, 100)
    out = np.zeros(int(SR * 0.14))
    out[: len(a)] += a * 0.8
    off = int(SR * 0.07)
    out[off: off + len(b)] += b * 0.6
    return out


def impact(sec: float = 1.1, deep: bool = False) -> np.ndarray:
    tt = t(sec)
    f_end = 38 if deep else 48
    body = np.sin(2 * np.pi * np.cumsum(np.interp(tt, [0, 0.4 if deep else 0.25], [130, f_end])) / SR) * np.exp(-tt * (3.2 if deep else 5))
    hit = lowpass(noise(sec), 1500) * np.exp(-tt * 25) * 0.6
    tail = lowpass(noise(sec), 400) * np.exp(-tt * 3) * 0.25
    return np.tanh(1.4 * (body * 0.9 + hit + tail)) * 0.8


def click_camera() -> np.ndarray:
    return np.concatenate([shutter(), np.zeros(int(SR * 0.05)), click() * 0.6])


def swoosh_quick() -> np.ndarray:
    return whoosh(0.3, 500, 6000)


def transition_snap() -> np.ndarray:
    return whoosh(0.22, 800, 7000) + np.pad(click(), (int(SR * 0.19), 0))[: int(SR * 0.22)] * 0.8


def transition_soft() -> np.ndarray:
    return whoosh(0.9, 200, 2500, 0.3) * 0.7


def whoosh_fast() -> np.ndarray:
    return whoosh(0.35, 400, 7500)


WAV = {"whoosh": lambda: whoosh(), "click": click, "chime": chime, "riser": riser, "shutter": shutter}
MP3 = {"impact": impact, "impact-cine": lambda: impact(1.8, True), "click-camera": click_camera,
       "swoosh-quick": swoosh_quick, "transition-snap": transition_snap,
       "transition-soft": transition_soft, "whoosh-fast": whoosh_fast}


def write_wav(path: Path, x: np.ndarray) -> None:
    x = np.clip(x, -1, 1)
    data = np.stack([x, x], 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((data * 32767).astype(np.int16).tobytes())


def build(out: Path) -> list[str]:
    out.mkdir(parents=True, exist_ok=True)
    made = []
    for name, fn in WAV.items():
        write_wav(out / f"{name}.wav", fn())
        made.append(f"{name}.wav")
    with tempfile.TemporaryDirectory() as tmp:
        for name, fn in MP3.items():
            src = Path(tmp) / f"{name}.wav"
            write_wav(src, fn())
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-codec:a", "libmp3lame", "-q:a", "3",
                            str(out / f"{name}.mp3")], check=True)
            made.append(f"{name}.mp3")
    return made


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", required=True, help="folder to write into, for example video-assets/<slug>/sfx")
    args = ap.parse_args()
    made = build(Path(args.out))
    print(f"wrote {len(made)} effects to {args.out}: " + ", ".join(made))


if __name__ == "__main__":
    main()
