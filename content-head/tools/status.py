"""Builds VIDEO/<Brand>/_STATUS.md for each brand and VIDEO/_STATUS.md (all brands).

Usage: python status.py [all | <brand slug>]

It answers, in plain words: what is waiting on the user, what is ready to post,
what is in progress. Run by the
content-head skills at the end of every task.
"""
import datetime as dt
import io, json, os, re, sys

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BRANDS = os.path.join(ROOT, "brands")
VIDEO = os.path.join(ROOT, "VIDEO")
PLATFORMS = {"instagram": "Instagram", "linkedin": "LinkedIn", "x": "X"}


def folder_name(name):
    return re.sub(r"\s+", " ", re.sub(r'[<>:"/\\|?*]', " ", name)).strip().rstrip(".")


def rel(p):
    return os.path.relpath(p, ROOT).replace("\\", "/")


def files_in(d):
    if not os.path.isdir(d):
        return []
    out = []
    for base, _, fs in os.walk(d):
        out += [os.path.join(base, f) for f in fs if not f.startswith(".") and f.lower() != "desktop.ini"]
    return out


def piece_status(pdir):
    for name in ("script.md", "post.md"):
        p = os.path.join(pdir, name)
        if os.path.exists(p):
            for line in io.open(p, encoding="utf-8").read().splitlines()[:15]:
                if "status" in line.lower():
                    return line.lower(), name
    return "", None


def brand_status(slug):
    bdir = os.path.join(BRANDS, slug)
    c = json.load(io.open(os.path.join(bdir, "client.json"), encoding="utf-8-sig"))
    name = c.get("name", slug)
    udir = os.path.join(VIDEO, folder_name(name))
    content = c.get("content") or {}
    waiting, ready, progress, info = [], [], [], []

    # Decisions and setup gaps
    for d in content.get("openDecisions") or []:
        waiting.append(f"**Decide:** {d}")
    # Team to-do (team rule 9 Dec): person-only tasks from plan/team-todo.md go into the morning brief
    todo = os.path.join(bdir, "plan", "team-todo.md")
    if os.path.exists(todo):
        for line in io.open(todo, encoding="utf-8").read().splitlines():
            if line.startswith("- [ ] "):
                waiting.append(re.sub(r"^\*\*([^*]+):\*\*\s*", r"\1: ", line[6:]))
    if not content.get("active"):
        info.append(f"Content is switched off for {name}. Say \"set up content for {name}\" to turn it on.")
    for p, pname in PLATFORMS.items():
        pl = (content.get("platforms") or {}).get(p) or {}
        h = str(pl.get("handle", ""))
        if pl.get("active") and re.search(r"to confirm|to create|not recorded", h, re.I):
            waiting.append(f"**{pname} account:** {h.split('(')[0].strip()}. Tell Claude the handle (\"our {pname} is @...\") or create it.")

    # Content pieces (scripts, voice-overs, posts)
    rec_root = os.path.join(udir, "_Content", "0 Record Voice")
    pieces_dir = os.path.join(bdir, "pieces")
    for piece in sorted(os.listdir(pieces_dir)) if os.path.isdir(pieces_dir) else []:
        pdir = os.path.join(pieces_dir, piece)
        if not os.path.isdir(pdir):
            continue
        st, fname = piece_status(pdir)
        has_vo = any(f.lower().endswith((".mp3", ".wav", ".m4a")) for f in files_in(pdir) + files_in(os.path.join(rec_root, piece)))
        packs = [f for f in os.listdir(pdir) if f.startswith("post-pack-")]
        if "posted" in st:
            continue
        if "ready to record" in st and not has_vo:
            where = os.path.join(rec_root, piece)
            loc = rel(where) if os.path.isdir(where) else rel(os.path.join(pdir, fname))
            waiting.append(f"**Record the voice-over** for `{piece}`: script in `{loc}`. Drop the MP3 in `{rel(where)}/` and say \"voice for {piece} is done\".")
        elif packs:
            pass  # listed under Ready to post from the hand-off folders
        else:
            label = re.sub(r"[*`_-]", "", st).replace("status:", "").strip()[:90] or "in progress"
            progress.append(f"`{piece}`: {label}")

    # Ready to post (hand-off folders)
    for pname in PLATFORMS.values():
        d = os.path.join(udir, "_Content", "2 Ready to Post", pname)
        if os.path.isdir(d):
            for item in sorted(os.listdir(d)):
                ready.append(f"**{pname}:** `{rel(os.path.join(d, item))}`. When it's live, say \"posted {item} <link>\".")

    # Videos (editor projects)
    for v in c.get("videos") or []:
        st = str(v.get("status", ""))
        low = st.lower()
        if low.startswith("archived"):
            continue
        uf = v.get("userFolder") or rel(os.path.join(udir, folder_name(v.get("name", v.get("slug", "")))))
        if re.search(r"posted|delivered|approved", low):
            continue
        if "review" in low:
            waiting.append(f"**Review** {v.get('name')}: `{uf}/4 Edited Video`. Say \"approve {v.get('name')}\" or tell Claude what to change.")
        elif not re.search(r"delivered|approved|done|posted", low):
            progress.append(f"Video **{v.get('name')}**: {st}")

    # User drop folders
    ins = files_in(os.path.join(udir, "_Content", "3 Drop Insights Here"))
    if ins:
        waiting.append(f"{len(ins)} Insights file(s) dropped. Say \"review my {name} numbers\" to process them.")

    archived = [v.get("name") for v in c.get("videos") or [] if str(v.get("status", "")).lower().startswith("archived")]
    now = dt.datetime.now().strftime("%a %d %b %Y, %H:%M")
    lines = [f"# {name}: status", "", f"Updated {now} by Claude. Don't edit; it is rebuilt after every task.", ""]
    def section(title, items, empty):
        lines.append(f"## {title}")
        lines.extend([f"- {i}" for i in items] or [f"- {empty}"])
        lines.append("")
    section("Waiting on you", waiting, "Nothing. You're clear.")
    section("Ready to post", ready, "Nothing ready to post yet.")
    section("In progress (Claude)", progress, "Nothing in progress.")
    if info:
        section("Notes", info, "")
    if archived:
        lines += [f"Archived projects ({len(archived)}): in `_Archive/`.", ""]
    lines += ["Ask Claude anything in plain words, for example: \"what's pending for " + name + "\", \"make an Instagram reel about…\", \"posted <link>\", \"I put a file in the inbox\"."]
    os.makedirs(udir, exist_ok=True)
    io.open(os.path.join(udir, "_STATUS.md"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
    return name, waiting, ready, progress


def main():
    target = sys.argv[1] if len(sys.argv) > 1 else "all"
    slugs = sorted(d for d in os.listdir(BRANDS) if not d.startswith("_") and os.path.exists(os.path.join(BRANDS, d, "client.json")))
    if target != "all":
        slugs = [s for s in slugs if s == target]
        if not slugs:
            print(f"Unknown brand slug '{target}'"); sys.exit(1)
    summary = []
    for s in slugs:
        name, w, r, p = brand_status(s)
        summary.append((name, w, r, p))
        print(f"{name}: {len(w)} waiting on you, {len(r)} ready to post, {len(p)} in progress")
    if target == "all":
        inbox = files_in(os.path.join(VIDEO, "_Inbox"))
        now = dt.datetime.now().strftime("%a %d %b %Y, %H:%M")
        out = ["# All brands: status", "", f"Updated {now}. Each brand's folder has its own `_STATUS.md` with the details.", "",
               "| Brand | Waiting on you | Ready to post | In progress |", "|---|---|---|---|"]
        for name, w, r, p in summary:
            out.append(f"| [{name}]({folder_name(name).replace(' ', '%20')}/_STATUS.md) | {len(w)} | {len(r)} | {len(p)} |")
        out += ["", f"**Inbox:** {len(inbox)} unsorted file(s) in `_Inbox/`." + (" Tell Claude \"sort my inbox\"." if inbox else "")]
        io.open(os.path.join(VIDEO, "_STATUS.md"), "w", encoding="utf-8").write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
