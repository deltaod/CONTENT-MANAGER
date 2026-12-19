"""DealDock copy, claims, and brand-rule linter for REG artwork briefs.

Enforces hard rules from DealDock's anti-ai-slop.md, offer-and-claims.md,
brand-voice.md, and rejected-and-preferences.md.
"""

import re

# Hard-banned AI slop words/phrases from anti-ai-slop.md (section 6 Step A).
BANNED_SLOP_PATTERN = re.compile(
    r'\b(?:'
    r'delve|tapestry|testament|pivotal|realm|elevate|unlock|unleash|empower|'
    r'seamless(?:ly)?|leverag(?:e|ing)|harness|robust|game[- ]changer|level up|'
    r'supercharge|journey|embark|foster|underscore|showcase|crucial|vital|'
    r'intricate|ever[- ]evolving|fast[- ]paced|in today\'?s|in a world where|'
    r'dive (?:in|deep)|buckle up|here\'?s the (?:thing|kicker|truth)|'
    r'the truth is|let that sink in|read that again|plot twist|'
    r'nobody talks about|viral formula|the algorithm (?:loves|hates)|'
    r'guaranteed|10x|hey guys|in conclusion|in summary|to sum up|'
    r'at the end of the day|it\'?s (?:important|worth) (?:to note|noting)|'
    r'whether you\'?re|imagine a world|serves as|stands as|'
    r'experts (?:say|agree)|studies show|research (?:shows|suggests)'
    r')\b',
    re.IGNORECASE,
)

# Banned formatting tells from anti-ai-slop.md.
BANNED_SYMBOLS_PATTERN = re.compile(r'[—→≈✅🚀✨💡👉🔥]')

# Negative parallelism ("It's not X. It's Y." / "Not just X, but Y.").
NEGATIVE_PARALLELISM_PATTERN = re.compile(
    r"(?:it'?s|this is)n'?t\s+(?:just\s+|about\s+)?[^.]{1,40}\.\s*(?:it'?s|this is)|"
    r'not just\s+[^,]{1,40},\s*but\b',
    re.IGNORECASE,
)

# Forbidden DealDock product/claims rules from offer-and-claims.md & rejected-and-preferences.md.
FORBIDDEN_CLAIMS_PATTERN = re.compile(
    r'\b(?:'
    r'scam detection|detects? scams?|stops? scams?|'
    r'coming soon|auto[- ]?send|autopilot|sends? automatically|'
    r'manta scout'
    r')\b',
    re.IGNORECASE,
)

# Forbidden DealDock subscription price mentions in public content.
FORBIDDEN_PRICE_PATTERN = re.compile(
    r'(?:₹|rs\.?\s*)4[,.]?000\s*(?:/\s*mo|a month|per month)?|'
    r'\$\s*(?:49|99|179)\s*(?:/\s*mo|a month|per month)',
    re.IGNORECASE,
)

DISALLOWED_FULL_CANVAS_HEXES = {'#FF7A1A', '#F9D84A'}
ON_ART_SOURCE_LABEL = re.compile(
    r'^\s*(?:sources?|references?|citations?|credits?|courtesy|data source|image credit|from)\s*[:：]',
    re.IGNORECASE | re.MULTILINE,
)
ON_ART_DISCLAIMER = re.compile(
    r'\b(?:not (?:legal(?: or tax)?|tax|financial) advice|for (?:educational|informational) purposes only|'
    r'disclaimer\s*[:：])',
    re.IGNORECASE,
)


def lint_on_art_sources(headline: str, body: str) -> list[str]:
    """Catch explicit credits and disclaimers in every design mode."""
    if ON_ART_SOURCE_LABEL.search(f'{headline}\n{body}'):
        return ['Source names, references and credits belong in captions/research notes, never on artwork.']
    if ON_ART_DISCLAIMER.search(f'{headline}\n{body}'):
        return ['Disclaimers belong in captions, never on artwork.']
    return []


def lint_dealdock_slide(
    headline: str,
    body: str,
    background: str,
    is_product_post: bool = False,
) -> list[str]:
    """Return a list of DealDock copy/claims/color violations for one slide."""
    errors: list[str] = lint_on_art_sources(headline, body)
    combined = f'{headline}\n{body}'

    if re.search(r'\bdeal\s?dock\b', combined, re.IGNORECASE):
        errors.append('Owner currently omits DealDock from on-art text.')

    errors.extend(lint_dealdock_copy(combined))

    if background.upper() in DISALLOWED_FULL_CANVAS_HEXES:
        errors.append(
            f'Background {background} is a disallowed full-canvas field. Use a style-led palette with restrained orange accents or tints when useful; other colors may lead. Never yellow.'
        )

    return errors


def lint_dealdock_copy(combined: str) -> list[str]:
    """Check wording shared by artwork and captions."""
    errors = []
    slop_match = BANNED_SLOP_PATTERN.search(combined)
    if slop_match:
        errors.append(f'Banned AI-slop phrase in copy: "{slop_match.group(0)}" (see anti-ai-slop.md).')

    symbol_match = BANNED_SYMBOLS_PATTERN.search(combined)
    if symbol_match:
        errors.append(f'Banned formatting symbol "{symbol_match.group(0)}" in copy (no em-dash, arrow, or emoji bullets).')

    if NEGATIVE_PARALLELISM_PATTERN.search(combined):
        errors.append('Banned negative-parallelism pattern ("It is not X. It is Y." / "Not just X, but Y.") in copy.')

    claim_match = FORBIDDEN_CLAIMS_PATTERN.search(combined)
    if claim_match:
        errors.append(f'Forbidden DealDock claim/term in copy: "{claim_match.group(0)}" (see offer-and-claims.md).')

    price_match = FORBIDDEN_PRICE_PATTERN.search(combined)
    if price_match:
        errors.append(f'DealDock subscription price "{price_match.group(0)}" must never appear in content (see offer-and-claims.md).')

    return errors
