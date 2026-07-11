"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import Link from "next/link";
import AdSpace from "@/components/AdSpace";
import Header from "@/components/Header";
import TaxResultChart from "@/components/TaxResultChart";
import TaxSimpleSummary from "@/components/TaxSimpleSummary";
import { allLandingPages } from "@/config/landingPages";
import { siteConfig } from "@/config/site";
import {
  calculateTax,
  calcChildTaxCredit,
  DEFAULT_FAMILY,
  EMPLOYMENT_LABELS,
  formatInputValue,
  formatWon,
  getSpouseDeductionMessage,
  isSpouseDeductionEligible,
  parseAmount,
  SPOUSE_STATUS_LABELS,
  STANDARDS_LABEL,
  type BusinessInputMode,
  type EmploymentType,
  type SpouseStatus,
  type TaxResult,
} from "@/lib/taxCalculator";

type TaxCalculatorClientProps = {
  defaultEmploymentType?: EmploymentType;
  headline?: string;
  tagline?: string;
};

const EMPLOYMENT_TABS: { id: EmploymentType; label: string }[] = [
  { id: "freelancer", label: "프리랜서 3.3%" },
  { id: "business", label: "개인사업자" },
  { id: "employee", label: "근로소득자" },
];

const SPOUSE_TABS: { id: SpouseStatus; label: string }[] = [
  { id: "none", label: "없음" },
  { id: "no_income", label: "무소득" },
  { id: "employee", label: "직장인" },
  { id: "business", label: "사업자" },
];

const BUSINESS_INPUT_TABS: { id: BusinessInputMode; label: string }[] = [
  { id: "revenue", label: "매출" },
  { id: "profit", label: "순익" },
];

const CHILD_COUNT_OPTIONS = [0, 1, 2, 3, 4, 5] as const;

function buildCopyText(result: TaxResult): string {
  const familyDesc = [
    result.family.spouseStatus !== "none"
      ? SPOUSE_STATUS_LABELS[result.family.spouseStatus]
      : null,
    result.family.childCount > 0
      ? `자녀 ${result.family.childCount}명`
      : null,
  ]
    .filter(Boolean)
    .join(", ");

  const lines = [
    `[${EMPLOYMENT_LABELS[result.employmentType]}] 실수령액 계산 결과`,
    `월 소득: ${formatWon(result.monthlyGross)}`,
    familyDesc ? `부양가족: ${familyDesc}` : "부양가족: 없음",
    result.spouseDeductionMessage
      ? `배우자: ${result.spouseDeductionMessage}`
      : null,
    "",
    "▶ 월급 공제 내역",
    ...result.breakdown
      .filter((item) => item.label !== "실수령액")
      .map(
        (item) =>
          `- ${item.label}: ${formatWon(item.amount)}${item.note ? ` (${item.note})` : ""}`,
      ),
    "",
    "▶ 소득·세액 공제 내역 (연간)",
    ...result.incomeDeductions.map(
      (item) =>
        `- ${item.label}: ${formatWon(item.amount)}${item.note ? ` (${item.note})` : ""}`,
    ),
    "",
    `월 실수령액: ${formatWon(result.netMonthly)}`,
    `연 실수령액: ${formatWon(result.netAnnual)}`,
    "",
    "※ 간편 추정치이며 실제 세액과 차이가 있을 수 있습니다.",
  ];
  return lines.filter((line) => line !== null).join("\n");
}

export default function TaxCalculatorClient({
  defaultEmploymentType = "freelancer",
  headline,
  tagline,
}: TaxCalculatorClientProps = {}) {
  const [employmentType, setEmploymentType] =
    useState<EmploymentType>(defaultEmploymentType);
  const [incomeInput, setIncomeInput] = useState("");
  const [businessInputMode, setBusinessInputMode] =
    useState<BusinessInputMode>("revenue");
  const [spouseStatus, setSpouseStatus] = useState<SpouseStatus>("none");
  const [spouseIncomeInput, setSpouseIncomeInput] = useState("");
  const [spouseRevenueInput, setSpouseRevenueInput] = useState("");
  const [childCount, setChildCount] = useState(0);
  const [result, setResult] = useState<TaxResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);

  const familyPreview = {
    ...DEFAULT_FAMILY,
    spouseStatus,
    spouseAnnualIncome: parseAmount(spouseIncomeInput),
    spouseAnnualRevenue: parseAmount(spouseRevenueInput),
    childCount,
  };
  const spouseMessage = getSpouseDeductionMessage(familyPreview);
  const spouseEligible = isSpouseDeductionEligible(familyPreview);

  const handleIncomeChange = (value: string) => {
    setIncomeInput(formatInputValue(value));
  };

  const handleCalculate = () => {
    const monthlyGross = parseAmount(incomeInput);
    if (monthlyGross <= 0) return;

    const calculated = calculateTax(
      employmentType,
      monthlyGross,
      {
        spouseStatus,
        spouseAnnualIncome: parseAmount(spouseIncomeInput),
        spouseAnnualRevenue: parseAmount(spouseRevenueInput),
        childCount,
      },
      businessInputMode,
    );
    setResult(calculated);

    requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(buildCopyText(result));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveImage = async () => {
    if (!resultRef.current || !result) return;

    setSaving(true);
    try {
      const dataUrl = await toPng(resultRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = `실수령액_계산결과_${result.monthlyGross}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 antialiased">
      <Header headline={headline} tagline={tagline} />

      <main className="mx-auto max-w-4xl px-4 py-6">
        <AdSpace type="adsense" />

        <section className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-8">
            <p className="mb-3 text-sm font-medium text-gray-600">고용 형태</p>
            <div className="flex flex-col gap-2 rounded-2xl bg-gray-100 p-1.5 sm:flex-row">
              {EMPLOYMENT_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEmploymentType(tab.id)}
                  className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    employmentType === tab.id
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-8">
            {employmentType === "business" && (
              <div className="mb-4">
                <p className="mb-2 text-sm font-medium text-gray-600">
                  사업 입력 기준
                </p>
                <div className="flex gap-2 rounded-2xl bg-gray-100 p-1.5">
                  {BUSINESS_INPUT_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setBusinessInputMode(tab.id)}
                      className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                        businessInputMode === tab.id
                          ? "bg-white text-gray-900 shadow-sm"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label
              htmlFor="monthly-income"
              className="mb-3 block text-sm font-medium text-gray-600"
            >
              {employmentType === "business"
                ? businessInputMode === "profit"
                  ? "월 순익 (사업소득)"
                  : "월 매출"
                : "월 소득 (세전)"}
            </label>
            <div className="relative">
              <input
                id="monthly-income"
                type="text"
                inputMode="numeric"
                value={incomeInput}
                onChange={(e) => handleIncomeChange(e.target.value)}
                placeholder="5,000,000"
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 pr-12 text-2xl font-semibold tracking-tight text-gray-900 outline-none transition-colors focus:border-blue-400 focus:bg-white"
              />
              <span className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 text-sm text-gray-400">
                원
              </span>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              {employmentType === "business"
                ? businessInputMode === "profit"
                  ? "실제 장부상 순익(사업소득)을 입력하세요. 매출과 다를 수 있습니다."
                  : "월 평균 매출 기준 · 필요경비 60% 간편 적용"
                : "세전 월 급여 또는 용역대금을 입력하세요."}{" "}
              · {STANDARDS_LABEL}
            </p>
          </div>

          <div className="mb-8">
            <p className="mb-3 text-sm font-medium text-gray-600">
              배우자 · 부양가족
            </p>
            <div className="space-y-4 rounded-2xl border border-gray-100 bg-gray-50/80 p-4">
              <div>
                <p className="mb-2 text-sm text-gray-700">배우자 상황</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SPOUSE_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSpouseStatus(tab.id)}
                      className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                        spouseStatus === tab.id
                          ? "bg-blue-500 text-white shadow-sm"
                          : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {spouseStatus === "employee" && (
                <div>
                  <label
                    htmlFor="spouse-salary"
                    className="mb-2 block text-sm text-gray-700"
                  >
                    배우자 연봉 (총급여)
                  </label>
                  <input
                    id="spouse-salary"
                    type="text"
                    inputMode="numeric"
                    value={spouseIncomeInput}
                    onChange={(e) =>
                      setSpouseIncomeInput(formatInputValue(e.target.value))
                    }
                    placeholder="50,000,000"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400"
                  />
                  <p className="mt-1.5 text-xs text-gray-400">
                    총급여 500만 이하만 배우자 인적공제(150만) 가능
                  </p>
                </div>
              )}

              {spouseStatus === "business" && (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="spouse-revenue"
                      className="mb-2 block text-sm text-gray-700"
                    >
                      배우자 연 매출{" "}
                      <span className="text-gray-400">(참고)</span>
                    </label>
                    <input
                      id="spouse-revenue"
                      type="text"
                      inputMode="numeric"
                      value={spouseRevenueInput}
                      onChange={(e) =>
                        setSpouseRevenueInput(formatInputValue(e.target.value))
                      }
                      placeholder="50,000,000"
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="spouse-profit"
                      className="mb-2 block text-sm text-gray-700"
                    >
                      배우자 연 순익 (사업소득){" "}
                      <span className="text-gray-400">(공제 판단 기준)</span>
                    </label>
                    <input
                      id="spouse-profit"
                      type="text"
                      inputMode="numeric"
                      value={spouseIncomeInput}
                      onChange={(e) =>
                        setSpouseIncomeInput(formatInputValue(e.target.value))
                      }
                      placeholder="14,000,000"
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400"
                    />
                    <p className="mt-1.5 text-xs text-gray-400">
                      매출과 관계없이 순익 100만 이하만 배우자 공제 가능
                    </p>
                  </div>
                </div>
              )}

              {spouseStatus !== "none" && spouseMessage && (
                <div
                  className={`rounded-xl px-4 py-3 text-xs leading-relaxed ${
                    spouseEligible
                      ? "bg-blue-50 text-blue-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {spouseMessage}
                </div>
              )}

              <div>
                <p className="mb-2 text-sm text-gray-700">
                  자녀 수{" "}
                  <span className="text-gray-400">
                    (1인당 150만원 + 자녀세액공제)
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {CHILD_COUNT_OPTIONS.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setChildCount(count)}
                      className={`min-w-[3rem] rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                        childCount === count
                          ? "bg-blue-500 text-white shadow-sm"
                          : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {count === 5 ? "5+" : count}
                    </button>
                  ))}
                </div>
                {childCount > 0 && (
                  <p className="mt-2 text-xs text-blue-600">
                    자녀세액공제 연{" "}
                    {calcChildTaxCredit(childCount).toLocaleString("ko-KR")}원
                    (1명 25만 · 2명 55만 · 3명 95만…)
                  </p>
                )}
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              자녀 인적공제·세액공제는 본인 연말정산에 넣는 기준입니다. 배우자
              사업자는 별도 종소세 신고 · 자녀 공제는 부부 중 한쪽만 적용하세요.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCalculate}
            disabled={parseAmount(incomeInput) <= 0}
            className="w-full rounded-2xl bg-blue-500 py-4 text-base font-semibold text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            결과 보기
          </button>
        </section>

        {result && (
          <>
            <AdSpace type="adsense" />

            <AdSpace
              type="coupang"
              productKeyword="세무 장부 정리용 다이어리 및 종소세 실무 도서"
            />

            <section
              ref={resultRef}
              className="scroll-mt-6 rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {EMPLOYMENT_LABELS[result.employmentType]} 기준
                    {result.personalDeductionTotal > 1_500_000 &&
                      ` · 인적공제 ${formatWon(result.personalDeductionTotal)}`}
                    {result.childTaxCredit > 0 &&
                      ` · 자녀세액공제 ${formatWon(result.childTaxCredit)}`}
                  </p>
                  {result.spouseDeductionMessage && (
                    <p
                      className={`mt-1 text-xs ${
                        result.spouseDeductionApplied
                          ? "text-blue-600"
                          : "text-amber-600"
                      }`}
                    >
                      {result.spouseDeductionMessage}
                    </p>
                  )}
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
                    월 {formatWon(result.netMonthly)}
                  </h2>
                  <p className="mt-1 text-sm text-gray-400">
                    세전 {formatWon(result.monthlyGross)} 중{" "}
                    {(100 - result.taxRatio).toFixed(1)}% 수령
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    {copied ? "복사됨 ✓" : "텍스트 복사"}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveImage}
                    disabled={saving}
                    className="rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-gray-800 disabled:bg-gray-400"
                  >
                    {saving ? "저장 중..." : "이미지 저장"}
                  </button>
                </div>
              </div>

              <TaxResultChart result={result} />

              <TaxSimpleSummary result={result} />

              <div className="mt-8">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  매달 빠지는 돈
                </h3>
                <div className="overflow-hidden rounded-2xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50 text-left">
                        <th className="px-4 py-3 font-medium text-gray-600">
                          항목
                        </th>
                        <th className="px-4 py-3 font-medium text-gray-600">
                          월 금액
                        </th>
                        <th className="hidden px-4 py-3 font-medium text-gray-600 sm:table-cell">
                          비고
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.breakdown.map((item) => (
                        <tr
                          key={item.label}
                          className={`border-b border-gray-50 ${
                            item.label === "실수령액"
                              ? "bg-blue-50/50 font-semibold"
                              : ""
                          }`}
                        >
                          <td className="px-4 py-3 text-gray-800">
                            {item.label}
                          </td>
                          <td
                            className={`px-4 py-3 ${
                              item.label === "실수령액"
                                ? "text-blue-600"
                                : "text-gray-700"
                            }`}
                          >
                            {formatWon(item.amount)}
                          </td>
                          <td className="hidden px-4 py-3 text-gray-400 sm:table-cell">
                            {item.note ?? "-"}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50 font-medium">
                        <td className="px-4 py-3 text-gray-800">
                          공제·세금 합계
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {formatWon(result.totalDeductions)}
                        </td>
                        <td className="hidden px-4 py-3 text-gray-400 sm:table-cell">
                          실수령액 제외
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="mb-1 text-sm font-semibold text-gray-800">
                  세금 계산 상세 (연간)
                </h3>
                <p className="mb-3 text-xs text-gray-400">
                  위 요약의 ②~④ 항목을 자세히 펼친 표예요. 어려우면 요약만
                  봐도 충분합니다.
                </p>
                <div className="overflow-hidden rounded-2xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50 text-left">
                        <th className="px-4 py-3 font-medium text-gray-600">
                          항목
                        </th>
                        <th className="px-4 py-3 font-medium text-gray-600">
                          금액
                        </th>
                        <th className="hidden px-4 py-3 font-medium text-gray-600 sm:table-cell">
                          쉬운 설명
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.incomeDeductions.map((item) => (
                        <tr
                          key={item.label}
                          className={`border-b border-gray-50 ${
                            item.highlight
                              ? "bg-amber-50/60 font-semibold"
                              : item.excluded
                                ? "bg-gray-50 text-gray-400"
                                : ""
                          }`}
                        >
                          <td className="px-4 py-3 text-gray-800">
                            {item.label}
                          </td>
                          <td
                            className={`px-4 py-3 ${
                              item.excluded
                                ? "text-gray-400 line-through"
                                : item.highlight
                                  ? "text-amber-700"
                                  : "text-gray-700"
                            }`}
                          >
                            {item.excluded ? "적용 안 됨" : formatWon(item.amount)}
                          </td>
                          <td className="hidden px-4 py-3 text-gray-400 sm:table-cell">
                            {item.note ?? "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="mt-6 text-xs leading-relaxed text-gray-400">
                {STANDARDS_LABEL} · 국민연금 4.75%(상·하한 적용), 건강보험
                3.595%, 장기요양 13.14%, 고용보험 0.9%, 종합소득세 구간세율
                6~45%를 적용한 간이 추정치입니다. 2026년 7월부터 국민연금
                상한이 659만원으로 변경됩니다. 실제 연말정산·종합소득세 신고
                금액과 차이가 있을 수 있습니다.
              </p>
            </section>
          </>
        )}
      </main>

      <footer className="mx-auto max-w-4xl px-4 py-10 text-center">
        <nav className="mb-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
          <Link href="/" className="text-gray-500 hover:text-gray-700">
            홈
          </Link>
          {allLandingPages.map((page) => (
            <Link
              key={page.path}
              href={page.path}
              className="text-gray-500 hover:text-gray-700"
            >
              {page.breadcrumbName}
            </Link>
          ))}
          <Link href="/blog" className="text-gray-500 hover:text-gray-700">
            세금·보험 가이드
          </Link>
          <Link href="/privacy" className="text-gray-500 hover:text-gray-700">
            개인정보처리방침
          </Link>
          <a
            href="https://ehfrhfo.com"
            className="text-gray-500 hover:text-gray-700"
          >
            돌고래 홈
          </a>
        </nav>
        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
