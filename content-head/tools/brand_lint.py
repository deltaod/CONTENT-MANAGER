#!/usr/bin/env python
"""DealDock brand lint: deterministic checks on a piece's copy.

  python brand_lint.py <piece_dir | file> [--strict]

Scans post.md, script.md, slides.html, post-pack-*.md, caption*.txt (piece folder and publish/), or one file.
FAIL (exit 1): prices / money amounts, scam detection claims, unlive features claimed (invoices, payment
reminders, follow-up nudges), "coming soon", guaranteed / best / #1, competitor names (strategy/competitors.md).
WARN: bare mention of an unlive feature, % / number claims with no source line nearby, unshipped channel names
or logo files (TikTok, WhatsApp...). --strict turns WARN into FAIL.
Rules come from brands/dealdock/strategy/offer-and-claims.md and rejected-and-preferences.md.
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
COMP = os.path.join(ROOT, "brands", "dealdock", "strategy", "competitors.md")
COPY_NAMES = re.compile(r"^(post|script|caption|slides|copy)\b.*\.(md|html|txt)$|^post-pack-.*\.md$", re.I)

PRICE = [
    (re.compile(r"₹\s?\d|\bRs\.?\s?\d|\bINR\s?\d|\bUSD\s?\d|\$\s?\d|€\s?\d|£\s?\d", re.I), "price / money amount"),
    (re.compile(r"\b\d[\d,.]*\s?(rupees|dollars|lakh|crore)\b", re.I), "price / money amount"),
]
SCAM = re.compile(r"scam[\s-]+(detect\w*|warning\w*|alert\w*|protect\w*|shield|check\w*)|detects?\s+(a\s+)?scams?|spots?\s+scams?|blocks?\s+scams?", re.I)
UNLIVE_CLAIM = re.compile(
    r"\b(dealdock|we|our app|the app|it|docky)\b[^.\n]{0,50}\b(sends?|creates?|generates?|chases|chase|detects?|reminds?|nudges?|tracks?|automates?|handles?)\b[^.\n]{0,40}\b(invoices?|payment reminders?|reminders?|nudges?|follow-?up nudges?|scam\w*)",
    re.I)
UNLIVE_BARE = re.compile(r"\b(invoic\w+|payment reminders?|follow-?up nudges?|nudges?)\b", re.I)
SOON = re.compile(r"coming\s+soon", re.I)
SUPER = [
    (re.compile(r"\bguarantee[ds]?\b", re.I), "guarantee claim"),
    (re.compile(r"(?<![\w])#\s?1\b|\bnumber[\s-]one\b|\bno\.\s?1\b", re.I), "#1 claim"),
    (re.compile(r"\bthe\s+best\b|\bbest\s+(app|tool|way|inbox|crm|platform)\b", re.I), "'best' superlative"),
]
CHANNELS = re.compile(r"\b(tiktok|whatsapp|messenger|telegram|snapchat|facebook\s+dms?|sms)\b", re.I)
NUMBER_CLAIM = [
    re.compile(r"\b\d+(\.\d+)?\s?(%|percent)", re.I),
    re.compile(r"\b\d+(\.\d+)?\s?x\b(?!\s*\d)", re.I),
    re.compile(r"\b\d{1,3}(,\d{3})+\b"),
    re.compile(r"\b\d+\s+(in|out of)\s+\d+\b", re.I),
    re.compile(r"\b\d+(\.\d+)?\s?(k|m|million|billion)\b(?!\w)", re.I),
]
SOURCE_HINT = re.compile(r"source|per\s+[A-Z]|according|https?://|\bvia\b|\(example\)|\bexample\b|illustrat|sample", re.I)


def competitors():
    names = set()
    try:
        for line in open(COMP, encoding="utf-8"):
            if not line.startswith("|") or line.startswith("|---") or line.startswith("| Account"):
                continue
            first = line.split("|")[1]
            for m in re.finditer(r"\(([^)]*)\)", first):
                inner = m.group(1)
                if "." in inner:
                    names.add(inner.strip())
            first = re.sub(r"\([^)]*\)", "", first)
            for part in re.split(r",| and |/", first):
                part = part.strip()
                if len(part) >= 4 or part == "Stan":
                    names.add(part)
    except Exception:
        pass
    # generic platform phrases are not competitor names
    names -= {"Instagram", "LinkedIn", "Meta", "Web"}
    return sorted(names)


def clean_text(path, text):
    if path.lower().endswith((".html", ".htm")):
        text = re.sub(r"(?is)<(style|script)\b.*?</\1>", lambda m: "\n" * m.group(0).count("\n"), text)
        text = re.sub(r"(?s)<!--.*?-->", lambda m: "\n" * m.group(0).count("\n"), text)
        text = re.sub(r"<[^>]+>", " ", text)
    return text


def collect(target):
    if os.path.isfile(target):
        return [target]
    files = []
    for d in (target, os.path.join(target, "publish")):
        if os.path.isdir(d):
            for fn in sorted(os.listdir(d)):
                p = os.path.join(d, fn)
                if os.path.isfile(p) and COPY_NAMES.match(fn):
                    files.append(p)
    return files


def lint_file(path, comp):
    out = []  # (level, line_no, msg)
    try:
        text = open(path, encoding="utf-8", errors="replace").read()
    except Exception as e:
        return [("WARN", 0, f"cannot read: {e}")]
    lines = clean_text(path, text).split("\n")
    for i, line in enumerate(lines, 1):
        s = line.strip()
        if not s:
            continue
        for rx, what in PRICE:
            m = rx.search(s)
            if m:
                out.append(("FAIL", i, f"{what}: '{m.group(0)}' (no prices or money amounts in content)"))
                break
        m = SCAM.search(s)
        if m:
            out.append(("FAIL", i, f"scam detection / warning claim: '{m.group(0)}' (not in the PRD, never claim)"))
        m = UNLIVE_CLAIM.search(s)
        if m:
            out.append(("FAIL", i, f"unlive feature claimed: '{m.group(0)[:80]}' (invoices, reminders, nudges, scam warnings are not live)"))
        elif UNLIVE_BARE.search(s):
            out.append(("WARN", i, f"mentions an unlive feature: '{UNLIVE_BARE.search(s).group(0)}' (fine only as the creator's problem, never as DealDock doing it)"))
        m = SOON.search(s)
        if m:
            out.append(("FAIL", i, "'coming soon' (founder rule 27 Nov: tease with blurred '+ more' tiles instead)"))
        for rx, what in SUPER:
            m = rx.search(s)
            if m and not (what == "#1 claim" and re.search(r"style", s, re.I)):
                out.append(("FAIL", i, f"{what}: '{m.group(0)}'"))
        for name in comp:
            if re.search(r"(?<![\w.])" + re.escape(name) + r"(?![\w])", s):
                out.append(("FAIL", i, f"competitor named: '{name}'"))
        m = CHANNELS.search(s)
        if m:
            out.append(("WARN", i, f"unshipped channel named: '{m.group(0)}' (only blurred, unnamed '+ more' tiles; no real logos; never shown working)"))
        for rx in NUMBER_CLAIM:
            m = rx.search(s)
            if m:
                window = " ".join(lines[max(0, i - 4): min(len(lines), i + 3)])
                if not SOURCE_HINT.search(window):
                    out.append(("WARN", i, f"number claim '{m.group(0)}' with no source line nearby (name the source, or tag it 'Example')"))
                break
    return out


def logo_files(target):
    out = []
    if os.path.isdir(target):
        for dp, _dn, fns in os.walk(target):
            for fn in fns:
                if re.search(r"tiktok|whatsapp|messenger|snapchat", fn, re.I) and fn.lower().endswith((".svg", ".png", ".jpg", ".webp")):
                    out.append(("WARN", 0, f"possible real logo of an unshipped channel: {os.path.relpath(os.path.join(dp, fn), target)}"))
    return out


def main(a):
    if not a or a[0] in ("-h", "--help"):
        print(__doc__)
        return 2
    target = os.path.abspath(a[0])
    strict = "--strict" in a
    if not os.path.exists(target):
        print(f"FAIL: not found: {target}")
        return 1
    files = collect(target)
    if not files:
        print(f"SKIP: no copy files (post.md, script.md, slides.html, post-pack-*.md) found in {target}")
        return 0
    comp = competitors()
    fails = warns = 0
    for p in files:
        for lvl, ln, msg in lint_file(p, comp):
            if strict and lvl == "WARN":
                lvl = "FAIL"
            fails += lvl == "FAIL"
            warns += lvl == "WARN"
            print(f"{lvl}: {os.path.basename(p)}:{ln}: {msg}")
    for lvl, ln, msg in logo_files(target):
        if strict:
            lvl = "FAIL"
        fails += lvl == "FAIL"
        warns += lvl == "WARN"
        print(f"{lvl}: {msg}")
    print(f"brand_lint: {len(files)} file(s), {fails} FAIL, {warns} WARN -> {'FAIL' if fails else 'PASS'}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
