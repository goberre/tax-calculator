export const siteConfig = {
  brand: "돌고래",
  name: "2026 종합소득세 및 4대보험 실수령액 계산기",
  tagline:
    "프리랜서·개인사업자·근로소득자 맞춤형 세금·보험료 간편 계산. 월 소득만 입력하면 실수령액을 그래프로 확인하세요.",
  description:
    "프리랜서(3.3%), 아르바이트, 개인사업자 맞춤형 종합소득세 및 4대보험 간편 계산기입니다. 월 소득만 입력하면 예상 세금, 세액공제, 실제 쥐는 실수령액을 그래프로 한눈에 확인하세요.",
  keywords: [
    "종합소득세 계산기",
    "2026 종소세 계산",
    "4대보험 계산기",
    "프리랜서 실수령액",
    "개인사업자 세금 계산",
  ],
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://tax.ehfrhfo.com",
  adsense: {
    clientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ?? "ca-pub-XXXXXXXXXXXXXXXX",
    adSlot: process.env.NEXT_PUBLIC_ADSENSE_AD_SLOT ?? "0000000000",
  },
  coupang: {
    productKeyword: "세무 장부 다이어리",
    affiliateUrl:
      process.env.NEXT_PUBLIC_COUPANG_AFFILIATE_URL ?? "https://link.coupang.com/a/XXXXX",
  },
} as const;

export function isAdsenseConfigured(): boolean {
  const { clientId, adSlot } = siteConfig.adsense;
  return !clientId.includes("XXXX") && adSlot !== "0000000000";
}
