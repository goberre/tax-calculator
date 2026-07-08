import re
from dataclasses import dataclass
from urllib.parse import parse_qs, urlparse

import requests
from bs4 import BeautifulSoup

from config import DEFAULT_HEADERS


@dataclass
class ScrapedPost:
    url: str
    title: str
    text: str


def _normalize_naver_url(url: str) -> tuple[str, str | None, str | None]:
    parsed = urlparse(url.strip())

    if "blog.naver.com" not in parsed.netloc:
        raise ValueError("네이버 블로그 URL만 지원합니다. 예: https://blog.naver.com/userid/123456")

    blog_id = None
    log_no = None

    if parsed.netloc.startswith("m.blog.naver.com"):
        parts = [p for p in parsed.path.split("/") if p]
        if len(parts) >= 2 and parts[1].isdigit():
            blog_id, log_no = parts[0], parts[1]
    elif "PostView.naver" in parsed.path:
        qs = parse_qs(parsed.query)
        blog_id = (qs.get("blogId") or [None])[0]
        log_no = (qs.get("logNo") or [None])[0]
    else:
        parts = [p for p in parsed.path.split("/") if p]
        if len(parts) >= 2 and parts[1].isdigit():
            blog_id, log_no = parts[0], parts[1]

    if not blog_id or not log_no:
        raise ValueError("blogId/logNo를 URL에서 찾지 못했습니다.")

    mobile_url = f"https://m.blog.naver.com/{blog_id}/{log_no}"
    desktop_url = f"https://blog.naver.com/{blog_id}/{log_no}"
    return mobile_url, blog_id, log_no


def _fetch_html(url: str) -> str:
    response = requests.get(url, headers=DEFAULT_HEADERS, timeout=20)
    response.raise_for_status()
    return response.text


def _extract_from_soup(soup: BeautifulSoup) -> tuple[str, str]:
    for tag in soup(["script", "style", "noscript", "iframe"]):
        tag.decompose()

    title = ""
    og_title = soup.find("meta", property="og:title")
    if og_title and og_title.get("content"):
        title = og_title["content"].strip()
    if not title and soup.title:
        title = soup.title.get_text(strip=True)

    selectors = [
        ".se-main-container",
        "#postViewArea",
        ".post-view",
        ".se_component_wrap",
        "div#viewTypeSelector",
        ".post_ct",
        "#content-area",
    ]

    chunks: list[str] = []
    for selector in selectors:
        for node in soup.select(selector):
            text = node.get_text("\n", strip=True)
            if len(text) > 80:
                chunks.append(text)

    if not chunks:
        body = soup.body.get_text("\n", strip=True) if soup.body else ""
        chunks.append(body)

    text = max(chunks, key=len) if chunks else ""
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]+", " ", text)

    if len(text) < 120:
        raise ValueError("본문 텍스트를 충분히 추출하지 못했습니다. 공개 글 URL인지 확인하세요.")

    return title, text


def _extract_desktop_via_iframe(html: str) -> tuple[str, str]:
    soup = BeautifulSoup(html, "lxml")
    iframe = soup.find("iframe", id="mainFrame")
    if iframe and iframe.get("src"):
        src = iframe["src"]
        if src.startswith("/"):
            src = f"https://blog.naver.com{src}"
        iframe_html = _fetch_html(src)
        iframe_soup = BeautifulSoup(iframe_html, "lxml")
        return _extract_from_soup(iframe_soup)
    return _extract_from_soup(soup)


def scrape_naver_blog(url: str) -> ScrapedPost:
    mobile_url, _, _ = _normalize_naver_url(url)

    try:
        mobile_html = _fetch_html(mobile_url)
        title, text = _extract_from_soup(BeautifulSoup(mobile_html, "lxml"))
    except Exception:
        desktop_html = _fetch_html(url if "m.blog.naver.com" not in url else url.replace("m.blog.naver.com", "blog.naver.com"))
        title, text = _extract_desktop_via_iframe(desktop_html)

    return ScrapedPost(url=url, title=title[:200], text=text[:12000])
