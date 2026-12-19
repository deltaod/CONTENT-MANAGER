#!/usr/bin/env python
"""Platform spec check for a finished piece.

  python spec_check.py <piece_dir | publish_dir | file.md> --platform instagram|threads|x|linkedin [--thread]

instagram: slide PNG/JPG at 1080x1350 or 1080x1080 (all the same size), 1-20 slides, caption <= 2200 chars, <= 30 hashtags
threads:   text <= 500 chars (image optional)
x:         text <= 280 chars per post (URLs count 23); with --thread each part (split by a line of --- or 1/ 2/ numbering) <= 280
linkedin:  text <= 3000 chars; slide images 1080x1350 or 1080x1080 (PDF carousel pages), <= 300 pages
Text comes from the '## Post text' block of post-pack-<platform>.md, else post.md. Exit 1 on any FAIL.
"""
import os, re, sys

LIMITS = {"threads": 500, "x": 280, "linkedin": 3000, "instagram": 2200}
SIZES = {(1080, 1350), (1080, 1080)}
IMG = re.compile(r"^slide[-_]?\d+\.(png|jpe?g|webp)$", re.I)


def find_dirs(t):
    if os.path.isfile(t):
        return [os.path.dirname(t)]
    ds = [t]
    pub = os.path.join(t, "publish")
    if os.path.isdir(pub):
        ds.append(pub)
    return ds


def get_text(target, platform):
    cands = []
    if os.path.isfile(target):
        cands.append(target)
    for d in find_dirs(target):
        cands += [os.path.join(d, f"post-pack-{platform}.md"), os.path.join(d, "post.md")]
    for p in cands:
        if os.path.isfile(p):
            s = open(p, encoding="utf-8", errors="replace").read()
            m = re.search(r"##\s*Post text[^\n]*\n(.*?)(?=\n##\s|\Z)", s, re.S | re.I)
            body = m.group(1) if m else (s if p.endswith("post.md") or os.path.isfile(target) else "")
            body = re.sub(r"```[a-z]*\n?", "", body).strip()
            if body:
                return body, p
    return None, None


def x_len(s):
    return len(re.sub(r"https?://\S+", "x" * 23, s))


def check_images(target, platform, res):
    slides = []
    for d in find_dirs(target):
        for fn in sorted(os.listdir(d)):
            if IMG.match(fn):
                slides.append(os.path.join(d, fn))
        if slides:
            break
    if not slides:
        if platform in ("instagram",):
            res.append(("FAIL", "no slide-NN.png images found"))
        else:
            res.append(("INFO", "no slide images (text-only is fine here)"))
        return
    try:
        from PIL import Image
    except Exception:
        res.append(("WARN", "Pillow not installed; cannot read image sizes"))
        return
    max_n = 20 if platform == "instagram" else 300
    if len(slides) > max_n:
        res.append(("FAIL", f"{len(slides)} slides; max {max_n}"))
    sizes = {}
    for p in slides:
        with Image.open(p) as im:
            sizes.setdefault(im.size, []).append(os.path.basename(p))
    for sz, names in sizes.items():
        if sz not in SIZES:
            res.append(("FAIL", f"{sz[0]}x{sz[1]} is not 1080x1350 or 1080x1080: {', '.join(names[:4])}{'...' if len(names) > 4 else ''}"))
    if len(sizes) > 1:
        res.append(("FAIL", "slides are not all the same size: " + ", ".join(f"{s[0]}x{s[1]} x{len(n)}" for s, n in sizes.items())))
    if not any(r[0] == "FAIL" for r in res):
        sz = next(iter(sizes))
        res.append(("OK", f"{len(slides)} slide(s), all {sz[0]}x{sz[1]}"))


def main(a):
    if not a or a[0] in ("-h", "--help") or "--platform" not in a:
        print(__doc__)
        return 2
    target = os.path.abspath(a[0])
    platform = a[a.index("--platform") + 1].lower()
    thread = "--thread" in a
    if platform not in LIMITS:
        print(f"FAIL: unknown platform {platform}")
        return 1
    if not os.path.exists(target):
        print(f"FAIL: not found: {target}")
        return 1
    res = []
    if platform in ("instagram", "linkedin"):
        check_images(target, platform, res)
    text, src = get_text(target, platform)
    if text is None:
        res.append(("WARN" if platform in ("instagram", "linkedin") else "FAIL", "no post text found (post-pack-<platform>.md '## Post text' or post.md)"))
    else:
        name = os.path.basename(src)
        if platform == "x":
            parts = [text]
            if thread:
                parts = [p.strip() for p in re.split(r"\n\s*---+\s*\n|\n(?=\d+\s*/\s*\d*\s)", text) if p.strip()]
            for i, p in enumerate(parts, 1):
                n = x_len(p)
                res.append(("FAIL" if n > 280 else "OK", f"{name}: post {i}/{len(parts)} is {n} chars (max 280)"))
            if not thread and x_len(text) > 280:
                res.append(("INFO", "if this is meant as a thread, re-run with --thread"))
        else:
            n = len(text)
            res.append(("FAIL" if n > LIMITS[platform] else "OK", f"{name}: {n} chars (max {LIMITS[platform]})"))
            if platform == "instagram":
                tags = len(re.findall(r"(?<!\w)#\w+", text))
                if tags > 30:
                    res.append(("FAIL", f"{tags} hashtags (max 30)"))
    fails = 0
    for lvl, msg in res:
        fails += lvl == "FAIL"
        print(f"{lvl}: {msg}")
    print(f"spec_check ({platform}): {'FAIL' if fails else 'PASS'}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
