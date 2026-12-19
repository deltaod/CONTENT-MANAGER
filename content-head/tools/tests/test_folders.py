"""Tests for content-head/tools/folders.py. Run:
python -m unittest discover -s content-head/tools/tests -p "test_folders.py"
"""
import contextlib
import io
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[1]
REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(TOOLS))
import folders  # noqa: E402


def run(root, *args):
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        code = folders.main(["--root", str(root), *args])
    return code, out.getvalue(), err.getvalue()


class TempLayout(unittest.TestCase):
    """A scratch repo with the real manifest and every tracked folder, so tests never touch the checkout."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, ignore_errors=True)
        (self.tmp / "content-head").mkdir()
        shutil.copy(REPO / "content-head/folders.json", self.tmp / "content-head/folders.json")
        manifest = folders.load_manifest(self.tmp)
        for e in manifest["folders"]:
            if e["kind"] == "tracked":
                (self.tmp / e["path"]).mkdir(parents=True, exist_ok=True)
        (self.tmp / "FOLDERS.md").write_text(folders.render_docs(manifest), encoding="utf-8")


class ManifestTests(unittest.TestCase):
    def test_real_manifest_is_well_formed(self):
        manifest = folders.load_manifest(REPO)
        self.assertEqual(manifest["brand"], "DealDock")
        paths = [e["path"] for e in manifest["folders"]]
        self.assertEqual(len(paths), len(set(paths)))
        for p in paths:
            parent = str(Path(p).parent).replace("\\", "/")
            self.assertTrue(parent == "." or parent in paths, p)

    def test_where_keys_use_known_placeholders(self):
        manifest = folders.load_manifest(REPO)
        for key, template in manifest["where"].items():
            for name in __import__("re").findall(r"{(\w+)}", template):
                self.assertIn(name, {"slug", "name", "platform"}, key)


class CheckTests(TempLayout):
    def test_runtime_folders_missing_before_init(self):
        code, out, _ = run(self.tmp, "check")
        self.assertEqual(code, 1)
        self.assertIn("VIDEO/DealDock/_Content/1b Style Picks/ is missing", out)

    def test_clean_after_init(self):
        self.assertEqual(run(self.tmp, "init")[0], 0)
        code, out, _ = run(self.tmp, "check")
        self.assertEqual((code, out.strip().splitlines()[-1]), (0, "0 problems"))

    def test_init_is_idempotent(self):
        run(self.tmp, "init")
        code, out, _ = run(self.tmp, "init")
        self.assertEqual(code, 0)
        self.assertIn("0 folder(s) created", out)

    def test_unlisted_top_level_folder_is_flagged(self):
        run(self.tmp, "init")
        (self.tmp / "other-client").mkdir()
        code, out, _ = run(self.tmp, "check")
        self.assertEqual(code, 1)
        self.assertIn("other-client/ is not in folders.json", out)

    def test_unlisted_child_of_listed_folder_is_flagged(self):
        run(self.tmp, "init")
        (self.tmp / "brands/dealdock/surprise").mkdir()
        code, out, _ = run(self.tmp, "check")
        self.assertEqual(code, 1)
        self.assertIn("brands/dealdock/surprise/", out)

    def test_open_folder_accepts_new_children(self):
        run(self.tmp, "init")
        (self.tmp / "video-code/videos/new-reel").mkdir()
        self.assertEqual(run(self.tmp, "check")[0], 0)

    def test_ignored_folders_are_not_flagged(self):
        run(self.tmp, "init")
        (self.tmp / "node_modules").mkdir()
        (self.tmp / "content-head/tools/__pycache__").mkdir()
        self.assertEqual(run(self.tmp, "check")[0], 0)

    def test_doc_out_of_sync_is_flagged(self):
        run(self.tmp, "init")
        doc = self.tmp / "FOLDERS.md"
        doc.write_text(doc.read_text(encoding="utf-8").replace("`video-studio/`", "`removed/`"), encoding="utf-8")
        code, out, _ = run(self.tmp, "check")
        self.assertEqual(code, 1)
        self.assertIn("FOLDERS.md does not mention video-studio/", out)

    def test_docs_command_repairs_the_doc(self):
        run(self.tmp, "init")
        (self.tmp / "FOLDERS.md").write_text("stale", encoding="utf-8")
        self.assertEqual(run(self.tmp, "check")[0], 1)
        run(self.tmp, "docs")
        self.assertEqual(run(self.tmp, "check")[0], 0)


class WhereTests(TempLayout):
    def test_code_and_assets(self):
        _, out, _ = run(self.tmp, "where", "code", "--slug", "brand-deal-reply")
        self.assertEqual(Path(out.strip()), self.tmp / "video-code/videos/brand-deal-reply")
        _, out, _ = run(self.tmp, "where", "assets", "--slug", "brand-deal-reply")
        self.assertEqual(Path(out.strip()), self.tmp / "video-assets/brand-deal-reply")

    def test_handoff_uses_video_name(self):
        _, out, _ = run(self.tmp, "where", "edited", "--name", "Brand Deal Reply")
        self.assertEqual(Path(out.strip()), self.tmp / "VIDEO/DealDock/Brand Deal Reply/4 Edited Video")

    def test_missing_argument_is_an_error(self):
        code, _, err = run(self.tmp, "where", "edited")
        self.assertEqual(code, 2)
        self.assertIn("--name", err)

    def test_unknown_key_and_path_escape_are_errors(self):
        self.assertEqual(run(self.tmp, "where", "nope")[0], 2)
        self.assertEqual(run(self.tmp, "where", "code", "--slug", "../../x")[0], 2)

    def test_create_makes_the_folder(self):
        run(self.tmp, "where", "plan", "--slug", "demo", "--create")
        self.assertTrue((self.tmp / "brands/dealdock/notes/plans/demo").is_dir())


if __name__ == "__main__":
    unittest.main()
