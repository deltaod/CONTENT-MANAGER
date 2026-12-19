"""Create, check and explain the DealDock content manager's folder layout.

The layout lives in content-head/folders.json; FOLDERS.md is the human map.

    python content-head/tools/folders.py init           create every missing folder (run once after install)
    python content-head/tools/folders.py check          folder hygiene report; exit code 1 if there are problems
    python content-head/tools/folders.py where [kind]   where an output goes (no kind: list every kind)
    python content-head/tools/folders.py map            every folder and what it is for

Options: --root <path> (default: this repo), --dry-run (init only), --json (check only).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

DEFAULT_ROOT = Path(__file__).resolve().parents[2]
SPEC_PATH = Path("content-head") / "folders.json"
LOCAL_IGNORE_LINE = "VIDEO/"


def load_spec(root: Path) -> dict:
    return json.loads((root / SPEC_PATH).read_text(encoding="utf-8"))


def repo_files(root: Path) -> list[str]:
    """Tracked plus untracked-but-not-ignored files, relative with forward slashes."""
    try:
        out = subprocess.run(
            ["git", "-C", str(root), "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
            capture_output=True, check=True,
        ).stdout.decode("utf-8", "replace")
        files = sorted({f for f in out.split("\0") if f and (root / f).is_file()})
        if files:
            return files
    except (OSError, subprocess.CalledProcessError):
        pass
    files = []
    for dirpath, dirnames, filenames in os.walk(root):
        rel = Path(dirpath).relative_to(root).as_posix()
        dirnames[:] = [d for d in dirnames if d not in (".git", "node_modules", "__pycache__")]
        for f in filenames:
            files.append(f if rel == "." else f"{rel}/{f}")
    return sorted(f for f in files if not f.startswith("VIDEO/"))


def children(files: list[str], folder: str) -> tuple[set[str], set[str]]:
    """Direct child files and folders of `folder` ("" for the root), seen through the file list."""
    prefix = "" if not folder else folder.rstrip("/") + "/"
    kid_files, kid_dirs = set(), set()
    for f in files:
        if not f.startswith(prefix):
            continue
        rest = f[len(prefix):]
        head, sep, _ = rest.partition("/")
        (kid_dirs if sep else kid_files).add(head)
    return kid_files, kid_dirs


def matches(name: str, patterns: list[str]) -> bool:
    for p in patterns:
        if p.startswith("^"):
            if re.search(p, name):
                return True
        elif name == p:
            return True
    return False


def init(root: Path, dry_run: bool = False) -> list[str]:
    spec = load_spec(root)
    done = []
    for entry in spec["folders"]:
        path = root / entry["path"]
        if not path.is_dir():
            done.append(f"create {entry['path']}/")
            if not dry_run:
                path.mkdir(parents=True, exist_ok=True)
        if not entry.get("local") and path.is_dir() and not any(path.iterdir()):
            done.append(f"add {entry['path']}/.gitkeep (so git keeps the empty folder)")
            if not dry_run:
                (path / ".gitkeep").write_text("", encoding="utf-8")
    gi = root / ".gitignore"
    lines = gi.read_text(encoding="utf-8").splitlines() if gi.exists() else []
    if LOCAL_IGNORE_LINE not in [l.strip() for l in lines]:
        done.append(f"add {LOCAL_IGNORE_LINE} to .gitignore (the team's local work area)")
        if not dry_run:
            with gi.open("a", encoding="utf-8") as fh:
                fh.write(("" if not lines or lines[-1] == "" else "\n") +
                         "# Team's local work area (created by folders.py init)\n" + LOCAL_IGNORE_LINE + "\n")
    return done


def check(root: Path) -> dict:
    spec = load_spec(root)
    problems: list[str] = []
    notes: list[str] = []
    files = repo_files(root)
    folders = {e["path"]: e for e in spec["folders"]}
    dated = re.compile(spec["dated_name"])
    junk_names = set(spec.get("junk_names", []))
    junk_patterns = [re.compile(p) for p in spec.get("junk_patterns", [])]

    # 1. Every folder in the layout exists.
    for path, entry in folders.items():
        if not (root / path).is_dir():
            where = "local work area" if entry.get("local") else "repo"
            problems.append(f"missing folder ({where}): {path}/  -> run: python content-head/tools/folders.py init")

    # 2. Nothing loose or unknown at the top level.
    top_files, top_dirs = children(files, "")
    allowed_top = {p for p in folders if "/" not in p}
    for f in sorted(top_files - set(spec["root_files"])):
        problems.append(f"loose file at the repo root: {f}  -> move it into the folder it belongs to (see FOLDERS.md)")
    for d in sorted(top_dirs - allowed_top):
        problems.append(f"unknown top-level folder: {d}/  -> move its files into an existing folder, or add it to folders.json and FOLDERS.md")

    # 3. Strict folders hold only what the layout allows.
    video_slugs = children(files, "video-code/videos")[1]
    for path, entry in folders.items():
        if not entry.get("strict") or entry.get("local"):
            continue
        kid_files, kid_dirs = children(files, path)
        known_dirs = {p.split("/")[-1] for p in folders if p.rsplit("/", 1)[0] == path and "/" in p}
        allow = entry.get("allow", [])
        allow_dirs = entry.get("allow_dirs", [])
        for name in sorted(kid_files):
            if name == ".gitkeep" or name in entry.get("files", []) or matches(name, allow):
                continue
            if entry.get("dated") and dated.match(name):
                continue
            problems.append(f"unexpected file in {path}/: {name}  -> " + (
                "name it YYYY-MM-DD_<slug>" if entry.get("dated") else "move it to the right folder (see FOLDERS.md)"))
        for name in sorted(kid_dirs):
            if name in known_dirs or matches(name, allow_dirs) or matches(name, allow):
                pass
            elif entry.get("dated") and dated.match(name):
                pass
            else:
                problems.append(f"unexpected folder in {path}/: {name}/  -> " + (
                    "name it YYYY-MM-DD_<slug>" if entry.get("dated") else "move it, or add it to folders.json and FOLDERS.md"))
                continue
            if entry.get("skill_dirs") and not (root / path / name / "SKILL.md").is_file():
                problems.append(f"skill folder without SKILL.md: {path}/{name}/")
            if entry.get("match_videos") and name != "character" and name not in video_slugs:
                notes.append(f"{path}/{name}/ has no matching video-code/videos/{name}/")

    # 4. Junk files.
    for f in files:
        name = f.rsplit("/", 1)[-1]
        if name in junk_names or any(p.search(name) for p in junk_patterns):
            problems.append(f"junk or copy file: {f}  -> delete it, or rename it properly")

    # 5. Very large files and duplicate copies.
    big = spec.get("large_file_mb", 15) * 1024 * 1024
    dup_min = spec.get("duplicate_min_kb", 256) * 1024
    by_hash: dict[str, list[str]] = {}
    for f in files:
        size = (root / f).stat().st_size
        if size >= big:
            notes.append(f"large file ({size / 1048576:.1f} MB): {f}")
        if size >= dup_min:
            h = hashlib.sha1((root / f).read_bytes()).hexdigest()
            by_hash.setdefault(h, []).append(f)
    for group in by_hash.values():
        if len(group) > 1:
            notes.append("duplicate copies: " + ", ".join(group) + "  -> keep one master and point to it")

    # 6. The local work area is ignored by git, and its inbox is sorted.
    gi = root / ".gitignore"
    if LOCAL_IGNORE_LINE not in [l.strip() for l in (gi.read_text(encoding="utf-8").splitlines() if gi.exists() else [])]:
        problems.append(f".gitignore does not list {LOCAL_IGNORE_LINE}  -> run: python content-head/tools/folders.py init")
    inbox = root / "VIDEO" / "_Inbox"
    if inbox.is_dir() and any(inbox.iterdir()):
        notes.append(f"VIDEO/_Inbox has {sum(1 for _ in inbox.iterdir())} unsorted item(s)  -> sort them into their folders")

    # 7. FOLDERS.md lists every folder.
    fm = root / "FOLDERS.md"
    text = fm.read_text(encoding="utf-8") if fm.exists() else ""
    for path in folders:
        if f"`{path}/`" not in text:
            problems.append(f"FOLDERS.md does not list `{path}/`  -> add it to the map")

    return {"problems": problems, "notes": notes, "files_checked": len(files)}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=["init", "check", "where", "map"])
    ap.add_argument("kind", nargs="?")
    ap.add_argument("--root", type=Path, default=DEFAULT_ROOT)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)
    root = a.root.resolve()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    if a.command == "init":
        done = init(root, a.dry_run)
        print("\n".join(done) if done else "All folders are already in place.")
        return 0
    if a.command == "check":
        r = check(root)
        if a.json:
            print(json.dumps(r, indent=2))
        else:
            print(f"Folder check: {len(r['problems'])} problem(s), {len(r['notes'])} note(s), {r['files_checked']} files.")
            for p in r["problems"]:
                print("  PROBLEM  " + p)
            for n in r["notes"]:
                print("  note     " + n)
        return 1 if r["problems"] else 0
    spec = load_spec(root)
    if a.command == "where":
        places = spec["places"]
        if a.kind:
            if a.kind not in places:
                print(f"Unknown kind '{a.kind}'. Kinds: {', '.join(places)}")
                return 1
            print(places[a.kind])
        else:
            for k, v in places.items():
                print(f"{k:18} {v}")
        return 0
    for e in spec["folders"]:
        print(f"{e['path'] + '/':55} {'(local) ' if e.get('local') else ''}{e['purpose']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
