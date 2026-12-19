"""Read-only image analyzer and visual-diff helper for REG (REA for Images).

Extracts measurable visual evidence (dimensions, aspect ratio, dominant hex
palette, luminance profile, and 3x3 spatial activity grid) and compares a
generated output against its reference. Never modifies or renders artwork.
"""

import argparse
from dataclasses import dataclass
import json
import math
from pathlib import Path
from typing import Any
from PIL import Image, ImageFilter, ImageStat


@dataclass
class _ColorCluster:
    rgb: tuple[int, int, int]
    count: int


GRID_LABELS = (
    'top-left', 'top-center', 'top-right',
    'mid-left', 'mid-center', 'mid-right',
    'bottom-left', 'bottom-center', 'bottom-right',
)


def _load_rgb(path: Path) -> tuple[Image.Image, dict[str, Any]]:
    if not path.is_file():
        raise FileNotFoundError(f'Image file not found: {path}')
    with Image.open(path) as img:
        meta: dict[str, Any] = {
            'file': str(path),
            'format': img.format or path.suffix.lstrip('.').upper(),
            'color_mode': img.mode,
            'dimensions': [img.width, img.height],
        }
        if 'A' in img.getbands():
            rgba = img.convert('RGBA')
            bg = Image.new('RGBA', rgba.size, (255, 255, 255, 255))
            rgb = Image.alpha_composite(bg, rgba).convert('RGB')
        else:
            rgb = img.convert('RGB')
    return rgb, meta


def _aspect_info(width: int, height: int) -> dict:
    divisor = math.gcd(width, height)
    decimal = round(width / height, 4)
    if abs(width - height) / max(width, height) <= 0.02:
        orientation = 'square'
    elif width > height:
        orientation = 'landscape'
    else:
        orientation = 'portrait'
    return {
        'exact_ratio': f'{width // divisor}:{height // divisor}',
        'decimal': decimal,
        'orientation': orientation,
    }


def _extract_palette(rgb: Image.Image, max_colors: int = 6) -> list[dict[str, Any]]:
    sample = rgb.copy()
    sample.thumbnail((256, 256), Image.Resampling.LANCZOS)
    raw_k = min(max(max_colors * 3, 12), 32)
    quantized = sample.quantize(colors=raw_k, method=Image.Quantize.MEDIANCUT)
    raw_palette = quantized.getpalette() or []
    raw_counts = quantized.getcolors(maxcolors=raw_k) or []
    indexed_counts: list[tuple[int, int]] = [
        (count, color_idx)
        for count, color_idx in raw_counts
        if isinstance(color_idx, int)
    ]
    total = sum(count for count, _ in indexed_counts) or 1

    clusters: list[_ColorCluster] = []
    for count, idx in sorted(indexed_counts, reverse=True):
        base = idx * 3
        if base + 2 >= len(raw_palette):
            continue
        r, g, b = raw_palette[base], raw_palette[base + 1], raw_palette[base + 2]
        merged = False
        for existing in clusters:
            er, eg, eb = existing.rgb
            if math.sqrt((r - er) ** 2 + (g - eg) ** 2 + (b - eb) ** 2) < 24:
                existing.count += count
                merged = True
                break
        if not merged:
            clusters.append(_ColorCluster(rgb=(r, g, b), count=count))

    clusters.sort(key=lambda item: item.count, reverse=True)
    return [
        {
            'hex': f'#{c.rgb[0]:02X}{c.rgb[1]:02X}{c.rgb[2]:02X}',
            'share': round(c.count / total, 4),
        }
        for c in clusters[:max_colors]
    ]


def _luminance_profile(rgb: Image.Image) -> dict[str, Any]:
    sample = rgb.copy()
    sample.thumbnail((256, 256), Image.Resampling.LANCZOS)
    gray = sample.convert('L')
    stat = ImageStat.Stat(gray)
    raw_bytes = sample.tobytes()
    total = (len(raw_bytes) // 3) or 1
    near_white = 0
    near_dark = 0
    for i in range(0, len(raw_bytes), 3):
        r, g, b = raw_bytes[i], raw_bytes[i + 1], raw_bytes[i + 2]
        if r >= 240 and g >= 240 and b >= 240:
            near_white += 1
        if r <= 30 and g <= 30 and b <= 30:
            near_dark += 1
    mean_luma = round(stat.mean[0], 2)
    if mean_luma >= 185:
        field_tone = 'light'
    elif mean_luma <= 75:
        field_tone = 'dark'
    else:
        field_tone = 'mid'
    return {
        'mean': mean_luma,
        'std_dev': round(stat.stddev[0], 2),
        'near_white_share': round(near_white / total, 4),
        'near_dark_share': round(near_dark / total, 4),
        'field_tone': field_tone,
    }


def _spatial_grid(rgb: Image.Image) -> dict:
    sample = rgb.copy()
    sample.thumbnail((300, 300), Image.Resampling.LANCZOS)
    gray = sample.convert('L')
    edges = gray.filter(ImageFilter.FIND_EDGES)
    w, h = sample.size
    col_bounds = [0, w // 3, (2 * w) // 3, w]
    row_bounds = [0, h // 3, (2 * h) // 3, h]
    cells = {}
    for r_idx in range(3):
        for c_idx in range(3):
            box = (col_bounds[c_idx], row_bounds[r_idx], col_bounds[c_idx + 1], row_bounds[r_idx + 1])
            label = GRID_LABELS[r_idx * 3 + c_idx]
            edge_mean = ImageStat.Stat(edges.crop(box)).mean[0]
            luma_mean = ImageStat.Stat(gray.crop(box)).mean[0]
            cells[label] = {
                'edge_activity': round(edge_mean / 255.0, 4),
                'mean_luma': round(luma_mean, 1),
            }
    return cells


def analyze_image(path: Path, max_colors: int = 6) -> dict:
    """Return objective visual measurements for a single image file."""
    rgb, meta = _load_rgb(path)
    w, h = meta['dimensions']
    return {
        **meta,
        'aspect_ratio': _aspect_info(w, h),
        'palette': _extract_palette(rgb, max_colors=max_colors),
        'luminance': _luminance_profile(rgb),
        'spatial_grid_3x3': _spatial_grid(rgb),
    }


def _hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    value = hex_color.lstrip('#')
    return int(value[0:2], 16), int(value[2:4], 16), int(value[4:6], 16)


def _palette_distance(pal_a: list[dict], pal_b: list[dict]) -> float:
    if not pal_a or not pal_b:
        return 1.0
    rgb_b = [_hex_to_rgb(c['hex']) for c in pal_b]
    max_dist = math.sqrt(3 * (255 ** 2))
    weighted = 0.0
    total_share = sum(c['share'] for c in pal_a) or 1.0
    for entry in pal_a:
        r1, g1, b1 = _hex_to_rgb(entry['hex'])
        nearest = min(
            math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2)
            for r2, g2, b2 in rgb_b
        )
        weighted += (entry['share'] / total_share) * (nearest / max_dist)
    return round(weighted, 4)


def compare_images(reference_path: Path, generated_path: Path, max_colors: int = 6) -> dict:
    """Compare a generated image against its reference on measurable traits."""
    ref = analyze_image(reference_path, max_colors=max_colors)
    gen = analyze_image(generated_path, max_colors=max_colors)
    ratio_delta = round(abs(ref['aspect_ratio']['decimal'] - gen['aspect_ratio']['decimal']), 4)
    grid_diff = round(
        sum(
            abs(ref['spatial_grid_3x3'][k]['edge_activity'] - gen['spatial_grid_3x3'][k]['edge_activity'])
            for k in GRID_LABELS
        ) / len(GRID_LABELS),
        4,
    )
    return {
        'reference': ref,
        'generated': gen,
        'comparison': {
            'aspect_ratio_delta': ratio_delta,
            'aspect_ratio_match': ratio_delta <= 0.03,
            'near_white_share_delta': round(
                gen['luminance']['near_white_share'] - ref['luminance']['near_white_share'], 4
            ),
            'luminance_mean_delta': round(
                gen['luminance']['mean'] - ref['luminance']['mean'], 2
            ),
            'palette_distance': _palette_distance(gen['palette'], ref['palette']),
            'spatial_activity_mae': grid_diff,
        },
    }


def scaffold_style_spec(image_path: Path, style_id: str, name: str, max_colors: int = 6) -> dict:
    """Create a starter clean-room style-spec JSON populated with measured evidence."""
    analysis = analyze_image(image_path, max_colors=max_colors)
    top_zones = sorted(
        analysis['spatial_grid_3x3'].items(),
        key=lambda item: item[1]['edge_activity'],
        reverse=True,
    )[:3]
    zone_summary = ', '.join(f'{k} ({v["edge_activity"]})' for k, v in top_zones)
    palette_hexes = [c['hex'] for c in analysis['palette']]
    if len(palette_hexes) < 2:
        palette_hexes = (palette_hexes + ['#FFFFFF', '#111111'])[:2]
    return {
        'id': style_id,
        'name': name,
        'origin': 'reverse-engineered',
        'source': {
            'reference_file': str(image_path),
            'inspection_status': 'measured via analyze_reference.py; complete visual inspection fields before generation',
            'notes': '',
        },
        'observed_evidence': {
            'dimensions': analysis['dimensions'],
            'aspect_ratio': f"{analysis['aspect_ratio']['exact_ratio']} ({analysis['aspect_ratio']['orientation']})",
            'visual_hierarchy': 'TODO: describe 1st/2nd/3rd read order observed in screenshot.',
            'medium_and_texture': 'TODO: describe observed photo/illustration/paper/grain/lighting treatment.',
            'measured_palette': analysis['palette'],
            'whitespace_share': analysis['luminance']['near_white_share'],
            'zone_balance': f'Highest edge-activity cells: {zone_summary}',
        },
        'image_policy': 'required',
        'image_kinds': ['TODO: e.g. isolated object cutout / type-only / photo + ink marks'],
        'composition': 'TODO: describe anchor zones, negative space and overlap rules.',
        'typography': {
            'headline_anatomy': 'TODO: describe weight, width, case, serif/sans, tilt/rhythm.',
            'supporting_copy': 'TODO: describe secondary text size/weight/placement.',
            'font_identity_verified': False,
        },
        'palette': {
            'background_role': f"{analysis['luminance']['field_tone']} field (mean luma {analysis['luminance']['mean']})",
            'text_role': 'TODO: specify high-contrast ink color role.',
            'accent_role': 'TODO: specify concentrated accent color usage, if any.',
            'examples': palette_hexes,
        },
        'prompt_dna': 'TODO: summarize the visual grammar in 1-2 sentences without source subjects.',
        'do_not_copy': 'TODO: list source headline, brands, handles, faces, mascots, claims, UI chrome and watermarks to exclude.',
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('image', type=Path, help='Primary reference image path.')
    parser.add_argument('--compare', type=Path, help='Generated image path to compare against reference.')
    parser.add_argument('--scaffold', type=Path, help='Write a starter style-spec JSON populated with measurements.')
    parser.add_argument('--id', dest='style_id', default='custom-style', help='Kebab-case ID for --scaffold.')
    parser.add_argument('--name', default='Custom Reverse-Engineered Style', help='Display name for --scaffold.')
    parser.add_argument('--colors', type=int, default=6, help='Number of dominant palette colors (default: 6).')
    parser.add_argument('--out', type=Path, help='Optional JSON output path.')
    args = parser.parse_args()

    if args.compare and args.scaffold:
        parser.error('Use either --compare or --scaffold, not both.')
    if args.compare:
        payload = compare_images(args.image, args.compare, max_colors=args.colors)
    elif args.scaffold:
        payload = scaffold_style_spec(args.image, args.style_id, args.name, max_colors=args.colors)
        if args.scaffold.exists():
            parser.error('Scaffold output exists; choose a new filename to preserve prior specs.')
        args.scaffold.parent.mkdir(parents=True, exist_ok=True)
        args.scaffold.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
        print(f'Wrote clean-room style spec scaffold to {args.scaffold}')
        return
    else:
        payload = analyze_image(args.image, max_colors=args.colors)

    rendered = json.dumps(payload, ensure_ascii=False, indent=2)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(rendered, encoding='utf-8')
        print(f'Wrote analysis to {args.out}')
    else:
        print(rendered)


if __name__ == '__main__':
    main()
