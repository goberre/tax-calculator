import { faqItems, seoConfig } from "@/config/seo";
import { siteConfig } from "@/config/site";

type JsonLdOptions = {
  path?: string;
  breadcrumbName?: string;
  pageTitle?: string;
  pageDescription?: string;
};

export function buildJsonLdGraph(options: JsonLdOptions = {}) {
  const url = siteConfig.url;
  const pageUrl = options.path ? `${url}${options.path}` : url;
  const pageName = options.pageTitle ?? seoConfig.siteName;
  const pageDescription = options.pageDescription ?? seoConfig.description;

  const breadcrumbItems = [
    {
      "@type": "ListItem" as const,
      position: 1,
      name: "홈",
      item: url,
    },
  ];

  if (options.path && options.breadcrumbName) {
    breadcrumbItems.push({
      "@type": "ListItem" as const,
      position: 2,
      name: options.breadcrumbName,
      item: pageUrl,
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        url,
        name: seoConfig.siteName,
        description: seoConfig.description,
        inLanguage: "ko-KR",
        publisher: { "@id": `${url}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${url}/#organization`,
        name: seoConfig.siteName,
        url,
      },
      {
        "@type": "WebApplication",
        "@id": `${pageUrl}#app`,
        name: pageName,
        url: pageUrl,
        description: pageDescription,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "KRW",
        },
        featureList: [
          "프리랜서 3.3% 실수령액 계산",
          "개인사업자 종합소득세 계산",
          "근로소득자 4대보험 계산",
          "자녀세액공제·배우자 공제",
          "2026년 최신 4대보험 요율",
        ],
        inLanguage: "ko-KR",
      },
      {
        "@type": "FAQPage",
        "@id": `${url}/#faq`,
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems,
      },
    ],
  };
}
