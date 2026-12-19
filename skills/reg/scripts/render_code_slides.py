"""REG code route: render a brief's slides with code (Claude's design library).

Used when the agent has no built-in ImageGen (Claude), or when the owner picks the code route
while having both. Reads the same brief.json as prepare_plan.py, runs the same DealDock copy
checks, and renders exact text with a coded style from code-styles/registry.json.

Pictures (references/image-relevance.md): the brief names the post's `purpose`, and each slide
names its `picture` (kind icon / person / file / none) with a `why`. Styles that draw pictures
refuse a slide without one. A `file` picture is an image saved in the piece folder: sourced online
under a free licence (Claude) or made with ImageGen (Codex); it needs source_url and licence.
<brief folder>/cutouts/slide-NN.png is still used when it exists (Codex cutouts).
Rendering also writes picture-check.md: fill in whether each picture fits its slide.
--request-cutouts writes cutouts-request.md (for Codex); --request-images writes
images-request.md (for Claude to source images online, after the team OKs each download).

  python skills/reg/scripts/render_code_slides.py <brief.json> --out-dir <folder>
  python skills/reg/scripts/render_code_slides.py <brief.json> --request-cutouts
  python skills/reg/scripts/render_code_slides.py <brief.json> --request-images
"""

import argparse
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from dealdock_lint import lint_dealdock_copy, lint_dealdock_slide  # noqa: E402
from prepare_plan import VALID_SLIDE_ROLES, _resolve_canvas, validate_slide_count  # noqa: E402

SKILL = Path(__file__).resolve().parents[1]
REPO = SKILL.parents[1]
STUDIO = REPO / 'video-studio'
REGISTRY = SKILL / 'code-styles' / 'registry.json'
ICONS = {'clock', 'calendar', 'bubble', 'stack', 'checklist', 'envelope'}
LICENCES = {'Unsplash', 'Pexels', 'Pixabay', 'CC0', 'Public domain', 'CC BY', 'Own'}
IMAGE_EXT = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'}
VAGUE_WHY = {'decoration', 'decorative', 'looks nice', 'nice', 'filler', 'visual', 'aesthetic'}


def _lum(hex_colour: str) -> float:
    n = int(hex_colour[1:], 16)
    ch = [((n >> s) & 255) / 255 for s in (16, 8, 0)]
    ch = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in ch]
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]


def ink_for(bg: str) -> str:
    """Same rule as inkFor() in code-styles/types.ts."""
    return '#111111' if _lum(bg) > 0.18 else '#FFF8EC'


def contrast(a: str, b: str) -> float:
    hi, lo = sorted((_lum(a), _lum(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def load_registry() -> dict:
    return {s['id']: s for s in json.loads(REGISTRY.read_text(encoding='utf-8'))['styles']}


def check_picture(n: int, raw: dict, style: dict, base: Path | None) -> dict:
    """Validate a slide's picture choice. Returns {'kind', 'name'?, 'path'?, 'why'}."""
    pic = raw.get('picture')
    kinds = style.get('picture_kinds', ['none'])
    if not pic:
        if style.get('picture_required'):
            raise ValueError(f'Slide {n}: {style["id"]} shows a picture on every slide, so the slide needs "picture" '
                             f'with kind ({"/".join(kinds)}) and "why" (references/image-relevance.md).')
        return {'kind': 'none', 'why': ''}
    kind = pic.get('kind')
    if kind not in kinds:
        raise ValueError(f'Slide {n}: picture kind "{kind}" is not available in {style["id"]} (allowed: {kinds}).')
    why = (pic.get('why') or '').strip()
    if len(why.split()) < 4 or why.lower().rstrip('.') in VAGUE_WHY:
        raise ValueError(f'Slide {n}: picture "why" must say which slide point the picture shows (4+ words), not "{why}".')
    out = {'kind': kind, 'why': why}
    if kind == 'icon':
        if pic.get('name') not in ICONS:
            raise ValueError(f'Slide {n}: icon name must be one of {sorted(ICONS)}.')
        out['name'] = pic['name']
    if kind == 'file':
        path = (base / pic.get('path', '')) if base else Path(pic.get('path', ''))
        if Path(pic.get('path', '')).suffix.lower() not in IMAGE_EXT:
            raise ValueError(f'Slide {n}: picture file must be .jpg, .png or .webp.')
        if pic.get('licence') not in LICENCES:
            raise ValueError(f'Slide {n}: picture licence must be one of {sorted(LICENCES)}; unclear licences are not used.')
        if pic['licence'] != 'Own' and not str(pic.get('source_url', '')).startswith(('http://', 'https://')):
            raise ValueError(f'Slide {n}: a sourced picture needs its page link in "source_url".')
        if base and not path.is_file():
            raise ValueError(f'Slide {n}: picture file {path} does not exist (download only after the team says yes).')
        out.update(path=str(path), licence=pic['licence'], source_url=pic.get('source_url', ''), author=pic.get('author', ''))
    return out


def check_brief(brief: dict, registry: dict, base: Path | None = None) -> tuple[dict, list[dict], tuple[int, int]]:
    style_id = brief.get('style_id')
    if style_id not in registry:
        raise ValueError(f'style_id "{style_id}" is not in Claude\'s code library. Code styles: {sorted(registry)}. '
                         'Codex-only styles need built-in ImageGen (prepare_plan.py).')
    style = registry[style_id]
    if style.get('status') != 'ready' or not (SKILL / 'code-styles' / style['template']).is_file():
        raise ValueError(f'{style_id}: code template is not ready.')
    _, dims = _resolve_canvas(brief)
    slides = brief.get('slides')
    validate_slide_count(slides, brief.get('more_slides_requested', False))
    if style.get('picture_required') and len((brief.get('purpose') or '').split()) < 5:
        raise ValueError('Brief needs "purpose": who the post is for and what they should do after reading '
                         '(pictures are checked against it; references/image-relevance.md).')
    caption_errors = lint_dealdock_copy(brief.get('caption', '') or '')
    if caption_errors:
        raise ValueError('Caption: ' + ' '.join(caption_errors))
    out = []
    for n, raw in enumerate(slides, 1):
        role = raw.get('role') or ('cover' if n == 1 else 'close' if n == len(slides) else 'content')
        if role not in VALID_SLIDE_ROLES:
            raise ValueError(f'Slide {n}: unknown role {role}.')
        if role not in style['roles']:
            raise ValueError(f'Slide {n}: {style_id} has no layout for role "{role}" (has {style["roles"]}).')
        headline, body = raw.get('headline', ''), raw.get('body', '') or ''
        bg = raw.get('background') or style['default_background']
        if not isinstance(bg, str) or not re.fullmatch(r'#[0-9a-fA-F]{6}', bg):
            raise ValueError(f'Slide {n}: background must be a six-digit hex like #FAF6EF.')
        if contrast(bg, ink_for(bg)) < 4.5:
            raise ValueError(f'Slide {n}: background {bg} is too mid-tone for readable text; use a lighter or darker colour '
                             f'(suggested: {style["suggested_backgrounds"]}).')
        errors = lint_dealdock_slide(headline, body, bg, brief.get('is_product_post', False))
        if errors:
            raise ValueError(f'Slide {n}: ' + ' '.join(errors))
        if len(headline.split()) > style['max_headline_words']:
            raise ValueError(f'Slide {n}: headline has {len(headline.split())} words; {style_id} allows {style["max_headline_words"]}.')
        if len(body.split()) > style['max_body_words']:
            raise ValueError(f'Slide {n}: body has {len(body.split())} words; {style_id} allows {style["max_body_words"]}.')
        out.append({'role': role, 'headline': headline, 'body': body, 'background': bg,
                    'image_description': raw.get('image_description', ''),
                    'picture': check_picture(n, raw, style, base)})
    return style, out, dims


def write_cutout_request(brief_path: Path, slides: list[dict], style: dict) -> Path:
    piece = brief_path.parent
    lines = [f'# Cutout request: {piece.name}', '',
             'For an agent with built-in ImageGen (Codex). Make one transparent PNG per row, isolated object only:',
             'no text, no logos, no hands or faces, soft natural shadow, greyscale or muted colour that suits '
             f'{style["name"]}. Square, at least 800 x 800. Save to the path in the row, then tell Claude to re-render.', '',
             '| File | Object |', '|---|---|']
    for n, s in enumerate(slides, 1):
        if s['image_description'].strip():
            lines.append(f'| cutouts/slide-{n:02}.png | {s["image_description"].strip()} |')
    path = piece / 'cutouts-request.md'
    path.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    return path


STOP = set('a an the and or of to in on with as is are be for from that this its it one by at into not no only just'.split())


def search_terms(text: str) -> str:
    words = [w.strip('.,;:"()').lower() for w in text.split()]
    return ' '.join([w for w in words if w and w not in STOP and len(w) > 2][:6])


def write_image_request(brief_path: Path, brief: dict, slides: list[dict]) -> Path:
    piece = brief_path.parent
    lines = [f'# Image request: {piece.name}', '',
             f'Purpose: {brief.get("purpose", "(add a purpose to the brief)")}', '',
             'For Claude (code route) when a drawn object cannot do the slide\'s job. Rules: references/image-relevance.md.',
             'Search only Unsplash, Pexels, Pixabay or Wikimedia Commons (CC0 / public domain / CC BY).',
             'Faceless, no logos, brand products, watermarks or readable third-party text.',
             '**Ask the team before downloading** (file name, page link, licence, size). Save to the path below, then set the',
             'slide\'s picture to {"kind": "file", "path": ..., "source_url": ..., "licence": ..., "author": ..., "why": ...}.', '',
             '| Slide | Headline | Picture job | Search terms | Save as |', '|---|---|---|---|---|']
    for n, s in enumerate(slides, 1):
        job = s['picture'].get('why') or s['image_description'].strip()
        if s['picture']['kind'] == 'none' and s['picture'].get('why'):
            continue
        lines.append(f'| {n} | {s["headline"]} | {job} | {search_terms(s["image_description"] or job)} | images/slide-{n:02}.jpg |')
    path = piece / 'images-request.md'
    path.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    return path


def write_picture_check(out_dir: Path, brief: dict, slides: list[dict]) -> Path:
    lines = ['# Picture check', '', f'Purpose: {brief.get("purpose", "")}', '',
             'Look at each rendered slide. Fits? = yes only if the picture shows this slide\'s point, helps the purpose,',
             'makes no claim the copy does not support, is distinct from the other slides, is faceless with no logos or',
             'watermarks, and does not crowd the text (references/image-relevance.md). Replace any "no" before delivery.', '',
             '| Slide | Headline | Picture | Why | Fits? |', '|---|---|---|---|---|']
    for n, s in enumerate(slides, 1):
        p = s['picture']
        what = {'icon': f'drawn {p.get("name")}', 'person': 'drawn person', 'none': 'none',
                'file': f'{Path(p.get("path", "")).name} ({p.get("licence")}, {p.get("source_url") or "own"})'}.get(p['kind'], p['kind'])
        lines.append(f'| {n} | {s["headline"]} | {what} | {p.get("why", "")} |  |')
    path = out_dir / 'picture-check.md'
    path.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    return path


def render(brief_path: Path, out_dir: Path) -> list[Path]:
    brief = json.loads(brief_path.read_text(encoding='utf-8-sig'))
    style, slides, (w, h) = check_brief(brief, load_registry(), brief_path.parent)
    if not (STUDIO / 'node_modules').is_dir():
        raise RuntimeError('video-studio has no node_modules. Run: python content-head/tools/setup.py')
    cut_dir = brief_path.parent / 'cutouts'
    job, outs = [], []
    for n, s in enumerate(slides, 1):
        props = {'styleId': brief['style_id'], 'width': w, 'height': h, 'index': n, 'total': len(slides),
                 'slide': {k: s[k] for k in ('role', 'headline', 'body', 'background')}}
        pic = s['picture']
        cut = cut_dir / f'slide-{n:02}.png'
        if pic['kind'] == 'file':
            f = Path(pic['path'])
            props['cutout'] = f'data:{IMAGE_EXT[f.suffix.lower()]};base64,' + base64.b64encode(f.read_bytes()).decode()
        elif pic['kind'] == 'none' and pic.get('why'):
            props['noPicture'] = True
        elif cut.is_file() and 'file' in style.get('picture_kinds', []):
            props['cutout'] = 'data:image/png;base64,' + base64.b64encode(cut.read_bytes()).decode()
        if pic['kind'] == 'icon':
            props['icon'] = pic['name']
        target = (out_dir / f'slide-{n:02}.png').resolve()
        job.append({'props': props, 'out': str(target)})
        outs.append(target)
    out_dir.mkdir(parents=True, exist_ok=True)
    write_picture_check(out_dir, brief, slides)
    with tempfile.TemporaryDirectory() as tmp:
        job_file = Path(tmp) / 'job.json'
        job_file.write_text(json.dumps({'slides': job}), encoding='utf-8')
        node = shutil.which('node') or 'node'
        subprocess.run([node, 'tools/render-stills.mjs', str(job_file)], cwd=STUDIO, check=True)
    return outs


def contact_sheet(paths: list[Path], out: Path) -> Path:
    from PIL import Image
    thumbs = [Image.open(p).convert('RGB') for p in paths]
    tw = 432
    th = round(thumbs[0].height * tw / thumbs[0].width)
    gap = 24
    sheet = Image.new('RGB', (gap + len(thumbs) * (tw + gap), th + 2 * gap), '#DDDDDD')
    for i, im in enumerate(thumbs):
        sheet.paste(im.resize((tw, th), Image.LANCZOS), (gap + i * (tw + gap), gap))
    sheet.save(out)
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('brief', type=Path)
    parser.add_argument('--out-dir', type=Path, help='Folder for slide-NN.png and sheet.png')
    parser.add_argument('--request-cutouts', action='store_true', help='Write cutouts-request.md for an ImageGen agent')
    parser.add_argument('--request-images', action='store_true', help='Write images-request.md for sourcing images online (Claude)')
    args = parser.parse_args()
    try:
        brief = json.loads(args.brief.read_text(encoding='utf-8-sig'))
        style, slides, _ = check_brief(brief, load_registry(), args.brief.parent)
        if args.request_images:
            print(f'Wrote {write_image_request(args.brief, brief, slides)}. Nothing downloaded: ask the team before downloading.')
            return
        if args.request_cutouts:
            print(f'Wrote {write_cutout_request(args.brief, slides, style)}. Nothing rendered, nothing sent.')
            return
        if not args.out_dir:
            parser.error('--out-dir is required to render.')
        outs = render(args.brief, args.out_dir)
    except (ValueError, KeyError) as error:
        parser.error(str(error))
    sheet = contact_sheet(outs, args.out_dir / 'sheet.png')
    print(f'Rendered {len(outs)} slides with code style {style["id"]} + {sheet.name} + picture-check.md '
          '(fill in "Fits?"). Nothing posted or sent.')


if __name__ == '__main__':
    main()
