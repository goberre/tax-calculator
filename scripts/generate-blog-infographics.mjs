import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "blog");

const STYLE = {
  프리랜서: { accent: "#7C3AED", soft: "#EDE9FE", bg: "#F5F3FF" },
  개인사업자: { accent: "#D97706", soft: "#FEF3C7", bg: "#FFFBEB" },
  직장인: { accent: "#3182F6", soft: "#DBEAFE", bg: "#EFF6FF" },
  "4대보험": { accent: "#059669", soft: "#D1FAE5", bg: "#ECFDF5" },
  연말정산: { accent: "#E11D48", soft: "#FFE4E6", bg: "#FFF1F2" },
};

function esc(t) {
  return String(t)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrap(title, category, body) {
  const s = STYLE[category] || STYLE["4대보험"];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" rx="24" fill="${s.bg}"/>
  <rect x="32" y="32" width="896" height="476" rx="20" fill="#FFFFFF" opacity="0.85"/>
  <rect x="48" y="48" width="864" height="4" rx="2" fill="${s.accent}"/>
  <text x="480" y="92" text-anchor="middle" fill="${s.accent}" font-family="system-ui,sans-serif" font-size="24" font-weight="700">${esc(title)}</text>
${body}
  <text x="480" y="510" text-anchor="middle" fill="#9CA3AF" font-family="system-ui,sans-serif" font-size="16">tax.ehfrhfo.com · 2026</text>
</svg>`;
}

function row(y, label, value, accent, soft, bold = false) {
  const fw = bold ? "700" : "600";
  const fs = bold ? "24" : "20";
  return `  <rect x="64" y="${y}" width="832" height="56" rx="12" fill="#FFFFFF" stroke="${soft}"/>
  <text x="96" y="${y + 36}" fill="#374151" font-family="system-ui,sans-serif" font-size="20" font-weight="600">${esc(label)}</text>
  <text x="864" y="${y + 36}" text-anchor="end" fill="${accent}" font-family="system-ui,sans-serif" font-size="${fs}" font-weight="${fw}">${esc(value)}</text>`;
}

const INFOGRAPHICS = [
  {
    slug: "freelancer-33-withholding",
    category: "프리랜서",
    title: "프리랜서 3.3% 원천징수 (월 500만원)",
    body: `
  <rect x="64" y="120" width="832" height="64" rx="14" fill="#7C3AED"/>
  <text x="480" y="160" text-anchor="middle" fill="#FFF" font-family="system-ui,sans-serif" font-size="26" font-weight="700">용역대금 5,000,000원</text>
${row(204, "사업소득세 3%", "150,000원", "#7C3AED", "#EDE9FE")}
${row(272, "지방소득세 0.3%", "15,000원", "#7C3AED", "#EDE9FE")}
${row(340, "3.3% 합계", "165,000원", "#7C3AED", "#EDE9FE", true)}
${row(408, "+ 지역 4대보험", "별도 공제", "#5B21B6", "#EDE9FE")}`,
  },
  {
    slug: "2026-4insurance-rates",
    category: "4대보험",
    title: "2026년 6월 4대보험 근로자 부담률",
    body: `
${row(120, "국민연금", "4.75%", "#059669", "#D1FAE5", true)}
${row(178, "건강보험", "3.595%", "#059669", "#D1FAE5")}
${row(236, "장기요양", "건보료 × 12.95%", "#059669", "#D1FAE5")}
${row(294, "고용보험", "0.9%", "#059669", "#D1FAE5")}
${row(352, "2026.7~ 국민연금 상한", "637만 → 659만", "#047857", "#D1FAE5", true)}`,
  },
  {
    slug: "business-revenue-vs-profit",
    category: "개인사업자",
    title: "종합소득세 — 매출 vs 순익",
    body: `
  <rect x="64" y="120" width="400" height="280" rx="16" fill="#FFFBEB" stroke="#FDE68A"/>
  <text x="264" y="160" text-anchor="middle" fill="#92400E" font-family="system-ui,sans-serif" font-size="22" font-weight="700">매출 5,000만</text>
  <text x="264" y="220" text-anchor="middle" fill="#6B7280" font-family="system-ui,sans-serif" font-size="18">경비 3,500만</text>
  <text x="264" y="300" text-anchor="middle" fill="#D97706" font-family="system-ui,sans-serif" font-size="32" font-weight="700">순익 1,500만</text>
  <text x="264" y="360" text-anchor="middle" fill="#374151" font-family="system-ui,sans-serif" font-size="18">← 과세 기준</text>
  <rect x="496" y="120" width="400" height="280" rx="16" fill="#FFFFFF" stroke="#FDE68A"/>
  <text x="696" y="170" text-anchor="middle" fill="#92400E" font-family="system-ui,sans-serif" font-size="20" font-weight="700">매출만 입력하면</text>
  <text x="696" y="220" text-anchor="middle" fill="#6B7280" font-family="system-ui,sans-serif" font-size="18">경비율 추정</text>
  <text x="696" y="280" text-anchor="middle" fill="#DC2626" font-family="system-ui,sans-serif" font-size="22" font-weight="700">세금 과다 추정</text>
  <text x="696" y="340" text-anchor="middle" fill="#059669" font-family="system-ui,sans-serif" font-size="20" font-weight="600">순익 모드 권장</text>`,
  },
  {
    slug: "spouse-deduction-2026",
    category: "연말정산",
    title: "맞벌이 배우자 인적공제 조건",
    body: `
${row(120, "직장인 배우자", "연봉 500만 이하", "#E11D48", "#FFE4E6", true)}
${row(178, "500만 초과", "공제 불가", "#BE123C", "#FFE4E6")}
${row(236, "사업자 배우자", "순익 100만 이하", "#E11D48", "#FFE4E6", true)}
${row(294, "순익 100만 초과", "공제 불가 (매출 무관)", "#BE123C", "#FFE4E6")}
${row(352, "인적공제 금액", "150만원/인", "#E11D48", "#FFE4E6", true)}`,
  },
  {
    slug: "salary-50m-net-income",
    category: "직장인",
    title: "연봉 5,000만원 공제 구조",
    body: `
  <rect x="64" y="120" width="832" height="52" rx="12" fill="#3182F6"/>
  <text x="480" y="154" text-anchor="middle" fill="#FFF" font-family="system-ui,sans-serif" font-size="22" font-weight="700">세전 월급 약 417만원</text>
${row(188, "4대보험 (합계)", "약 41만원/월", "#3182F6", "#DBEAFE")}
${row(246, "소득세+지방세", "약 25~35만 (조건별)", "#3182F6", "#DBEAFE")}
${row(304, "실수령 (추정)", "약 340~350만/월", "#1D4ED8", "#DBEAFE", true)}
${row(362, "변수", "자녀·배우자 공제", "#2563EB", "#DBEAFE")}`,
  },
  {
    slug: "salary-60m-net-income",
    category: "직장인",
    title: "연봉 5,000 vs 6,000 비교",
    body: `
  <text x="240" y="130" text-anchor="middle" fill="#3182F6" font-family="system-ui,sans-serif" font-size="20" font-weight="700">연봉 5,000</text>
  <text x="720" y="130" text-anchor="middle" fill="#3182F6" font-family="system-ui,sans-serif" font-size="20" font-weight="700">연봉 6,000</text>
${row(148, "세전 월급", "~417만  |  500만", "#3182F6", "#DBEAFE")}
${row(206, "4대보험", "~41만  |  ~49만", "#3182F6", "#DBEAFE")}
${row(264, "소득세 구간", "낮음  |  더 높음", "#3182F6", "#DBEAFE")}
${row(322, "실수령 차이", "약 80~90만/월 (추정)", "#1D4ED8", "#DBEAFE", true)}
${row(380, "7월 국민연금 상한", "659만 (고소득 영향)", "#2563EB", "#DBEAFE")}`,
  },
  {
    slug: "quit-job-freelancer-tax",
    category: "프리랜서",
    title: "퇴사 후 프리랜서 — 달라지는 것",
    body: `
${row(120, "소득세", "근로소득세 → 3.3%", "#7C3AED", "#EDE9FE", true)}
${row(178, "건강보험", "직장 → 지역 가입", "#7C3AED", "#EDE9FE")}
${row(236, "고용보험", "0.9% → 없음", "#7C3AED", "#EDE9FE")}
${row(294, "신고", "연말정산 → 5월 종소세", "#7C3AED", "#EDE9FE")}
${row(352, "실업급여", "혜택 소멸", "#5B21B6", "#EDE9FE")}`,
  },
  {
    slug: "side-job-tax-guide",
    category: "프리랜서",
    title: "부업·N잡 세금 3단계",
    body: `
  <circle cx="120" cy="160" r="28" fill="#7C3AED"/><text x="120" y="168" text-anchor="middle" fill="#FFF" font-size="22" font-weight="700">1</text>
  <text x="180" y="168" fill="#374151" font-family="system-ui,sans-serif" font-size="20" font-weight="600">3.3% 원천징수 (사업소득)</text>
  <circle cx="120" cy="240" r="28" fill="#7C3AED"/><text x="120" y="248" text-anchor="middle" fill="#FFF" font-size="22" font-weight="700">2</text>
  <text x="180" y="248" fill="#374151" font-family="system-ui,sans-serif" font-size="20" font-weight="600">5월 종소세 — 본업과 합산</text>
  <circle cx="120" cy="320" r="28" fill="#7C3AED"/><text x="120" y="328" text-anchor="middle" fill="#FFF" font-size="22" font-weight="700">3</text>
  <text x="180" y="328" fill="#374151" font-family="system-ui,sans-serif" font-size="20" font-weight="600">건강보험료 추후 인상 가능</text>
  <rect x="64" y="380" width="832" height="52" rx="12" fill="#EDE9FE"/>
  <text x="480" y="414" text-anchor="middle" fill="#5B21B6" font-family="system-ui,sans-serif" font-size="18" font-weight="600">지속적 부업 → 사업자등록 검토</text>`,
  },
  {
    slug: "freelancer-3m-monthly-net",
    category: "프리랜서",
    title: "프리랜서 월 300만원 실수령",
    body: `
  <rect x="64" y="120" width="832" height="52" rx="12" fill="#7C3AED"/>
  <text x="480" y="154" text-anchor="middle" fill="#FFF" font-family="system-ui,sans-serif" font-size="22" font-weight="700">용역대금 3,000,000원</text>
${row(188, "3.3% 원천징수", "99,000원", "#7C3AED", "#EDE9FE")}
${row(246, "4대보험 (지역)", "약 264,000원", "#7C3AED", "#EDE9FE")}
${row(304, "실수령 (추정)", "약 263~265만원", "#5B21B6", "#EDE9FE", true)}
${row(362, "5월 종소세", "경비에 따라 정산", "#6D28D9", "#EDE9FE")}`,
  },
  {
    slug: "part-time-net-income",
    category: "직장인",
    title: "아르바이트 유형별 세금",
    body: `
  <rect x="64" y="120" width="260" height="200" rx="14" fill="#DBEAFE"/>
  <text x="194" y="160" text-anchor="middle" fill="#1D4ED8" font-family="system-ui,sans-serif" font-size="18" font-weight="700">외주·용역</text>
  <text x="194" y="210" text-anchor="middle" fill="#374151" font-size="18">3.3%</text>
  <text x="194" y="260" text-anchor="middle" fill="#6B7280" font-size="16">사업소득</text>
  <rect x="350" y="120" width="260" height="200" rx="14" fill="#DBEAFE"/>
  <text x="480" y="160" text-anchor="middle" fill="#1D4ED8" font-family="system-ui,sans-serif" font-size="18" font-weight="700">근로계약</text>
  <text x="480" y="210" text-anchor="middle" fill="#374151" font-size="18">4대보험</text>
  <text x="480" y="260" text-anchor="middle" fill="#6B7280" font-size="16">+ 소득세</text>
  <rect x="636" y="120" width="260" height="200" rx="14" fill="#DBEAFE"/>
  <text x="766" y="160" text-anchor="middle" fill="#1D4ED8" font-family="system-ui,sans-serif" font-size="18" font-weight="700">일용근로</text>
  <text x="766" y="210" text-anchor="middle" fill="#374151" font-size="18">3.3%</text>
  <text x="766" y="260" text-anchor="middle" fill="#6B7280" font-size="16">단기·일용</text>
  <rect x="64" y="340" width="832" height="52" rx="12" fill="#EFF6FF"/>
  <text x="480" y="374" text-anchor="middle" fill="#2563EB" font-family="system-ui,sans-serif" font-size="18" font-weight="600">계약서·지급명으로 유형 확인</text>`,
  },
  {
    slug: "business-tax-filing-may",
    category: "개인사업자",
    title: "5월 종합소득세 신고",
    body: `
${row(120, "신고 기간", "5/1 ~ 5/31", "#D97706", "#FEF3C7", true)}
${row(178, "신고 대상", "전년 1/1 ~ 12/31 소득", "#D97706", "#FEF3C7")}
${row(236, "과세 기준", "매출 − 경비 = 순익", "#D97706", "#FEF3C7")}
${row(294, "3.3% 원천징수", "선납 → 환급/추가납부", "#D97706", "#FEF3C7")}
${row(352, "준비물", "장부·증빙·영수증", "#B45309", "#FEF3C7", true)}`,
  },
  {
    slug: "employee-vs-freelancer-500",
    category: "프리랜서",
    title: "월 500만 — 직장인 vs 프리랜서",
    body: `
  <text x="240" y="130" text-anchor="middle" fill="#3182F6" font-size="20" font-weight="700">직장인</text>
  <text x="720" y="130" text-anchor="middle" fill="#7C3AED" font-size="20" font-weight="700">프리랜서</text>
${row(148, "소득세", "근로소득세  |  3.3%", "#6366F1", "#EEF2FF")}
${row(206, "4대보험", "4종  |  지역(3종)", "#6366F1", "#EEF2FF")}
${row(264, "고용보험", "0.9%  |  없음", "#6366F1", "#EEF2FF")}
${row(322, "신고", "연말정산  |  5월 종소세", "#6366F1", "#EEF2FF")}
${row(380, "실수령", "계산기로 비교 필수", "#4338CA", "#EEF2FF", true)}`,
  },
  {
    slug: "child-tax-credit-2026",
    category: "연말정산",
    title: "2026 자녀세액공제",
    body: `
${row(120, "자녀 1명", "25만원 (세액공제)", "#E11D48", "#FFE4E6", true)}
${row(178, "자녀 2명", "55만원", "#E11D48", "#FFE4E6")}
${row(236, "자녀 3명", "95만원", "#E11D48", "#FFE4E6")}
${row(294, "4명 이상", "+40만/인 추가", "#E11D48", "#FFE4E6")}
${row(352, "인적공제 (별도)", "150만/인 (소득공제)", "#BE123C", "#FFE4E6", true)}`,
  },
  {
    slug: "salary-to-hourly-2026",
    category: "직장인",
    title: "연봉 → 시급 환산 (209h)",
    body: `
${row(120, "연봉 5,000만", "시급 ~19,900원", "#3182F6", "#DBEAFE", true)}
${row(178, "연봉 4,000만", "시급 ~15,900원", "#3182F6", "#DBEAFE")}
${row(236, "공식", "연봉÷12÷209", "#3182F6", "#DBEAFE")}
${row(294, "세후 시급", "4대보험·세금 별도", "#1D4ED8", "#DBEAFE")}
${row(352, "계산", "pay.ehfrhfo.com", "#2563EB", "#DBEAFE", true)}`,
  },
  {
    slug: "gross-vs-net-salary",
    category: "직장인",
    title: "세전 vs 세후 월급",
    body: `
  <rect x="64" y="120" width="400" height="280" rx="16" fill="#EFF6FF" stroke="#BFDBFE"/>
  <text x="264" y="170" text-anchor="middle" fill="#1D4ED8" font-size="22" font-weight="700">세전 월급</text>
  <text x="264" y="240" text-anchor="middle" fill="#374151" font-size="28" font-weight="700">417만</text>
  <text x="264" y="300" text-anchor="middle" fill="#6B7280" font-size="18">연봉 5,000만</text>
  <rect x="496" y="120" width="400" height="280" rx="16" fill="#ECFDF5" stroke="#A7F3D0"/>
  <text x="696" y="170" text-anchor="middle" fill="#059669" font-size="22" font-weight="700">세후 실수령</text>
  <text x="696" y="240" text-anchor="middle" fill="#374151" font-size="28" font-weight="700">~350만</text>
  <text x="696" y="300" text-anchor="middle" fill="#6B7280" font-size="18">4대보험·세금 공제</text>
  <rect x="64" y="420" width="832" height="52" rx="12" fill="#DBEAFE"/>
  <text x="480" y="454" text-anchor="middle" fill="#2563EB" font-size="18" font-weight="600">차이 ≈ 60~70만/월 (조건별)</text>`,
  },
  {
    slug: "minimum-wage-net-income-tax",
    category: "직장인",
    title: "최저시급 실수령 (세후)",
    body: `
${row(120, "시급", "10,320원", "#3182F6", "#DBEAFE", true)}
${row(178, "월급 (세전)", "약 215만", "#3182F6", "#DBEAFE")}
${row(236, "4대보험·세금", "약 15~25만", "#3182F6", "#DBEAFE")}
${row(294, "실수령 (추정)", "약 190~200만", "#1D4ED8", "#DBEAFE", true)}
${row(352, "시급 환산", "pay.ehfrhfo.com", "#2563EB", "#DBEAFE")}`,
  },
  {
    slug: "annual-50m-hourly-pay",
    category: "직장인",
    title: "연봉 5,000만 — 시급·실수령",
    body: `
${row(120, "연봉", "5,000만원", "#3182F6", "#DBEAFE", true)}
${row(178, "환산 시급", "약 19,900원", "#3182F6", "#DBEAFE")}
${row(236, "실수령 (월)", "약 340~350만", "#1D4ED8", "#DBEAFE", true)}
${row(294, "4대보험", "약 41만/월", "#3182F6", "#DBEAFE")}
${row(352, "시급 계산", "pay.ehfrhfo.com/annual", "#2563EB", "#DBEAFE")}`,
  },
  {
    slug: "freelancer-hourly-vs-annual",
    category: "프리랜서",
    title: "프리랜서 — 시급 vs 연 환산",
    body: `
${row(120, "월 300만 (용역)", "시급 ~14,300원", "#7C3AED", "#EDE9FE", true)}
${row(178, "3.3% 원천", "99,000원/월", "#7C3AED", "#EDE9FE")}
${row(236, "4대보험 (지역)", "약 26만/월", "#7C3AED", "#EDE9FE")}
${row(294, "실수령", "약 263~265만", "#5B21B6", "#EDE9FE", true)}
${row(352, "시급 환산", "pay.ehfrhfo.com", "#6D28D9", "#EDE9FE")}`,
  },
];

fs.mkdirSync(OUT, { recursive: true });

for (const item of INFOGRAPHICS) {
  const svg = wrap(item.title, item.category, item.body);
  fs.writeFileSync(path.join(OUT, `${item.slug}-info.svg`), svg, "utf8");
  // 썸네일·OG도 인포그래픽 사용
  fs.writeFileSync(path.join(OUT, `${item.slug}.svg`), svg, "utf8");
}

console.log(`Generated ${INFOGRAPHICS.length} content-matched infographics.`);
