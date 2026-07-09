from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BLOG_DIR = ROOT / "content" / "blog"
PUBLIC_BLOG_DIR = ROOT / "public" / "blog"
ENV_FILE = ROOT / ".env"

SITE_NAME = "2026 종합소득세·4대보험 실수령액 계산기"
SITE_DOMAIN = "tax.ehfrhfo.com"

CATEGORIES = ["프리랜서", "개인사업자", "직장인", "4대보험", "연말정산"]

CALCULATOR_LINKS = {
    "프리랜서": "/freelancer",
    "개인사업자": "/business",
    "직장인": "/employee",
    "4대보험": "/",
    "연말정산": "/",
}

CATEGORY_STYLE = {
    "프리랜서": {"accent": "#7C3AED", "soft": "#EDE9FE", "icon": "3.3%"},
    "개인사업자": {"accent": "#D97706", "soft": "#FEF3C7", "icon": "Biz"},
    "직장인": {"accent": "#3182F6", "soft": "#DBEAFE", "icon": "Pay"},
    "4대보험": {"accent": "#059669", "soft": "#D1FAE5", "icon": "4 ins"},
    "연말정산": {"accent": "#E11D48", "soft": "#FFE4E5", "icon": "Tax"},
}

DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
}

CLAUDE_MODEL = "claude-sonnet-4-20250514"
