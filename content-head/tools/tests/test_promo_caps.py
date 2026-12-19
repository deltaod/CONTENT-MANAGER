"""Promo caps in plan_week.check (team rule 9 Dec 2026). Run: python -m pytest -q content-head/tools/tests/test_promo_caps.py"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import plan_week as pw  # noqa: E402


def week(platform="Instagram", n=5):
    return {"week": "T", "slots": [dict(id="s%02d" % i, date="2026-12-%02d" % (14 + i), platform=platform,
                                        status="planned", pillar="Craft") for i in range(n)]}


def test_clean_week_passes():
    assert pw.check(week()) == []


def test_one_instagram_promo_ok():
    p = week()
    p["slots"][3]["promo"] = "yes"
    assert pw.check(p) == []


def test_two_instagram_promos_fail():
    p = week()
    p["slots"][3]["promo"] = "yes"
    p["slots"][4]["pillar"] = "DealDock"
    assert any("cap is 1" in x for x in pw.check(p))


def test_instagram_promo_not_first():
    p = week()
    p["slots"][0]["promo"] = "yes"
    assert any("first post" in x for x in pw.check(p))


def test_skipped_promo_not_counted():
    p = week()
    p["slots"][3]["promo"] = "yes"
    p["slots"][4]["promo"] = "yes"
    p["slots"][4]["status"] = "skipped"
    assert pw.check(p) == []


def test_x_ratio():
    p = week("X", 14)
    for i in (5, 9):
        p["slots"][i]["promo"] = "yes"
    assert pw.check(p) == []          # 14 // 7 = 2 allowed
    p["slots"][12]["promo"] = "yes"
    assert any("X: 3 promo" in x for x in pw.check(p))
