"""Tests for folders.py (folder layout: init, check, where).

Run:  python -m unittest discover -s content-head/tools/tests -p "test_folders.py"
"""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[1]
REPO = TOOLS.parents[1]
sys.path.insert(0, str(TOOLS))

import folders  # noqa: E402


class FolderLayoutTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(tempfile.mkdtemp())
        (self.root / "content-head").mkdir()
        shutil.copy(REPO / folders.SPEC_PATH, self.root / folders.SPEC_PATH)
        shutil.copy(REPO / "FOLDERS.md", self.root / "FOLDERS.md")
        for name in ("README.md", "CLAUDE.md", "SKILL.md", "pyproject.toml"):
            (self.root / name).write_text("x", encoding="utf-8")
        (self.root / ".gitignore").write_text("node_modules/\n", encoding="utf-8")
        (self.root / "content-head" / "README.md").write_text("x", encoding="utf-8")
        self.spec = folders.load_spec(self.root)

    def tearDown(self):
        shutil.rmtree(self.root, ignore_errors=True)

    def fresh(self):
        folders.init(self.root)
        for f in ("brands/dealdock/CLIENT.md", "brands/dealdock/client.json",
                  "brands/dealdock/analytics/experiments.md", "brands/dealdock/analytics/metrics.csv"):
            (self.root / f).write_text("x", encoding="utf-8")

    def test_init_creates_every_folder_and_ignores_local_area(self):
        folders.init(self.root)
        for e in self.spec["folders"]:
            self.assertTrue((self.root / e["path"]).is_dir(), e["path"])
        self.assertIn("VIDEO/", (self.root / ".gitignore").read_text(encoding="utf-8"))
        self.assertTrue((self.root / "brands/dealdock/pieces/.gitkeep").exists())
        self.assertFalse((self.root / "VIDEO/_Inbox/.gitkeep").exists())
        self.assertEqual(folders.init(self.root), [], "a second init changes nothing")

    def test_fresh_install_passes_check(self):
        self.fresh()
        r = folders.check(self.root)
        self.assertEqual(r["problems"], [])

    def test_missing_folder_is_a_problem(self):
        r = folders.check(self.root)
        self.assertTrue(any("missing folder" in p and "brands/dealdock/pieces" in p for p in r["problems"]))

    def test_loose_root_file_and_unknown_top_folder(self):
        self.fresh()
        (self.root / "notes.txt").write_text("x", encoding="utf-8")
        (self.root / "stuff").mkdir()
        (self.root / "stuff" / "a.md").write_text("x", encoding="utf-8")
        p = "\n".join(folders.check(self.root)["problems"])
        self.assertIn("loose file at the repo root: notes.txt", p)
        self.assertIn("unknown top-level folder: stuff/", p)

    def test_dated_folders_need_dated_names(self):
        self.fresh()
        (self.root / "brands/dealdock/pieces/2026-12-19_running-late").mkdir()
        (self.root / "brands/dealdock/pieces/2026-12-19_running-late/copy.md").write_text("x", encoding="utf-8")
        (self.root / "brands/dealdock/pieces/running-late").mkdir()
        (self.root / "brands/dealdock/pieces/running-late/copy.md").write_text("x", encoding="utf-8")
        p = "\n".join(folders.check(self.root)["problems"])
        self.assertIn("unexpected folder in brands/dealdock/pieces/: running-late/", p)
        self.assertNotIn("2026-12-19_running-late", p)

    def test_junk_files_and_skill_without_skill_md(self):
        self.fresh()
        (self.root / "brands/dealdock/strategy/Thumbs.db").write_text("x", encoding="utf-8")
        (self.root / "brands/dealdock/strategy/pillars - Copy.md").write_text("x", encoding="utf-8")
        (self.root / "content-head/skills/dealdock-empty").mkdir()
        (self.root / "content-head/skills/dealdock-empty/notes.md").write_text("x", encoding="utf-8")
        p = "\n".join(folders.check(self.root)["problems"])
        self.assertIn("junk or copy file: brands/dealdock/strategy/Thumbs.db", p)
        self.assertIn("pillars - Copy.md", p)
        self.assertIn("skill folder without SKILL.md: content-head/skills/dealdock-empty/", p)

    def test_duplicates_are_noted(self):
        self.fresh()
        blob = b"z" * (300 * 1024)
        (self.root / "examples/a.png").write_bytes(blob)
        (self.root / "examples/b.png").write_bytes(blob)
        notes = "\n".join(folders.check(self.root)["notes"])
        self.assertIn("duplicate copies", notes)

    def test_where_knows_the_ready_folder(self):
        self.assertIn("2 Ready to Post", self.spec["places"]["ready"])
        self.assertEqual(folders.main(["where", "piece", "--root", str(self.root)]), 0)
        self.assertEqual(folders.main(["where", "nope", "--root", str(self.root)]), 1)

    def test_folders_md_lists_every_folder(self):
        text = (REPO / "FOLDERS.md").read_text(encoding="utf-8")
        missing = [e["path"] for e in self.spec["folders"] if f"`{e['path']}/`" not in text]
        self.assertEqual(missing, [])


if __name__ == "__main__":
    unittest.main()
