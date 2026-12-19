import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import render_code_slides as rcs  # noqa: E402

SKILL = Path(__file__).resolve().parents[1]


def brief(style='minimal-creator-editorial', bg='#FAF6EF', roles=('cover', 'content', 'close'), **extra):
    slides = [{'role': r, 'headline': f'Plain headline {i}', 'body': 'Short support line.', 'background': bg,
               'image_description': f'object {i}'} for i, r in enumerate(roles, 1)]
    return {'style_id': style, 'format': 'carousel', 'slides': slides, 'caption': 'A caption.', **extra}


class RegistryTests(unittest.TestCase):
    def test_every_registry_style_has_template_and_reference(self):
        root = (SKILL / 'code-styles' / 'RegSlide.tsx').read_text(encoding='utf-8')
        for sid, style in rcs.load_registry().items():
            self.assertIn(f'"{sid}"', root, f'{sid} missing from TEMPLATES')
            self.assertTrue((SKILL / 'code-styles' / style['template']).is_file(), sid)
            ref = style['reference_file'].removeprefix('skills/reg/')
            self.assertTrue((SKILL / ref).is_file(), f'{sid} reference image missing')
            self.assertNotIn('#F9D84A', [c.upper() for c in style['suggested_backgrounds']])

    def test_codex_and_claude_libraries_stay_separate(self):
        codex = json.loads((SKILL / 'references' / 'styles.json').read_text(encoding='utf-8'))['styles']
        self.assertFalse(any('build_routes' in s or 'template' in s for s in codex))


class CheckBriefTests(unittest.TestCase):
    def setUp(self):
        self.reg = rcs.load_registry()

    def test_accepts_ready_code_style(self):
        style, slides, dims = rcs.check_brief(brief(), self.reg)
        self.assertEqual(style['id'], 'minimal-creator-editorial')
        self.assertEqual(len(slides), 3)
        self.assertEqual(tuple(dims), (1080, 1350))

    def test_rejects_codex_only_style(self):
        with self.assertRaisesRegex(ValueError, 'not in Claude'):
            rcs.check_brief(brief(style='newsprint-collage'), self.reg)

    def test_any_safe_background_colour_works(self):
        for bg in ('#0F5132', '#FFFFFF', '#3E63DD', '#EDE7F6'):
            rcs.check_brief(brief(bg=bg), self.reg)

    def test_rejects_brand_banned_and_unreadable_backgrounds(self):
        for bg in ('#FF7A1A', '#F9D84A', '#777777', 'red'):
            with self.assertRaises(ValueError, msg=bg):
                rcs.check_brief(brief(bg=bg), self.reg)

    def test_rejects_role_the_style_cannot_lay_out(self):
        with self.assertRaisesRegex(ValueError, 'no layout for role'):
            rcs.check_brief(brief(style='jumbo-type', bg='#8E1330', roles=('cover', 'content', 'close')), self.reg)

    def test_rejects_long_headline(self):
        b = brief()
        b['slides'][0]['headline'] = ' '.join(['word'] * 20)
        with self.assertRaisesRegex(ValueError, 'words'):
            rcs.check_brief(b, self.reg)

    def test_runs_dealdock_copy_lint(self):
        b = brief()
        b['slides'][1]['body'] = 'A seamless way to work.'
        with self.assertRaises(ValueError):
            rcs.check_brief(b, self.reg)

    def test_cutout_request_lists_described_slides(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'brief.json'
            b = brief()
            path.write_text(json.dumps(b), encoding='utf-8')
            style, slides, _ = rcs.check_brief(b, self.reg)
            out = rcs.write_cutout_request(path, slides, style).read_text(encoding='utf-8')
            self.assertEqual(len(re.findall(r'cutouts/slide-\d\d\.png', out)), 3)


if __name__ == '__main__':
    unittest.main()
