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


class StyleLibraryTests(unittest.TestCase):
    def setUp(self):
        self.lib = json.loads((SKILL / 'references' / 'style-library.json').read_text(encoding='utf-8'))['styles']

    def test_one_row_per_sheet_number_1_to_55(self):
        self.assertEqual(sorted(e['sheet_no'] for e in self.lib), list(range(1, 56)))
        self.assertEqual(len({e['id'] for e in self.lib}), 55)

    def test_references_exist_and_library_values_valid(self):
        for e in self.lib:
            self.assertIn(e['library'], {'codex', 'both'})
            self.assertIn(e['claude_status'], {'ready', 'to-build', 'needs-reference', 'not-possible'})
            if e['library'] == 'codex':
                self.assertEqual(e['claude_status'], 'not-possible')
            for key in ('reference_file', 'source_code'):
                if e.get(key):
                    self.assertTrue((SKILL / e[key].removeprefix('skills/reg/')).is_file(), e[key])

    def test_ready_styles_match_code_registry(self):
        ready = {e['id'] for e in self.lib if e['claude_status'] == 'ready'}
        lite = {e['claude_lite'] for e in self.lib if e.get('claude_lite')}
        self.assertEqual(ready | lite, set(rcs.load_registry()))

    def test_lite_versions_only_for_codex_styles(self):
        reg = rcs.load_registry()
        for e in self.lib:
            if e.get('claude_lite'):
                self.assertEqual(e['library'], 'codex', e['id'])
                self.assertTrue(e['claude_lite'].endswith('-lite'))
                self.assertEqual(reg[e['claude_lite']].get('lite_of'), e['id'])

    def test_every_reg_style_is_listed(self):
        reg = {s['id'] for s in json.loads((SKILL / 'references' / 'styles.json').read_text(encoding='utf-8'))['styles']}
        self.assertTrue(reg <= {e['id'] for e in self.lib})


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



def pic_brief(**extra):
    b = brief(style='graph-paper-cutout-lite', bg='#BFD7EA', purpose='Creators who run late: copy the heads-up and send it.', **extra)
    for i, sl in enumerate(b['slides']):
        sl['picture'] = {'kind': 'icon', 'name': ['clock', 'stack', 'calendar'][i], 'why': 'Shows the point of this slide clearly.'}
    return b


class PictureTests(unittest.TestCase):
    def setUp(self):
        self.reg = rcs.load_registry()

    def test_picture_style_accepts_chosen_pictures(self):
        _, slides, _ = rcs.check_brief(pic_brief(), self.reg)
        self.assertEqual([s['picture']['name'] for s in slides], ['clock', 'stack', 'calendar'])

    def test_picture_style_needs_purpose(self):
        b = pic_brief(); b.pop('purpose')
        with self.assertRaisesRegex(ValueError, 'purpose'):
            rcs.check_brief(b, self.reg)

    def test_picture_style_needs_a_picture_per_slide(self):
        b = pic_brief(); b['slides'][1].pop('picture')
        with self.assertRaisesRegex(ValueError, 'Slide 2'):
            rcs.check_brief(b, self.reg)

    def test_rejects_vague_why_and_unknown_icon(self):
        for bad in ({'kind': 'icon', 'name': 'clock', 'why': 'decoration'}, {'kind': 'icon', 'name': 'rocket', 'why': 'Shows the moved date clearly.'}):
            b = pic_brief(); b['slides'][0]['picture'] = bad
            with self.assertRaises(ValueError):
                rcs.check_brief(b, self.reg)

    def test_file_picture_needs_allowed_licence_source_and_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            (base / 'images').mkdir()
            (base / 'images' / 'slide-01.jpg').write_bytes(b'x')
            ok = {'kind': 'file', 'path': 'images/slide-01.jpg', 'source_url': 'https://unsplash.com/photos/x', 'licence': 'Unsplash', 'why': 'A real desk clock shows the deadline.'}
            b = pic_brief(); b['slides'][0]['picture'] = ok
            _, slides, _ = rcs.check_brief(b, self.reg, base)
            self.assertEqual(slides[0]['picture']['licence'], 'Unsplash')
            for change in ({'licence': 'Google Images'}, {'source_url': ''}, {'path': 'images/missing.jpg'}):
                b = pic_brief(); b['slides'][0]['picture'] = {**ok, **change}
                with self.assertRaises(ValueError):
                    rcs.check_brief(b, self.reg, base)

    def test_none_with_reason_and_type_only_styles(self):
        b = pic_brief(); b['slides'][2]['picture'] = {'kind': 'none', 'why': 'The template text is the point here.'}
        _, slides, _ = rcs.check_brief(b, self.reg)
        self.assertEqual(slides[2]['picture']['kind'], 'none')
        b = brief(style='jumbo-type', bg='#8E1330', roles=('cover', 'close'))
        b['slides'][0]['picture'] = {'kind': 'icon', 'name': 'clock', 'why': 'Shows the deadline on the cover.'}
        with self.assertRaisesRegex(ValueError, 'not available'):
            rcs.check_brief(b, self.reg)

    def test_image_request_lists_jobs_and_says_ask_first(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'brief.json'
            b = pic_brief()
            path.write_text(json.dumps(b), encoding='utf-8')
            _, slides, _ = rcs.check_brief(b, self.reg, path.parent)
            text = rcs.write_image_request(path, b, slides).read_text(encoding='utf-8')
            self.assertIn('Ask the team before downloading', text)
            self.assertIn('images/slide-02.jpg', text)


if __name__ == '__main__':
    unittest.main()
