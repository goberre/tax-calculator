import type { Metadata } from "next";
import type { EmploymentType } from "@/lib/taxCalculator";
import { seoConfig } from "@/config/seo";
import { siteConfig } from "@/config/site";

export type LandingIntroSection = { title: string; body: string };

export type LandingPageConfig = {
  path: string;
  employmentType: EmploymentType;
  title: string;
  description: string;
  keywords: string[];
  h1: string;
  tagline: string;
  breadcrumbName: string;
  introSections: LandingIntroSection[];
};

const siteUrl = siteConfig.url;

export function buildLandingMetadata(page: LandingPageConfig): Metadata {
  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    alternates: {
      canonical: page.path,
      languages: { "ko-KR": page.path },
    },
    openGraph: {
      type: "website",
      locale: seoConfig.locale,
      url: `${siteUrl}${page.path}`,
      siteName: seoConfig.siteName,
      title: page.title,
      description: page.description,
      images: [
        {
          url: seoConfig.ogImage,
          width: 1200,
          height: 630,
          alt: page.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [seoConfig.ogImage],
    },
  };
}

export const freelancerLanding: LandingPageConfig = {
  path: "/freelancer",
  employmentType: "freelancer",
  title: "프리랜서 3.3% 실수령액 계산기 | 2026 4대보험 무료",
  description:
    "프리랜서·외주·부업 3.3% 원천징수 후 실수령액을 계산하세요. 2026년 최신 국민연금·건강보험·장기요양 요율 반영. 월 용역대금만 입력하면 즉시 확인.",
  keywords: [
    "프리랜서 실수령액",
    "프리랜서 3.3% 계산",
    "프리랜서 4대보험",
    "외주 세금 계산",
    "부업 실수령액",
    "3.3% 원천징수 계산기",
    "프리랜서 건강보험료",
    "프리랜서 국민연금",
  ],
  h1: "프리랜서 3.3% 실수령액 계산기",
  tagline:
    "용역대금 3.3% 원천징수 + 4대보험 공제 후 월 실수령액을 2026년 최신 요율로 계산합니다.",
  breadcrumbName: "프리랜서 계산기",
  introSections: [
    {
      title: "프리랜서 3.3% 원천징수란?",
      body: "프리랜서·외주·부업 소득은 사업소득세 3%와 지방소득세 0.3%를 합쳐 3.3%가 원천징수됩니다. 여기에 지역 가입 국민연금·건강보험·장기요양보험료가 추가로 공제되며, 5월 종합소득세 신고 시 최종 세액이 확정됩니다.",
    },
    {
      title: "프리랜서 4대보험은 어떻게 적용되나요?",
      body: "직장인과 달리 프리랜서는 지역 가입자로 4대보험에 가입합니다. 2026년 6월 기준 근로자 부담률은 국민연금 4.75%, 건강보험 3.595%, 장기요양(건보료의 12.95%)입니다. 고용보험은 프리랜서에게 일반적으로 적용되지 않습니다.",
    },
    {
      title: "퇴사 후 프리랜서, 실수령액은 얼마나 줄어드나요?",
      body: "같은 월 500만원이라도 직장인과 프리랜서는 세금·보험 구조가 다릅니다. 3.3% 원천징수와 지역 건강보험료 때문에 체감 실수령액이 달라질 수 있습니다. 본 계산기에서 월 용역대금을 입력해 비교해 보세요.",
    },
  ],
};

export const businessLanding: LandingPageConfig = {
  path: "/business",
  employmentType: "business",
  title: "개인사업자 종합소득세·실수령액 계산기 | 2026 무료",
  description:
    "개인사업자 매출·순익 기준 종합소득세와 4대보험료를 계산하세요. 2026년 최신 요율, 자녀·배우자 공제 반영. 사업 소득 월 환산 실수령액 즉시 확인.",
  keywords: [
    "개인사업자 세금 계산",
    "개인사업자 실수령액",
    "종합소득세 계산기",
    "사업소득세 계산",
    "개인사업자 4대보험",
    "사업자 순익 세금",
    "1인 사업자 세금",
    "프리랜서 사업자 전환",
  ],
  h1: "개인사업자 종합소득세·실수령액 계산기",
  tagline:
    "매출 또는 순익을 선택해 종합소득세·4대보험 공제 후 월 실수령액을 계산합니다.",
  breadcrumbName: "개인사업자 계산기",
  introSections: [
    {
      title: "개인사업자 세금은 매출이 아니라 순익 기준",
      body: "종합소득세는 사업소득(매출 − 필요경비) 기준으로 부과됩니다. 매출 5,000만원이라도 순익이 1,500만원이면 과세는 1,500만원 기준입니다. 정확한 계산을 위해 「순익」 입력 모드를 권장합니다.",
    },
    {
      title: "개인사업자 4대보험 가입",
      body: "개인사업자도 소득 수준에 따라 지역 국민연금·건강보험에 가입합니다. 본 계산기는 2026년 6월 기준 최신 요율과 국민연금 상·하한(637만/40만원)을 반영합니다.",
    },
    {
      title: "자녀·배우자 공제도 함께 계산",
      body: "맞벌이 배우자 소득(직장인 연봉 500만 이하, 사업자 순익 100만 이하)에 따라 배우자 인적공제 적용 여부가 달라집니다. 자녀 수에 따른 인적공제와 자녀세액공제도 반영됩니다.",
    },
  ],
};

export const employeeLanding: LandingPageConfig = {
  path: "/employee",
  employmentType: "employee",
  title: "근로소득자 연봉·월급 실수령액 계산기 | 2026 4대보험",
  description:
    "직장인 연봉·월급에서 4대보험·소득세 공제 후 실수령액을 계산하세요. 2026년 최신 국민연금·건강보험·고용보험 요율. 자녀·배우자 공제 반영 무료.",
  keywords: [
    "연봉 실수령액 계산",
    "월급 실수령액",
    "4대보험 계산기",
    "근로소득세 계산기",
    "국민연금 계산기",
    "건강보험료 계산",
    "직장인 세금 계산",
    "연말정산 계산기",
  ],
  h1: "근로소득자 연봉·월급 실수령액 계산기",
  tagline:
    "월 급여에서 4대보험·소득세를 공제한 실수령액을 2026년 최신 요율로 계산합니다.",
  breadcrumbName: "근로소득자 계산기",
  introSections: [
    {
      title: "직장인 4대보험 2026년 요율",
      body: "2026년 6월 기준 근로자 부담률은 국민연금 4.75%, 건강보험 3.595%, 장기요양(건보료의 12.95%), 고용보험 0.9%입니다. 2026년 7월부터 국민연금 기준소득월액 상한이 637만원에서 659만원으로 인상됩니다.",
    },
    {
      title: "연봉과 실수령액, 왜 차이가 날까요?",
      body: "같은 연봉이라도 4대보험 상·하한, 소득세 구간, 부양가족 공제에 따라 실수령액이 달라집니다. 본 계산기는 근로소득공제와 간이세액표를 적용한 추정치를 제공합니다.",
    },
    {
      title: "맞벌이·자녀 공제",
      body: "배우자 소득과 자녀 수를 입력하면 인적공제·자녀세액공제 적용 여부를 반영합니다. 연말정산 전 예상 실수령액을 확인하는 참고용으로 활용하세요.",
    },
  ],
};

export const allLandingPages = [
  freelancerLanding,
  businessLanding,
  employeeLanding,
] as const;
