import fs from "fs";
import path from "path";

const OUT_DIR = path.join(process.cwd(), "public/blog");

const CATEGORY_STYLE = {
  프리랜서: { accent: "#7C3AED", soft: "#EDE9FE", icon: "3.3%" },
  개인사업자: { accent: "#D97706", soft: "#FEF3C7", icon: "Biz" },
  직장인: { accent: "#3182F6", soft: "#DBEAFE", icon: "Pay" },
  "4대보험": { accent: "#059669", soft: "#D1FAE5", icon: "4 ins" },
  연말정산: { accent: "#E11D48", soft: "#FFE4E6", icon: "Tax" },
};

const posts = [
  {
    slug: "freelancer-33-withholding",
    category: "프리랜서",
    headline: "프리랜서 3.3% 원천징수",
    subline: "실수령액 · 4대보험 공제",
  },
  {
    slug: "2026-4insurance-rates",
    category: "4대보험",
    headline: "2026 4대보험 요율",
    subline: "국민연금 · 건강 · 고용",
  },
  {
    slug: "business-revenue-vs-profit",
    category: "개인사업자",
    headline: "매출 vs 순익",
    subline: "종합소득세 과세 기준",
  },
  {
    slug: "spouse-deduction-2026",
    category: "연말정산",
    headline: "맞벌이 배우자 공제",
    subline: "2026 적용 조건",
  },
  {
    slug: "salary-50m-net-income",
    category: "직장인",
    headline: "연봉 5,000만원",
    subline: "세후 실수령액",
  },
  {
    slug: "salary-60m-net-income",
    category: "직장인",
    headline: "연봉 6,000만원",
    subline: "세후 실수령액",
  },
  {
    slug: "quit-job-freelancer-tax",
    category: "프리랜서",
    headline: "퇴사 후 프리랜서",
    subline: "세금 · 4대보험 변화",
  },
  {
    slug: "side-job-tax-guide",
    category: "프리랜서",
    headline: "부업 · N잡 세금",
    subline: "겸업 소득 정리",
  },
  {
    slug: "freelancer-3m-monthly-net",
    category: "프리랜서",
    headline: "월 300만 프리랜서",
    subline: "3.3% · 4대보험 계산",
  },
  {
    slug: "part-time-net-income",
    category: "직장인",
    headline: "아르바이트 실수령액",
    subline: "3.3% vs 근로소득",
  },
  {
    slug: "business-tax-filing-may",
    category: "개인사업자",
    headline: "5월 종소세 신고",
    subline: "개인사업자 가이드",
  },
  {
    slug: "employee-vs-freelancer-500",
    category: "프리랜서",
    headline: "직장인 vs 프리랜서",
    subline: "월 500만원 비교",
  },
  {
    slug: "child-tax-credit-2026",
    category: "연말정산",
    headline: "자녀세액공제 2026",
    subline: "1명 · 2명 · 3명",
  },
];

function escapeXml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapText(text, maxChars) {
  if (text.length <= maxChars) return [text];
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function buildSvg(post) {
  const style = CATEGORY_STYLE[post.category] ?? CATEGORY_STYLE["4대보험"];
  const headlineLines = wrapText(post.headline, 16);
  const subline = escapeXml(post.subline);
  const category = escapeXml(post.category);

  const headlineSvg = headlineLines
    .map(
      (line, index) =>
        `<text x="80" y="${250 + index * 58}" fill="#111827" font-family="system-ui,sans-serif" font-size="46" font-weight="700">${escapeXml(line)}</text>`,
    )
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg-${post.slug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="${style.soft}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg-${post.slug})"/>
  <rect x="48" y="48" width="1104" height="534" rx="32" fill="#FFFFFF" opacity="0.72"/>
  <rect x="80" y="80" width="104" height="104" rx="28" fill="${style.accent}"/>
  <text x="132" y="148" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="28" font-weight="700">${style.icon}</text>
  <rect x="220" y="96" width="120" height="36" rx="18" fill="${style.soft}"/>
  <text x="280" y="120" text-anchor="middle" fill="${style.accent}" font-family="system-ui,sans-serif" font-size="18" font-weight="600">${category}</text>
  ${headlineSvg}
  <text x="80" y="${250 + headlineLines.length * 58 + 10}" fill="#6B7280" font-family="system-ui,sans-serif" font-size="28">${subline}</text>
  <rect x="80" y="430" width="420" height="12" rx="6" fill="${style.soft}"/>
  <rect x="80" y="430" width="280" height="12" rx="6" fill="${style.accent}"/>
  <circle cx="980" cy="470" r="110" fill="${style.soft}"/>
  <circle cx="980" cy="470" r="72" fill="${style.accent}" opacity="0.18"/>
  <text x="980" y="485" text-anchor="middle" fill="${style.accent}" font-family="system-ui,sans-serif" font-size="54" font-weight="700">₩</text>
  <text x="600" y="580" text-anchor="middle" fill="#9CA3AF" font-family="system-ui,sans-serif" font-size="22">tax.ehfrhfo.com · 2026 세금·보험 가이드</text>
</svg>`;
}

fs.mkdirSync(OUT_DIR, { recursive: true });

for (const post of posts) {
  fs.writeFileSync(
    path.join(OUT_DIR, `${post.slug}.svg`),
    buildSvg(post),
    "utf8",
  );
}

console.log(`Generated ${posts.length} blog cover images.`);
