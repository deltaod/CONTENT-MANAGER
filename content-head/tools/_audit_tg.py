"""Read-only audit of the DealDock Telegram bot: log errors, state, queues, Codex jobs, folders."""
import collections, json, re, sys, os, datetime
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
H = Path(__file__).resolve().parent
ROOT = H.parents[1]
log = (H / "telegram_bot.log").read_text(encoding="utf-8", errors="replace").splitlines()
print("log lines:", len(log), "| first:", log[0][:30] if log else "", "| last:", log[-1][:120] if log else "")
warn = [l for l in log if "[warn" in l or "Error" in l or "error" in l]
c = collections.Counter(re.sub(r"\d+", "#", re.sub(r"^\S+ \S+ ", "", l))[:110] for l in warn)
print("\nTOP WARNINGS (all time):")
for k, v in c.most_common(25):
    print(v, "x", k)
print("\nLAST 40 LOG LINES:")
for l in log[-40:]:
    print(l[:220])
restarts = [l for l in log if "restarting" in l or "bot running" in l or "already running" in l]
print("\nstarts/restarts:", len(restarts), "| last 6:")
for l in restarts[-6:]:
    print(" ", l[:160])
st = json.loads((H / "telegram_state.json").read_text(encoding="utf-8"))
print("\nSTATE keys:", {k: (len(v) if isinstance(v, (list, dict)) else v) for k, v in st.items()})
p = H / "telegram_style_picks.json"
print("style picks:", p.read_text(encoding="utf-8")[:400] if p.exists() else "none")
q = ROOT / "brands/dealdock/plan/codex-imagegen-queue"
if q.exists():
    jobs = [json.loads(f.read_text(encoding="utf-8")) for f in q.glob("*.json")]
    print("\nCODEX JOBS:", len(jobs))
    for j in sorted(jobs, key=lambda j: j.get("created_at", "")):
        print(" ", j.get("created_at"), j.get("kind"), j.get("piece"), "->", j.get("status"))
V = ROOT / "VIDEO/DealDock/_Content"
for sub in ["1b Cover Picks", "1b Style Picks", "2 Ready to Post", "0 Record Voice", "3 Drop Insights Here", "Chat images"]:
    d = V / sub
    if d.exists():
        items = [x for x in d.rglob("*") if x.is_dir() and (x / "sheet.png").exists() or (x.is_dir() and (x / "options.json").exists())]
        print(f"\n{sub}: {len(items)} sets")
fb = V / "telegram-feedback.csv"
if fb.exists():
    rows = fb.read_text(encoding="utf-8").splitlines()
    print("\nfeedback rows:", len(rows) - 1, "| last 8:")
    for r in rows[-8:]:
        print(" ", r[:160])
inbox = V / "telegram-inbox.md"
if inbox.exists():
    t = inbox.read_text(encoding="utf-8").splitlines()
    print("\ninbox lines:", len(t), "| last 5:", t[-5:])
print("\nenv tokens set:", {k: bool(os.environ.get(k)) for k in ["DEALDOCK_TG_BOT_TOKEN", "DEALDOCK_META_TOKEN", "DEALDOCK_THREADS_TOKEN"]})
start = Path(os.environ.get("APPDATA", "")) / "Microsoft/Windows/Start Menu/Programs/Startup"
print("startup items:", [x.name for x in start.iterdir()] if start.exists() else "?")
