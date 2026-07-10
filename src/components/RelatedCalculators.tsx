import Link from "next/link";
import { allLandingPages } from "@/config/landingPages";

const PAY_TOOLS = [
  { href: "https://pay.ehfrhfo.com", label: "시급·연봉 계산기" },
  { href: "https://pay.ehfrhfo.com/hourly", label: "시급 계산기" },
  { href: "https://pay.ehfrhfo.com/annual", label: "연봉 계산기" },
  { href: "https://pay.ehfrhfo.com/minimum-wage", label: "최저시급 계산기" },
  { href: "https://pay.ehfrhfo.com/blog", label: "시급·연봉 가이드" },
] as const;

export default function RelatedCalculators() {
  return (
    <nav
      className="mx-auto max-w-4xl px-4 pb-12"
      aria-label="관련 계산기"
    >
      <div className="space-y-4">
        <div className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-gray-900">
            고용 형태별 계산기
          </h2>
          <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {allLandingPages.map((page) => (
              <li key={page.path}>
                <Link
                  href={page.path}
                  className="inline-flex rounded-xl bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200"
                >
                  {page.breadcrumbName}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-gray-900">
            시급·연봉 계산기 (pay)
          </h2>
          <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {PAY_TOOLS.map((tool) => (
              <li key={tool.href}>
                <a
                  href={tool.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex rounded-xl bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-100"
                >
                  {tool.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}
