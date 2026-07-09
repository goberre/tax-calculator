import html
import re

from config import CATEGORY_STYLE, PUBLIC_BLOG_DIR


def _escape(text: str) -> str:
    return html.escape(text, quote=True)


def _wrap_lines(text: str, max_chars: int = 16) -> list[str]:
    words = text.split()
    if not words:
        return [text[:max_chars]]
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if len(candidate) > max_chars and current:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    return lines[:2]


def build_cover_svg(
    slug: str,
    category: str,
    headline: str,
    subline: str,
) -> str:
    style = CATEGORY_STYLE.get(category, CATEGORY_STYLE["4대보험"])
    headline_lines = _wrap_lines(headline, 16)
    headline_svg = "\n  ".join(
        f'<text x="80" y="{250 + idx * 58}" fill="#111827" font-family="system-ui,sans-serif" font-size="46" font-weight="700">{_escape(line)}</text>'
        for idx, line in enumerate(headline_lines)
    )
    subline_y = 250 + len(headline_lines) * 58 + 10

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg-{slug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="{style['soft']}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg-{slug})"/>
  <rect x="48" y="48" width="1104" height="534" rx="32" fill="#FFFFFF" opacity="0.72"/>
  <rect x="80" y="80" width="104" height="104" rx="28" fill="{style['accent']}"/>
  <text x="132" y="148" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="28" font-weight="700">{style['icon']}</text>
  <rect x="220" y="96" width="120" height="36" rx="18" fill="{style['soft']}"/>
  <text x="280" y="120" text-anchor="middle" fill="{style['accent']}" font-family="system-ui,sans-serif" font-size="18" font-weight="600">{_escape(category)}</text>
  {headline_svg}
  <text x="80" y="{subline_y}" fill="#6B7280" font-family="system-ui,sans-serif" font-size="28">{_escape(subline)}</text>
  <rect x="80" y="430" width="420" height="12" rx="6" fill="{style['soft']}"/>
  <rect x="80" y="430" width="280" height="12" rx="6" fill="{style['accent']}"/>
  <circle cx="980" cy="470" r="110" fill="{style['soft']}"/>
  <circle cx="980" cy="470" r="72" fill="{style['accent']}" opacity="0.18"/>
  <text x="980" y="485" text-anchor="middle" fill="{style['accent']}" font-family="system-ui,sans-serif" font-size="54" font-weight="700">₩</text>
  <text x="600" y="580" text-anchor="middle" fill="#9CA3AF" font-family="system-ui,sans-serif" font-size="22">tax.ehfrhfo.com · 2026 세금·보험 가이드</text>
</svg>"""


def build_infographic_svg(
    slug: str,
    category: str,
    title: str,
    points: list[str],
) -> str:
    style = CATEGORY_STYLE.get(category, CATEGORY_STYLE["4대보험"])
    safe_points = [p for p in points if p.strip()][:5]
    if not safe_points:
        safe_points = ["핵심 내용을 요약했습니다"]

    rows = "\n".join(
        f'''  <rect x="80" y="{110 + idx * 78}" width="800" height="62" rx="14" fill="#FFFFFF" stroke="{style['soft']}"/>
  <circle cx="115" cy="{141 + idx * 78}" r="16" fill="{style['accent']}"/>
  <text x="115" y="{147 + idx * 78}" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="16" font-weight="700">{idx + 1}</text>
  <text x="150" y="{147 + idx * 78}" fill="#374151" font-family="system-ui,sans-serif" font-size="22">{_escape(point[:42])}</text>'''
        for idx, point in enumerate(safe_points)
    )

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" rx="24" fill="{style['soft']}"/>
  <text x="480" y="52" text-anchor="middle" fill="{style['accent']}" font-family="system-ui,sans-serif" font-size="26" font-weight="700">{_escape(title[:40])}</text>
{rows}
</svg>"""


def save_images(
    slug: str,
    category: str,
    cover_headline: str,
    cover_subline: str,
    infographic_title: str,
    infographic_points: list[str],
) -> tuple[str, str]:
    PUBLIC_BLOG_DIR.mkdir(parents=True, exist_ok=True)

    cover_path = PUBLIC_BLOG_DIR / f"{slug}.svg"
    info_path = PUBLIC_BLOG_DIR / f"{slug}-info.svg"

    cover_path.write_text(
        build_cover_svg(slug, category, cover_headline, cover_subline),
        encoding="utf-8",
    )
    info_path.write_text(
        build_infographic_svg(slug, category, infographic_title, infographic_points),
        encoding="utf-8",
    )

    return f"/blog/{slug}.svg", f"/blog/{slug}-info.svg"


def inject_infographic(content: str, infographic_path: str, alt: str) -> str:
    marker = "\n\n!["
    image_md = f'\n\n![{alt}]({infographic_path})\n\n'
    if "![ " in content or content.count("![") >= 1:
        return content

    blockquote_end = content.find("\n\n## ")
    if blockquote_end != -1:
        return content[:blockquote_end] + image_md + content[blockquote_end:]

    first_para_end = content.find("\n\n")
    if first_para_end != -1:
        return content[:first_para_end] + image_md + content[first_para_end:]

    return content + image_md
