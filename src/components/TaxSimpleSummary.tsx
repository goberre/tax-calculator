import { formatWon, type TaxResult } from "@/lib/taxCalculator";

function sumDeductionsBeforeTax(result: TaxResult): number {
  return Math.max(0, result.annualGross - result.taxableIncome);
}

export default function TaxSimpleSummary({ result }: { result: TaxResult }) {
  const totalTax = result.annualIncomeTax + result.annualLocalTax;
  const totalDeductions = sumDeductionsBeforeTax(result);

  return (
    <div className="mb-8 rounded-2xl border border-blue-100 bg-gradient-to-b from-blue-50/80 to-white p-5 sm:p-6">
      <h3 className="mb-1 text-base font-bold text-gray-900">
        💡 30초 요약 — 세금, 이렇게 계산돼요
      </h3>
      <p className="mb-5 text-xs text-gray-500">
        어려운 세무 용어 대신, 돈이 흘러가는 순서만 보세요.
      </p>

      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
          <span className="text-sm text-gray-600">① 벌어들인 돈 (연)</span>
          <span className="font-semibold text-gray-900">
            {formatWon(result.annualGross)}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
          <span className="text-sm text-gray-600">② 공제로 줄인 돈</span>
          <span className="font-semibold text-emerald-600">
            − {formatWon(totalDeductions)}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl border-2 border-amber-200 bg-amber-50 px-4 py-3">
          <span className="text-sm font-medium text-amber-900">
            ③ 세금 매기는 돈
          </span>
          <span className="font-bold text-amber-800">
            {formatWon(result.taxableIncome)}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-gray-900 px-4 py-3 text-white">
          <span className="text-sm">④ 1년에 낼 세금 (예상)</span>
          <span className="font-bold">{formatWon(totalTax)}</span>
        </div>
      </div>

      {result.family.spouseStatus !== "none" && (
        <div
          className={`mt-4 rounded-xl px-4 py-3 text-sm leading-relaxed ${
            result.spouseDeductionApplied
              ? "bg-blue-100/60 text-blue-800"
              : "bg-amber-100/60 text-amber-900"
          }`}
        >
          {result.spouseDeductionApplied ? (
            <>
              <strong>배우자 공제 ✅</strong> — 150만원 더 깎아서 세금이
              줄어듭니다.
            </>
          ) : (
            <>
              <strong>배우자 공제 ❌</strong> —{" "}
              {result.family.spouseStatus === "business"
                ? `와이프 사업 순익이 ${formatWon(result.family.spouseAnnualIncome)}이라 공제를 못 받아요. (100만 이하만 가능)`
                : `와이프 연봉이 ${formatWon(result.family.spouseAnnualIncome)}이라 맞벌이라 공제를 못 받아요. (500만 이하만 가능)`}
              <br />
              <span className="text-xs opacity-80">
                ※ 0원이 아니라 &quot;150만 공제를 못 받았다&quot;는 뜻이에요.
                와이프 세금은 와이프가 따로 신고합니다.
              </span>
            </>
          )}
        </div>
      )}

      {result.childTaxCredit > 0 && (
        <div className="mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-800">
          <strong>자녀 {result.family.childCount}명 혜택 👶</strong>
          <br />
          · 소득에서{" "}
          {formatWon(result.family.childCount * 1_500_000)} 깎음 (1인 150만)
          <br />· 세금에서 {formatWon(result.childTaxCredit)} 추가로 깎아줌
        </div>
      )}
    </div>
  );
}
