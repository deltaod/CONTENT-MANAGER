#!/usr/bin/env python
"""OCR each slide image and compare with the slide copy (fuzzy). Flags missing or cut-off text.

  python ocr_check.py <piece_dir | publish_dir> [--copy file.md|slides.html] [--fail-below 0.75] [--warn-below 0.9]

Slide copy: --copy file, else <piece>/slides.html (one element with class "slide" per slide), else <piece>/post.md
(sections headed 'Slide N'). Slide images: slide-NN.png in the folder or its publish/ subfolder.
OCR engine: rapidocr-onnxruntime (pip install rapidocr-onnxruntime), else paddleocr. If neither is installed the
script prints SKIP and exits 0 (so it never blocks), and the report must say OCR was skipped.
Exit 1 if any slide has less than --fail-below of its words found by OCR.
"""
import difflib, os, re, sys

IMG = re.compile(r"^slide[-_]?(\d+)\.(png|jpe?g|webp)$", re.I)


def get_engine():
    try:
        from rapidocr_onnxruntime import RapidOCR
        eng = RapidOCR()

        def run(p):
            res, _ = eng(p)
            return " ".join(r[1] for r in (res or []))
        return run, "rapidocr"
    except Exception:
        pass
    try:
        from paddleocr import PaddleOCR
        eng = PaddleOCR(use_angle_cls=False, lang="en", show_log=False)

        def run(p):
            res = eng.ocr(p, cls=False)
            words = []
            for page in res or []:
                for item in page or []:
                    words.append(item[1][0])
            return " ".join(words)
        return run, "paddleocr"
    except Exception:
        return None, None


def norm_words(s):
    return [w for w in re.findall(r"[a-z0-9']+", s.lower()) if len(w) >= 3]


def html_slides(path):
    s = open(path, encoding="utf-8", errors="replace").read()
    s = re.sub(r"(?is)<(style|script)\b.*?</\1>", " ", s)
    s = re.sub(r"(?s)<!--.*?-->", " ", s)
    starts = [m.start() for m in re.finditer(r"<(?:div|section|article)\b[^>]*class=\"[^\"]*\bslide\b[^\"]*\"", s)]
    out = []
    for i, st in enumerate(starts):
        chunk = s[st: starts[i + 1] if i + 1 < len(starts) else len(s)]
        out.append(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", chunk)).strip())
    return out


def md_slides(path):
    s = open(path, encoding="utf-8", errors="replace").read()
    parts = re.split(r"(?im)^#{1,4}\s*slide\s*(\d+)[^\n]*\n", s)
    out = {}
    for i in range(1, len(parts) - 1, 2):
        out[int(parts[i])] = parts[i + 1]
    return [out[k] for k in sorted(out)]


def main(a):
    if not a or a[0] in ("-h", "--help"):
        print(__doc__)
        return 2
    target = os.path.abspath(a[0])
    fail_below = float(a[a.index("--fail-below") + 1]) if "--fail-below" in a else 0.75
    warn_below = float(a[a.index("--warn-below") + 1]) if "--warn-below" in a else 0.90
    copy = a[a.index("--copy") + 1] if "--copy" in a else None
    base = os.path.dirname(target) if os.path.basename(target).lower() == "publish" else target
    pub = target if os.path.basename(target).lower() == "publish" else os.path.join(target, "publish")
    dirs = [d for d in (target, pub) if os.path.isdir(d)]
    slides = []
    for d in dirs:
        for fn in sorted(os.listdir(d)):
            m = IMG.match(fn)
            if m:
                slides.append((int(m.group(1)), os.path.join(d, fn)))
        if slides:
            break
    if not slides:
        print("SKIP: no slide-NN.png images found")
        return 0
    expected = None
    if copy:
        copy = os.path.abspath(copy)
        expected = html_slides(copy) if copy.lower().endswith((".html", ".htm")) else md_slides(copy)
    else:
        h = os.path.join(base, "slides.html")
        m = os.path.join(base, "post.md")
        if os.path.exists(h):
            expected = html_slides(h)
        elif os.path.exists(m):
            expected = md_slides(m)
    if not expected:
        print("SKIP: no slide copy found (slides.html with .slide elements, post.md with 'Slide N' sections, or --copy)")
        return 0
    run, engine = get_engine()
    if run is None:
        print("SKIP: no OCR engine installed (pip install rapidocr-onnxruntime). Text was NOT checked by OCR; look at sheet.png by eye.")
        return 0
    if len(expected) != len(slides):
        print(f"WARN: {len(expected)} slide(s) of copy but {len(slides)} slide image(s); comparing in order")
    fails = 0
    for (n, path), exp in zip(sorted(slides), expected):
        ew = norm_words(exp)
        if not ew:
            print(f"OK: slide {n}: no text expected")
            continue
        got = set(norm_words(run(path)))
        miss = []
        for w in ew:
            if w in got:
                continue
            if difflib.get_close_matches(w, got, n=1, cutoff=0.8):
                continue
            miss.append(w)
        cov = 1 - len(miss) / len(ew)
        lvl = "FAIL" if cov < fail_below else ("WARN" if cov < warn_below else "OK")
        fails += lvl == "FAIL"
        extra = f" missing: {' '.join(miss[:12])}{' ...' if len(miss) > 12 else ''}" if miss else ""
        print(f"{lvl}: slide {n}: {cov:.0%} of {len(ew)} words found{extra}")
    print(f"ocr_check ({engine}): {'FAIL' if fails else 'PASS'}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
