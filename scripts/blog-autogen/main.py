#!/usr/bin/env python3
"""네이버 블로그 URL → Claude 리라이트 → content/blog/*.md + 이미지 자동 생성."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

import yaml
from dotenv import load_dotenv

from config import BLOG_DIR, ENV_FILE
from image_builder import inject_infographic, save_images
from rewriter import GeneratedPost, rewrite_with_claude
from scraper import scrape_naver_blog


def load_existing_posts() -> list[dict]:
    posts: list[dict] = []
    if not BLOG_DIR.exists():
        return posts

    for path in BLOG_DIR.glob("*.md"):
        raw = path.read_text(encoding="utf-8")
        if not raw.startswith("---"):
            continue
        parts = raw.split("---", 2)
        if len(parts) < 3:
            continue
        meta = yaml.safe_load(parts[1]) or {}
        posts.append(
            {
                "slug": path.stem,
                "title": meta.get("title", ""),
                "description": meta.get("description", ""),
            }
        )
    return posts


def build_frontmatter(post: GeneratedPost) -> str:
    data = {
        "title": post.title,
        "description": post.description,
        "date": post.date,
        "category": post.category,
        "image": post.image,
        "keywords": post.keywords,
    }
    return "---\n" + yaml.dump(data, allow_unicode=True, sort_keys=False) + "---"


def save_markdown(post: GeneratedPost, content: str) -> Path:
    BLOG_DIR.mkdir(parents=True, exist_ok=True)
    out_path = BLOG_DIR / f"{post.slug}.md"

    if out_path.exists():
        suffix = post.date.replace("-", "")
        post.slug = f"{post.slug}-{suffix}"
        post.image = f"/blog/{post.slug}.svg"
        out_path = BLOG_DIR / f"{post.slug}.md"

    markdown = f"{build_frontmatter(post)}\n\n{content.strip()}\n"
    out_path.write_text(markdown, encoding="utf-8")
    return out_path


def ensure_unique_slug(slug: str, existing: list[dict]) -> str:
    existing_slugs = {p["slug"] for p in existing}
    if slug not in existing_slugs:
        return slug
    idx = 2
    while f"{slug}-{idx}" in existing_slugs:
        idx += 1
    return f"{slug}-{idx}"


def run(url: str, dry_run: bool = False) -> None:
    load_dotenv(ENV_FILE)
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise SystemExit(
            "ANTHROPIC_API_KEY가 .env에 없습니다.\n"
            "  ANTHROPIC_API_KEY=sk-ant-... 를 추가하세요."
        )

    print(f"1/4 네이버 블로그 본문 추출: {url}")
    scraped = scrape_naver_blog(url)
    print(f"   제목: {scraped.title}")
    print(f"   본문: {len(scraped.text)}자")

    existing = load_existing_posts()
    print("2/4 Claude API 리라이트 중... (30~60초)")
    generated = rewrite_with_claude(scraped, existing, api_key)
    generated.slug = ensure_unique_slug(generated.slug, existing)

    cover_path = f"/blog/{generated.slug}.svg"
    info_path = f"/blog/{generated.slug}-info.svg"

    if not dry_run:
        cover_path, info_path = save_images(
            generated.slug,
            generated.category,
            generated.cover_headline,
            generated.cover_subline,
            generated.infographic_title,
            generated.infographic_points,
        )
        generated.image = cover_path

    body = inject_infographic(
        generated.content,
        info_path,
        generated.infographic_title,
    )

    if dry_run:
        print("\n--- DRY RUN 결과 ---")
        print(build_frontmatter(generated))
        print()
        preview = body[:1500] + ("..." if len(body) > 1500 else "")
        print(preview)
        print(f"\n이미지: {cover_path}, {info_path}")
        return

    out_path = save_markdown(generated, body)
    print(f"3/4 마크다운 저장: {out_path}")
    print(f"4/4 이미지 저장: public/blog/{generated.slug}.svg")

    print("\n완료!")
    print("다음 명령으로 사이트 반영:")
    print("  npm run build")
    print("  npm run dev")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="네이버 블로그 URL → tax.ehfrhfo.com 마크다운 글 자동 생성",
    )
    parser.add_argument("url", nargs="?", help="네이버 블로그 글 URL")
    parser.add_argument("--dry-run", action="store_true", help="파일 저장 없이 미리보기")
    parser.add_argument(
        "--scrape-only",
        action="store_true",
        help="본문 추출만 테스트 (Claude API 미사용)",
    )
    args = parser.parse_args()

    if not args.url:
        parser.error("URL을 입력하세요.")

    if args.scrape_only:
        scraped = scrape_naver_blog(args.url)
        print(f"제목: {scraped.title}")
        print(f"본문 {len(scraped.text)}자\n")
        print(scraped.text[:2000])
        return

    try:
        run(args.url, dry_run=args.dry_run)
    except Exception as exc:  # noqa: BLE001
        print(f"오류: {exc}", file=sys.stderr)
        raise SystemExit(1) from exc


if __name__ == "__main__":
    main()
