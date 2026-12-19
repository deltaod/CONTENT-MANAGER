"""One-off / idempotent: create the per-platform engine files (team rule 9 Dec 2026).

For each platform: questions.md, outliers.md, ideas-pool.md, plan/radar/<p>/, and an engine section in playbook.md.
Safe to run again: never overwrites existing files or sections.
"""
from pathlib import Path

B = Path(__file__).resolve().parents[2] / "brands" / "dealdock"
NAMES = {"instagram": "Instagram", "threads": "Threads", "x": "X", "linkedin": "LinkedIn"}

QUESTIONS = ("# {N}: real audience questions (DealDock)\n\nFilled by the weekly {N} research run. Paraphrase, never copy. "
             "3+ mentions in a week = a topic.\n\n| Question (paraphrased) | Who asks | Where seen | Count | First seen | Used in idea |\n"
             "|---|---|---|---|---|---|\n")
OUTLIERS = ("# {N}: outlier posts (DealDock)\n\nPosts that did 2-3x+ their account's normal, from the weekly {N} research run. "
            "Patterns only (hook shape, format, topic); never copy lines.\n\n"
            "| Date | Account | Format | Hook shape (paraphrase) | x normal | Why it travelled | Our angle | Link |\n"
            "|---|---|---|---|---|---|---|---|\n")
POOL = ("# {N} idea pool (DealDock)\n\nThis platform's own ideas, born for {N}. One row per idea; the same ID is also in "
        "`plan/ideas-log.md` (the cross-platform index that prevents repeats). Score with `strategy/idea-rubric.md` "
        "(ship at 9+/14). `promo` = about DealDock (capped). `cross_ok` = may be rewritten natively for another platform "
        "via dealdock-repurpose.\n\n| ID | Idea (hook / angle) | Series | Format | Pillar | Promo | Proof (outlier / question / "
        "source) | Score | cross_ok | Status | Added |\n|---|---|---|---|---|---|---|---|---|---|---|\n")
ENGINE = ("\n\n## Per-platform engine (team rule 9 Dec 2026)\n"
          "- Research recipe and series: `sources.md` here. The weekly research run writes `plan/radar/{p}/YYYY-MM-DD.md`, "
          "and adds to `outliers.md` and `questions.md` here.\n"
          "- Ideas are born for {N} only, in `ideas-pool.md` here (also indexed in `plan/ideas-log.md`), scored with "
          "`strategy/idea-rubric.md` (ship at 9+/14). Every idea names its proof.\n"
          "- Promo cap and value/promo rules: `strategy/idea-rubric.md`. The planner fills {N} slots only from this pool.\n")


def main():
    for p, n in NAMES.items():
        d = B / "platforms" / p
        d.mkdir(parents=True, exist_ok=True)
        for name, tpl in (("questions.md", QUESTIONS), ("outliers.md", OUTLIERS), ("ideas-pool.md", POOL)):
            f = d / name
            if not f.exists():
                f.write_text(tpl.replace("{N}", n), encoding="utf-8")
        (B / "plan" / "radar" / p).mkdir(parents=True, exist_ok=True)
        pb = d / "playbook.md"
        s = pb.read_text(encoding="utf-8") if pb.exists() else f"# {n} playbook (DealDock)\n"
        if "Per-platform engine" not in s:
            pb.write_text(s.rstrip() + ENGINE.replace("{p}", p).replace("{N}", n), encoding="utf-8")
        print(p, sorted(x.name for x in d.iterdir()))


if __name__ == "__main__":
    main()
