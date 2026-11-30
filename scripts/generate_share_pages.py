#!/usr/bin/env python3
"""Generate per-salsing share pages with real link-preview metadata.

GitHub Pages is static and preview bots (Telegram, Slack, etc.) do not run
JavaScript, so a single ``share.html?id=<n>`` shell cannot expose the salsing's
own title and opening text. This script reads ``news-data.json`` and writes
``s/<id>/index.html`` pages with that text baked into the HTML.

``share.html`` is the template: the generated pages keep its shell, styles and
scripts, but replace the title/OG/Twitter tags. The Pages workflow runs this
before uploading the artifact. The output directory is gitignored.
"""

from __future__ import annotations

import html
import json
import re
import shutil
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = "https://fullsalsing.com"
EXCERPT_LIMIT = 200


def plain_text(value: Any) -> str:
    """Turn salsing HTML-ish content into one clean line of plain text."""
    text = re.sub(r"<[^>]+>", " ", str(value or ""))
    text = html.unescape(text)
    text = re.sub(r"[*`]", "", text)
    return re.sub(r"\s+", " ", text).strip()


def excerpt(value: Any, limit: int = EXCERPT_LIMIT) -> str:
    text = plain_text(value)
    if len(text) <= limit:
        return text
    cut = text[:limit]
    if " " in cut:
        cut = cut.rsplit(" ", 1)[0]
    return cut.rstrip(" ,.;:-") + "…"


def attr(value: Any) -> str:
    return html.escape(str(value), quote=True)


def replace_once(text: str, old: str, new: str, label: str) -> str:
    if old not in text:
        raise SystemExit(f"generate_share_pages.py: could not find {label} in share.html")
    return text.replace(old, new, 1)


def replace_meta(text: str, key: str, content: str, *, prop: bool) -> str:
    kind = "property" if prop else "name"
    pattern = rf'<meta {kind}="{re.escape(key)}" content="[^"]*">'
    replacement = f'<meta {kind}="{key}" content="{attr(content)}">'
    new_text, count = re.subn(pattern, replacement, text, count=1)
    if count != 1:
        raise SystemExit(f'generate_share_pages.py: could not find {kind}="{key}" in share.html')
    return new_text


def build_page(template: str, item: dict[str, Any]) -> str:
    item_id = str(item.get("id")).strip()
    title = plain_text(item.get("title")) or "FULL Salsing"
    description = excerpt(item.get("content")) or (
        "Sensationalist tech news, programming gossip, and AI drama. Where tech gets spicy."
    )
    canonical = f"{SITE_URL}/s/{item_id}/"

    page = template
    page = re.sub(
        r"<title>.*?</title>",
        f"<title>{attr(title)} — FULL Salsing</title>",
        page,
        count=1,
    )
    page = replace_meta(page, "description", description, prop=False)
    page = replace_meta(page, "og:type", "article", prop=True)
    page = replace_meta(page, "og:title", title, prop=True)
    page = replace_meta(page, "og:description", description, prop=True)
    page = replace_meta(page, "og:url", canonical, prop=True)
    page = replace_meta(page, "twitter:title", title, prop=False)
    page = replace_meta(page, "twitter:description", description, prop=False)

    # /s/<id>/ pages live one level deeper, so point every relative asset at
    # the site root. This also makes share.js's ./news-data.json fetch work.
    page = replace_once(
        page,
        '<meta charset="UTF-8">',
        '<meta charset="UTF-8">\n    <base href="../../">',
        "the charset meta tag",
    )

    # Tell share.js which salsing to render without relying on ?id=.
    page = replace_once(
        page,
        '    <script src="share.js',
        f'    <script>window.SALSING_ID = {json.dumps(item.get("id"))};</script>\n'
        '    <script src="share.js',
        "the share.js script tag",
    )

    page = replace_once(
        page,
        "</head>",
        f'    <link rel="canonical" href="{canonical}">\n</head>',
        "the closing head tag",
    )
    return page


def main() -> None:
    data = json.loads((ROOT / "news-data.json").read_text(encoding="utf-8"))
    news = data.get("news", [])
    template = (ROOT / "share.html").read_text(encoding="utf-8")

    out_dir = ROOT / "s"
    shutil.rmtree(out_dir, ignore_errors=True)

    written = 0
    seen: set[str] = set()
    for item in news:
        raw_id = item.get("id")
        if raw_id is None or raw_id == "":
            continue
        item_id = str(raw_id).strip()
        if not re.fullmatch(r"[A-Za-z0-9_-]+", item_id) or item_id in seen:
            continue
        seen.add(item_id)

        page_dir = out_dir / item_id
        page_dir.mkdir(parents=True, exist_ok=True)
        (page_dir / "index.html").write_text(build_page(template, item), encoding="utf-8")
        written += 1

    print(f"Wrote {written} share pages to {out_dir.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
