#!/usr/bin/env python3
"""Render, master and sound-check a DealDock video from the in-repo video-studio.

  python content-head/tools/render_video.py DealDockBrandDealReply --name "Brand Deal Reply" --version v7
  python content-head/tools/render_video.py DealDockBrandDealReply --frames 0-90 --no-master   # quick preview

Steps: remotion render (1080x1920, H.264) into video-studio/out/<id>/ -> two-pass loudnorm to -14 LUFS / -2 dBTP
-> mp4 in VIDEO/DealDock/<name>/4 Edited Video/ (folders.py where edited) -> sound_check.py (any FAIL = fix it).
List composition ids: cd video-studio && npx remotion compositions src/index.ts
Set REMOTION_BROWSER_EXECUTABLE to use an existing Chrome/Chromium instead of the one Remotion downloads.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STUDIO = ROOT / "video-studio"
sys.path.insert(0, str(Path(__file__).resolve().parent))
import folders  # noqa: E402


def run(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    print("$", " ".join(str(c) for c in cmd), flush=True)
    return subprocess.run(cmd, **kw)


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def master(raw: Path, final: Path) -> None:
    probe = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(raw), "-af",
                            "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", probe.stderr)
    if not m:
        raise SystemExit("loudness measurement failed (does the render have an audio track?)\n" + probe.stderr[-800:])
    j = json.loads(m.group(0))
    flt = (f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
           f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,"
           "aresample=192000,alimiter=limit=0.708:attack=1:release=60:level=disabled,aresample=48000")
    final.parent.mkdir(parents=True, exist_ok=True)
    r = run(["ffmpeg", "-y", "-v", "error", "-i", str(raw), "-vf", "scale=in_range=full:out_range=tv,format=yuv420p",
             "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-color_range", "tv", "-af", flt,
             "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(final)])
    if r.returncode:
        raise SystemExit("mastering failed")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("composition", help="composition id, e.g. DealDockBrandDealReply")
    ap.add_argument("--name", help='hand-off folder name, e.g. "Brand Deal Reply" (default: composition id)')
    ap.add_argument("--version", default="v1", help="export suffix, never reuses an existing file")
    ap.add_argument("--frames", help="render only these frames, e.g. 0-90 (preview)")
    ap.add_argument("--no-master", action="store_true", help="skip loudness mastering and the delivery copy")
    ap.add_argument("--no-sound-check", action="store_true")
    ap.add_argument("--vo", help="voice-over file for sound_check.py (default: none)")
    ap.add_argument("--music", help="music file for sound_check.py")
    ap.add_argument("--sfx", help="sfx file or folder for sound_check.py")
    ap.add_argument("--platform", default="instagram")
    args = ap.parse_args()

    name = args.name or args.composition
    stem = f"DealDock-{slug(name)}-{args.version}"
    out_dir = ROOT / folders.where("render", slug=slug(name))
    out_dir.mkdir(parents=True, exist_ok=True)
    raw = out_dir / f"{stem}-raw.mp4"
    cmd = ["npx", "remotion", "render", "src/index.ts", args.composition, str(raw), "--codec=h264",
           "--pixel-format=yuv420p", "--image-format=jpeg", "--jpeg-quality=92", "--crf=18", "--audio-codec=aac"]
    if args.frames:
        cmd.append(f"--frames={args.frames}")
    if run(cmd, cwd=STUDIO, shell=sys.platform == "win32").returncode:
        print("render failed", file=sys.stderr)
        return 1
    final = raw
    if not args.no_master:
        final = ROOT / folders.where("edited", name=name) / f"{stem}.mp4"
        if final.exists():
            print(f"{final.name} already exists. Use a new --version so approved versions are kept.", file=sys.stderr)
            return 1
        master(raw, final)
    print("video:", final)
    if args.no_sound_check:
        return 0
    sc = [sys.executable, str(ROOT / "content-head" / "tools" / "sound_check.py"), str(final), "--platform", args.platform]
    for flag, val in (("--vo", args.vo), ("--music", args.music), ("--sfx", args.sfx)):
        if val:
            sc += [flag, val]
    r = run(sc)
    if r.returncode:
        print("SOUND CHECK FAILED: fix every FAIL before delivering.", file=sys.stderr)
    return r.returncode


if __name__ == "__main__":
    sys.exit(main())
