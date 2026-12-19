#!/usr/bin/env python3
"""DealDock fixed folder layout: init, check, where, docs.

The layout lives in content-head/folders.json and is described for people in FOLDERS.md.
Standard library only.

  python content-head/tools/folders.py init                create the runtime folders (VIDEO/..., pieces, ...)
  python content-head/tools/folders.py check               0 problems = layout is in order (exit code 0)
  python content-head/tools/folders.py where edited --name "Brand Deal Reply"
  python content-head/tools/folders.py where code --slug brand-deal-reply [--create]
  python content-head/tools/folders.py docs                rewrite FOLDERS.md from folders.json

Set DEALDOCK_ROOT (or pass --root) to point at a checkout other than the one this file is in.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve()
DEFAULT_ROOT = HERE.parents[2]
MANIFEST_REL = "content-head/folders.json"
DOC_REL = "FOLDERS.md"


def load_manifest(root: Path) -> dict:
    path = root / MANIFEST_REL
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def resolve_root(arg: str | None) -> Path:
    if arg:
        return Path(arg).resolve()
    env = os.environ.get("DEALDOCK_ROOT")
    return Path(env).resolve() if env else DEFAULT_ROOT


def _entries(manifest: dict) -> dict[str, dict]:
    return {e["path"]: e for e in manifest["folders"]}


def render_docs(manifest: dict) -> str:
    out = [
        "# DealDock folder layout",
        "",
        "This repo serves DealDock only. The layout below is fixed. It is defined in `content-head/folders.json` "
        "and enforced by `python content-head/tools/folders.py check`.",
        "",
        "- **tracked**: committed to git.",
        "- **runtime**: created on each PC by `python content-head/tools/folders.py init` (setup runs it). Never committed.",
        "- **listed**: every direct sub-folder must appear in this file. **open**: any sub-folder is allowed.",
        "",
        "To add a folder: add it to `content-head/folders.json`, run `python content-head/tools/folders.py docs`, "
        "and commit both files together.",
        "",
        "| Folder | Kind | Sub-folders | What it holds |",
        "|---|---|---|---|",
    ]
    for e in manifest["folders"]:
        out.append(f"| `{e['path']}/` | {e['kind']} | {e['children']} | {e['purpose']} |")
    out += ["", "## Where each output goes", "",
            "Use `python content-head/tools/folders.py where <key> --slug <slug> --name \"<Video Name>\" --platform <p>`.",
            "", "| Key | Path |", "|---|---|"]
    for k, v in manifest["where"].items():
        out.append(f"| `{k}` | `{v}` |")
    out += ["", "## Files at the repo root", ""]
    out += [f"- `{f}`" for f in manifest.get("files_at_root", [])]
    return "\n".join(out) + "\n"


def cmd_init(root: Path, manifest: dict) -> int:
    made = 0
    for e in manifest["folders"]:
        p = root / e["path"]
        if e["kind"] == "runtime" and not p.is_dir():
            p.mkdir(parents=True, exist_ok=True)
            print(f"created {e['path']}/")
            made += 1
    print(f"init done: {made} folder(s) created")
    return 0


def check(root: Path, manifest: dict) -> list[str]:
    problems: list[str] = []
    entries = _entries(manifest)
    paths = list(entries)
    if len(paths) != len(set(paths)):
        problems.append("folders.json lists a path twice")
    ignore = set(manifest.get("ignore", []))

    for path, e in entries.items():
        if e["kind"] not in ("tracked", "runtime"):
            problems.append(f"{path}: kind must be tracked or runtime")
        if e["children"] not in ("listed", "open"):
            problems.append(f"{path}: children must be listed or open")
        parent = str(Path(path).parent).replace("\\", "/")
        if parent != "." and parent not in entries:
            problems.append(f"{path}: parent folder {parent} is not in folders.json")
        if not (root / path).is_dir():
            hint = "run `python content-head/tools/folders.py init`" if e["kind"] == "runtime" else "restore it from git"
            problems.append(f"{path}/ is missing ({hint})")

    def check_children(dir_rel: str) -> None:
        base = root / dir_rel if dir_rel else root
        if not base.is_dir():
            return
        for child in sorted(base.iterdir()):
            if not child.is_dir() or child.name in ignore or child.name.startswith("."):
                continue
            rel = f"{dir_rel}/{child.name}" if dir_rel else child.name
            if rel not in entries:
                problems.append(f"{rel}/ is not in folders.json (add it there and in FOLDERS.md, or remove it)")

    check_children("")
    for path, e in entries.items():
        if e["children"] == "listed":
            check_children(path)

    doc = root / DOC_REL
    if not doc.is_file():
        problems.append("FOLDERS.md is missing (run `python content-head/tools/folders.py docs`)")
    else:
        text = doc.read_text(encoding="utf-8")
        for path in paths:
            if f"`{path}/`" not in text:
                problems.append(f"FOLDERS.md does not mention {path}/ (run the `docs` command)")
    return problems


def cmd_check(root: Path, manifest: dict) -> int:
    problems = check(root, manifest)
    for p in problems:
        print(f"PROBLEM: {p}")
    print(f"{len(problems)} problems")
    return 1 if problems else 0


def where(key: str, root: Path | None = None, **values: str) -> str:
    """Repo-relative path for a where-key, e.g. where("edited", name="Brand Deal Reply")."""
    manifest = load_manifest(root or resolve_root(None))
    template = manifest["where"][key]
    rel = template.format(**values)
    if ".." in Path(rel).parts:
        raise ValueError("a value must not contain '..'")
    return rel


def cmd_where(root: Path, manifest: dict, key: str, values: dict[str, str | None], create: bool) -> int:
    where = manifest["where"]
    if key not in where:
        print(f"unknown key '{key}'. Keys: {', '.join(where)}", file=sys.stderr)
        return 2
    template = where[key]
    needed = re.findall(r"{(\w+)}", template)
    missing = [n for n in needed if not values.get(n)]
    if missing:
        print(f"'{key}' needs " + " ".join(f"--{m}" for m in missing), file=sys.stderr)
        return 2
    rel = template.format(**{n: values[n] for n in needed})
    if ".." in Path(rel).parts:
        print("a value must not contain '..'", file=sys.stderr)
        return 2
    target = (root / rel)
    if create:
        target.mkdir(parents=True, exist_ok=True)
    print(target)
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", help="repo root (default: the checkout this file is in, or DEALDOCK_ROOT)")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("init")
    sub.add_parser("check")
    sub.add_parser("docs")
    w = sub.add_parser("where")
    w.add_argument("key")
    w.add_argument("--slug")
    w.add_argument("--name")
    w.add_argument("--platform")
    w.add_argument("--create", action="store_true")
    args = ap.parse_args(argv)

    root = resolve_root(args.root)
    manifest = load_manifest(root)
    if args.cmd == "init":
        return cmd_init(root, manifest)
    if args.cmd == "check":
        return cmd_check(root, manifest)
    if args.cmd == "docs":
        (root / DOC_REL).write_text(render_docs(manifest), encoding="utf-8")
        print(f"wrote {DOC_REL}")
        return 0
    return cmd_where(root, manifest, args.key,
                     {"slug": args.slug, "name": args.name, "platform": args.platform}, args.create)


if __name__ == "__main__":
    sys.exit(main())
