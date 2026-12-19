#!/usr/bin/env python3
"""One-command setup for a DealDock team PC (Windows, macOS or Linux).

  python content-head/tools/setup.py            # checks, installs, creates folders
  python content-head/tools/setup.py --heavy    # also installs whisper, demucs and OCR (large downloads)
  python content-head/tools/setup.py --check    # only report what is missing, install nothing

What it does, in order:
  1. checks Node 20+, npm, Python 3.11+, ffmpeg and ffprobe
  2. npm ci in video-studio (exact versions from package-lock.json)
  3. pip install -r requirements.txt (and requirements-optional.txt with --heavy)
  4. copies skills and agents into .claude/ (git-ignored, copies not links) so chats opened here can use them
  5. python content-head/tools/folders.py init, then folders.py check
Safe to run again. It never deletes anything outside .claude/skills and .claude/agents.
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WIN = sys.platform == "win32"
problems: list[str] = []


def say(tag: str, msg: str) -> None:
    print(f"{tag:<8}{msg}", flush=True)


def version_of(cmd: list[str]) -> str | None:
    exe = shutil.which(cmd[0])
    if not exe:
        return None
    try:
        out = subprocess.run([exe, *cmd[1:]], capture_output=True, text=True, timeout=30)
    except Exception:
        return None
    return (out.stdout or out.stderr).strip().splitlines()[0] if (out.stdout or out.stderr).strip() else "?"


def check_tools() -> None:
    node = version_of(["node", "--version"])
    if not node:
        problems.append("Node.js is missing. Install Node 20 or newer from https://nodejs.org")
        say("MISSING", "node")
    else:
        major = int(node.lstrip("v").split(".")[0])
        if major < 20:
            problems.append(f"Node {node} is too old, need 20 or newer")
            say("OLD", f"node {node}")
        else:
            say("ok", f"node {node}")
    for name, args, hint in (("npm", ["npm", "--version"], "comes with Node.js"),
                             ("ffmpeg", ["ffmpeg", "-version"], "install from https://ffmpeg.org (Windows: winget install ffmpeg)"),
                             ("ffprobe", ["ffprobe", "-version"], "comes with ffmpeg")):
        v = version_of(args)
        if v:
            say("ok", f"{name} {v}")
        else:
            problems.append(f"{name} is missing ({hint})")
            say("MISSING", name)
    if sys.version_info < (3, 11):
        problems.append(f"Python {sys.version.split()[0]} is too old, need 3.11 or newer")
        say("OLD", f"python {sys.version.split()[0]}")
    else:
        say("ok", f"python {sys.version.split()[0]}")


def run(cmd: list[str], cwd: Path) -> bool:
    say("run", f"{' '.join(cmd)}   (in {cwd.relative_to(ROOT) if cwd != ROOT else '.'})")
    return subprocess.run(cmd, cwd=cwd, shell=WIN and cmd[0] == "npm").returncode == 0


def sync_dir(src: Path, dst: Path) -> None:
    if not src.is_dir():
        return
    dst.mkdir(parents=True, exist_ok=True)
    for item in sorted(src.iterdir()):
        target = dst / item.name
        if item.is_dir():
            if target.is_symlink():
                target.unlink()
            shutil.copytree(item, target, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__"))
        else:
            shutil.copy2(item, target)
    say("copied", f"{src.relative_to(ROOT)} -> {dst.relative_to(ROOT)}")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--heavy", action="store_true", help="also install whisper, demucs and OCR")
    ap.add_argument("--check", action="store_true", help="only report, install nothing")
    ap.add_argument("--skip-npm", action="store_true", help="skip npm ci (no video work on this PC)")
    args = ap.parse_args()

    print("DealDock content manager setup\n")
    check_tools()
    if args.check:
        return finish(check_only=True)
    if problems:
        print("\nFix the items above, then run this again.")
        return finish()

    if not args.skip_npm:
        lock = ROOT / "video-studio" / "package-lock.json"
        if not run(["npm", "ci" if lock.exists() else "install"], ROOT / "video-studio"):
            problems.append("npm ci failed in video-studio")
    pip = [sys.executable, "-m", "pip", "install", "-r", "requirements.txt"]
    if not run(pip, ROOT):
        problems.append("pip install -r requirements.txt failed")
    if args.heavy and not run([sys.executable, "-m", "pip", "install", "-r", "requirements-optional.txt"], ROOT):
        problems.append("pip install -r requirements-optional.txt failed (heavy extras)")

    sync_dir(ROOT / "content-head" / "skills", ROOT / ".claude" / "skills")
    sync_dir(ROOT / "content-head" / "agents", ROOT / ".claude" / "agents")
    sync_dir(ROOT / "skills" / "reg", ROOT / ".claude" / "skills" / "reg")
    sync_dir(ROOT / "skills" / "reg-carousel", ROOT / ".claude" / "skills" / "reg-carousel")

    folders = ROOT / "content-head" / "tools" / "folders.py"
    if not run([sys.executable, str(folders), "init"], ROOT):
        problems.append("folders.py init failed")
    if not run([sys.executable, str(folders), "check"], ROOT):
        problems.append("folders.py check reported problems")
    return finish()


def finish(check_only: bool = False) -> int:
    print()
    if problems:
        print("Setup is NOT complete:")
        for p in problems:
            print("  -", p)
        return 1
    if check_only:
        print("All required tools found. Run setup.py without --check to install.")
        return 0
    print("Setup complete. Start a new chat in this folder so the skills load.")
    print("Not installed by design: voice-over MP3s (the team records or supplies them) and any API keys.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
