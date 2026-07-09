import json
import re
from dataclasses import dataclass
from datetime import date

from anthropic import Anthropic

from config import (
    CALCULATOR_LINKS,
    CATEGORIES,
    CLAUDE_MODEL,
    SITE_DOMAIN,
    SITE_NAME,
)
from scraper import ScrapedPost


@dataclass
class GeneratedPost:
    slug: str
    title: str
    description: str
    date: str
    category: str
    keywords: list[str]
    image: str
    calculator_href: str
    calculator_label: str
    content: str
    cover_headline: str
    cover_subline: str
    infographic_title: str
    infographic_points: list[str]


SYSTEM_PROMPT = f"""당신은 {SITE_NAME} ({SITE_DOMAIN})의 SEO 전문 세무·보험 블로그 에디터입니다.

역할:
- 입력된 '참고 원문'은 아이디어·팩트 확인용입니다.
- 절대 표현·문장·구조를 복사하지 말고, 완전히 새로운 고품질 한국어 글로 재작성하세요.
- tax.ehfrhfo.com 계산기 사이트 톤: 명확, 실용, 숫자 예시, 2026년 기준.
- 저작권 친화적: 사실은 유지하되 서술·구성·예시·FAQ는 100% 오리지널.

출력은 반드시 JSON 하나만. 마크다운 코드블록 없이 순수 JSON.

JSON 스키마:
{{
  "slug": "english-kebab-case-slug",
  "title": "SEO 제목 35~55자",
  "description": "메타 description 120~160자",
  "category": "{'|'.join(CATEGORIES)} 중 하나",
  "keywords": ["키워드5~8개"],
  "cover_headline": "커버 이미지용 짧은 제목",
  "cover_subline": "커버 이미지용 부제",
  "infographic_title": "본문 인포그래픽 제목",
  "infographic_points": ["핵심 포인트3~5개"],
  "content_markdown": "frontmatter 제외 본문 markdown"
}}

본문 markdown 규칙:
1. 첫 문단은 독자 후킹 + 주제 정의
2. blockquote로 핵심 요약 1개 (> **핵심 요약:** ...)
3. ## / ### 제목 구조 4~7섹션
4. 구체적 금액·요율·예시 포함
5. 비교가 필요하면 markdown table 사용
6. 내부 링크 2~4개: /, /freelancer, /business, /employee, /blog/...
7. ## FAQ 또는 ## 자주 묻는 질문 2~3개
8. 마무리 + 계산기 CTA
9. 원문과 문장 유사도가 높아 보이는 표현 금지
10. 본문 길이 900~1800자(공백 포함) 한국어

category별 추천 계산기:
- 프리랜서 → /freelancer
- 개인사업자 → /business
- 직장인 → /employee
- 4대보험/연말정산 → /
"""


def _load_existing_titles(existing_posts: list[dict]) -> str:
    if not existing_posts:
        return "없음"
    return "\n".join(f"- {p['title']}" for p in existing_posts[:40])


def _parse_json_response(raw: str) -> dict:
    text = raw.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    return json.loads(text)


def rewrite_with_claude(
    source: ScrapedPost,
    existing_posts: list[dict],
    api_key: str,
) -> GeneratedPost:
    client = Anthropic(api_key=api_key)

    user_prompt = f"""참고 원문 URL: {source.url}
참고 원문 제목: {source.title}

이미 게시된 글 제목(중복 주제 피하기):
{_load_existing_titles(existing_posts)}

참고 원문 본문:
---
{source.text}
---

위 원문을 참고만 하고, {SITE_DOMAIN} 스타일의 완전히 새로운 SEO 블로그 글로 JSON 생성.
같은 글이면 안 됩니다. 제목·구성·문장·예시 모두 새로 작성.
오늘 날짜: {date.today().isoformat()}
"""

    message = client.messages.create(
        model=CLAUDE_MODEL,
        max_tokens=8000,
        temperature=0.9,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_prompt}],
    )

    text_blocks = [block.text for block in message.content if block.type == "text"]
    if not text_blocks:
        raise RuntimeError("Claude API 응답이 비어 있습니다.")

    data = _parse_json_response("\n".join(text_blocks))

    category = data["category"]
    if category not in CATEGORIES:
        category = "4대보험"

    slug = re.sub(r"[^a-z0-9-]", "", data["slug"].lower())
    if not slug:
        raise RuntimeError("slug 생성 실패")

    calc_href = CALCULATOR_LINKS[category]
    calc_label = {
        "/freelancer": "프리랜서 계산기",
        "/business": "개인사업자 계산기",
        "/employee": "근로소득자 계산기",
        "/": "실수령액 계산기",
    }[calc_href]

    return GeneratedPost(
        slug=slug,
        title=data["title"],
        description=data["description"],
        date=date.today().isoformat(),
        category=category,
        keywords=data.get("keywords", [])[:10],
        image=f"/blog/{slug}.svg",
        calculator_href=calc_href,
        calculator_label=calc_label,
        content=data["content_markdown"].strip(),
        cover_headline=data.get("cover_headline", data["title"][:24]),
        cover_subline=data.get("cover_subline", data["description"][:36]),
        infographic_title=data.get("infographic_title", "핵심 정리"),
        infographic_points=data.get("infographic_points", [])[:5],
    )
