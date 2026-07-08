export type EmploymentType = "freelancer" | "business" | "employee";

export type TaxBreakdownItem = {
  label: string;
  amount: number;
  note?: string;
};

/** 세금 산출 시 적용된 소득공제·세액공제 내역 (연간) */
export type IncomeDeductionItem = {
  label: string;
  amount: number;
  note?: string;
  highlight?: boolean;
  /** 공제 받지 못한 항목 (표시용) */
  excluded?: boolean;
};

export type TaxResult = {
  employmentType: EmploymentType;
  monthlyGross: number;
  annualGross: number;
  nationalPension: number;
  healthInsurance: number;
  longTermCare: number;
  employmentInsurance: number;
  incomeTax: number;
  localTax: number;
  withholdingTax: number;
  totalDeductions: number;
  netMonthly: number;
  netAnnual: number;
  taxRatio: number;
  breakdown: TaxBreakdownItem[];
  /** 소득공제 → 과세표준 → 산출세액 흐름 (연간) */
  incomeDeductions: IncomeDeductionItem[];
  taxableIncome: number;
  annualIncomeTax: number;
  annualLocalTax: number;
  annualWithholdingTotal: number;
  annualAdditionalTax: number;
  family: FamilyOptions;
  personalDeductionTotal: number;
  childTaxCredit: number;
  spouseDeductionApplied: boolean;
  spouseDeductionMessage: string;
  businessInputMode: BusinessInputMode;
};

/** 2026년 6월 적용 기준 (2026.1.1~6.30 국민연금 상한 637만원 구간) */
export const STANDARDS_LABEL = "2026년 6월 기준";

export type SpouseStatus = "none" | "no_income" | "employee" | "business";

export type BusinessInputMode = "revenue" | "profit";

export type FamilyOptions = {
  spouseStatus: SpouseStatus;
  /** 직장인: 연봉(총급여) · 사업자: 연 순익(사업소득) */
  spouseAnnualIncome: number;
  /** 사업자 배우자 참고용 연 매출 (공제 판단엔 순익 사용) */
  spouseAnnualRevenue: number;
  childCount: number;
};

export const DEFAULT_FAMILY: FamilyOptions = {
  spouseStatus: "none",
  spouseAnnualIncome: 0,
  spouseAnnualRevenue: 0,
  childCount: 0,
};

export const SPOUSE_STATUS_LABELS: Record<SpouseStatus, string> = {
  none: "없음",
  no_income: "무소득",
  employee: "직장인 (맞벌이)",
  business: "사업자",
};

const DEPENDENT_INCOME_LIMIT = 1_000_000;
const EMPLOYEE_SPOUSE_SALARY_LIMIT = 5_000_000;

/** 배우자 인적공제(150만) 적용 가능 여부 */
export function isSpouseDeductionEligible(family: FamilyOptions): boolean {
  switch (family.spouseStatus) {
    case "none":
      return false;
    case "no_income":
      return true;
    case "employee":
      return family.spouseAnnualIncome <= EMPLOYEE_SPOUSE_SALARY_LIMIT;
    case "business":
      return family.spouseAnnualIncome <= DEPENDENT_INCOME_LIMIT;
    default:
      return false;
  }
}

export function getSpouseDeductionMessage(family: FamilyOptions): string {
  switch (family.spouseStatus) {
    case "none":
      return "";
    case "no_income":
      return "배우자 공제 150만원 적용됩니다 (무소득)";
    case "employee": {
      const salary = family.spouseAnnualIncome;
      if (salary <= EMPLOYEE_SPOUSE_SALARY_LIMIT) {
        return `배우자 연봉 ${formatWon(salary)} → 공제 150만원 적용 (500만 이하)`;
      }
      return `배우자 연봉 ${formatWon(salary)} → 맞벌이라 공제 불가`;
    }
    case "business": {
      const profit = family.spouseAnnualIncome;
      if (profit <= DEPENDENT_INCOME_LIMIT) {
        return `배우자 순익 ${formatWon(profit)} → 공제 150만원 적용 가능`;
      }
      return `와이프 순익 ${formatWon(profit)} → 공제 불가 (100만 초과). 와이프는 따로 신고`;
    }
    default:
      return "";
  }
}

const RATES_2026 = {
  nationalPensionEmployee: 0.0475,
  healthInsuranceTotal: 0.0719,
  healthInsuranceEmployee: 0.03595,
  longTermCareRatio: 0.1314,
  employmentInsurance: 0.009,
  freelancerWithholding: 0.033,
  businessExpenseRatio: 0.6,
  basicDeductionPerPerson: 1_500_000,
  localTaxRatio: 0.1,
} as const;

const LIMITS_2026_JUNE = {
  /** 2026.1.1 ~ 2026.6.30 적용 */
  nationalPensionMinBase: 400_000,
  nationalPensionMaxBase: 6_370_000,
  /** 근로자 건강보험료(보수월액) 상한 — 2026년 고시 */
  healthInsuranceEmployeeMax: 4_591_740,
} as const;

function clampNationalPensionBase(monthlyGross: number): number {
  return Math.min(
    Math.max(monthlyGross, LIMITS_2026_JUNE.nationalPensionMinBase),
    LIMITS_2026_JUNE.nationalPensionMaxBase,
  );
}

function calcProgressiveIncomeTax(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;

  const brackets = [
    { limit: 14_000_000, rate: 0.06, deduction: 0 },
    { limit: 50_000_000, rate: 0.15, deduction: 1_260_000 },
    { limit: 88_000_000, rate: 0.24, deduction: 5_760_000 },
    { limit: 150_000_000, rate: 0.35, deduction: 15_440_000 },
    { limit: 300_000_000, rate: 0.38, deduction: 19_940_000 },
    { limit: 500_000_000, rate: 0.4, deduction: 25_940_000 },
    { limit: 1_000_000_000, rate: 0.42, deduction: 35_940_000 },
    { limit: Infinity, rate: 0.45, deduction: 65_940_000 },
  ];

  for (const bracket of brackets) {
    if (taxableIncome <= bracket.limit) {
      return Math.max(
        0,
        Math.floor(taxableIncome * bracket.rate - bracket.deduction),
      );
    }
  }

  return 0;
}

function calcEarnedIncomeDeduction(annualEarned: number): number {
  if (annualEarned <= 5_000_000) return Math.floor(annualEarned * 0.7);
  if (annualEarned <= 15_000_000) {
    return Math.floor(3_500_000 + (annualEarned - 5_000_000) * 0.4);
  }
  if (annualEarned <= 45_000_000) {
    return Math.floor(7_500_000 + (annualEarned - 15_000_000) * 0.15);
  }
  if (annualEarned <= 100_000_000) {
    return Math.floor(12_000_000 + (annualEarned - 45_000_000) * 0.05);
  }
  return Math.floor(14_750_000 + (annualEarned - 100_000_000) * 0.02);
}

function calcInsurance(monthlyGross: number, includeEmployment: boolean) {
  const pensionBase = clampNationalPensionBase(monthlyGross);
  const nationalPension = Math.floor(
    pensionBase * RATES_2026.nationalPensionEmployee,
  );

  const healthTotal = Math.floor(monthlyGross * RATES_2026.healthInsuranceTotal);
  const healthInsurance = Math.min(
    Math.floor(healthTotal / 2),
    LIMITS_2026_JUNE.healthInsuranceEmployeeMax,
  );
  const longTermCare = Math.floor(healthInsurance * RATES_2026.longTermCareRatio);

  const employmentInsurance = includeEmployment
    ? Math.floor(monthlyGross * RATES_2026.employmentInsurance)
    : 0;

  return { nationalPension, healthInsurance, longTermCare, employmentInsurance };
}

function calcPersonalDeduction(family: FamilyOptions): number {
  const spouseCount = isSpouseDeductionEligible(family) ? 1 : 0;
  const childCount = Math.max(0, family.childCount);
  return RATES_2026.basicDeductionPerPerson * (1 + spouseCount + childCount);
}

function buildPersonalDeductionItems(
  family: FamilyOptions,
): IncomeDeductionItem[] {
  const items: IncomeDeductionItem[] = [
    {
      label: "나 공제",
      amount: RATES_2026.basicDeductionPerPerson,
      note: "본인 150만원",
    },
  ];

  if (family.spouseStatus !== "none") {
    if (isSpouseDeductionEligible(family)) {
      items.push({
        label: "배우자 공제",
        amount: RATES_2026.basicDeductionPerPerson,
        note: "150만원 적용",
      });
    } else {
      items.push({
        label: "배우자 공제 (해당 없음)",
        amount: 0,
        excluded: true,
        note:
          family.spouseStatus === "employee"
            ? "맞벌이 — 연봉 500만 초과"
            : "사업 순익 100만 초과",
      });
    }
  }

  if (family.childCount > 0) {
    items.push({
      label: `자녀 공제 (${family.childCount}명)`,
      amount: RATES_2026.basicDeductionPerPerson * family.childCount,
      note: "1인 150만 · 소득에서 깎임",
    });
  }

  return items;
}

/** 소득세법 제59조의2 — 2025년 귀속부터 (2026 연말정산 적용) */
export function calcChildTaxCredit(childCount: number): number {
  if (childCount <= 0) return 0;
  if (childCount === 1) return 250_000;
  if (childCount === 2) return 550_000;
  return 550_000 + (childCount - 2) * 400_000;
}

function calcBusinessTaxableBase(
  annualAmount: number,
  businessInputMode: BusinessInputMode,
): { revenue: number; expenseDeduction: number; businessIncome: number } {
  if (businessInputMode === "profit") {
    return {
      revenue: annualAmount,
      expenseDeduction: 0,
      businessIncome: annualAmount,
    };
  }

  const expenseDeduction = Math.floor(
    annualAmount * RATES_2026.businessExpenseRatio,
  );
  return {
    revenue: annualAmount,
    expenseDeduction,
    businessIncome: annualAmount - expenseDeduction,
  };
}

function calcComprehensiveTaxFromBusiness(
  annualAmount: number,
  businessInputMode: BusinessInputMode,
  annualInsurance: number,
  personalDeduction: number,
  childTaxCredit: number,
): {
  revenue: number;
  expenseDeduction: number;
  businessIncome: number;
  taxableIncome: number;
  grossIncomeTax: number;
  incomeTax: number;
  localTax: number;
} {
  const { revenue, expenseDeduction, businessIncome } = calcBusinessTaxableBase(
    annualAmount,
    businessInputMode,
  );
  const taxableIncome = Math.max(
    0,
    Math.floor(businessIncome - personalDeduction - annualInsurance),
  );
  const grossIncomeTax = calcProgressiveIncomeTax(taxableIncome);
  const incomeTax = Math.max(0, grossIncomeTax - childTaxCredit);
  const localTax = Math.floor(incomeTax * RATES_2026.localTaxRatio);

  return {
    revenue,
    expenseDeduction,
    businessIncome,
    taxableIncome,
    grossIncomeTax,
    incomeTax,
    localTax,
  };
}

function calcComprehensiveTax(
  annualGross: number,
  expenseRatio: number,
  annualInsurance: number,
  personalDeduction: number,
  childTaxCredit: number,
): {
  expenseDeduction: number;
  taxableIncome: number;
  grossIncomeTax: number;
  incomeTax: number;
  localTax: number;
} {
  const expenseDeduction = Math.floor(annualGross * expenseRatio);
  const taxableIncome = Math.max(
    0,
    Math.floor(
      annualGross - expenseDeduction - personalDeduction - annualInsurance,
    ),
  );
  const grossIncomeTax = calcProgressiveIncomeTax(taxableIncome);
  const incomeTax = Math.max(0, grossIncomeTax - childTaxCredit);
  const localTax = Math.floor(incomeTax * RATES_2026.localTaxRatio);

  return {
    expenseDeduction,
    taxableIncome,
    grossIncomeTax,
    incomeTax,
    localTax,
  };
}

function pensionNote(monthlyGross: number): string {
  if (monthlyGross > LIMITS_2026_JUNE.nationalPensionMaxBase) {
    return "4.75% (상한 637만원 적용)";
  }
  if (monthlyGross < LIMITS_2026_JUNE.nationalPensionMinBase) {
    return "4.75% (하한 40만원 적용)";
  }
  return "4.75%";
}

function healthNote(monthlyGross: number): string {
  const employeeShare = Math.floor(
    Math.floor(monthlyGross * RATES_2026.healthInsuranceTotal) / 2,
  );
  if (employeeShare >= LIMITS_2026_JUNE.healthInsuranceEmployeeMax) {
    return "3.595% (상한 적용)";
  }
  return "3.595%";
}

export function formatWon(value: number): string {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

export function parseAmount(value: string): number {
  const digits = value.replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

export function formatInputValue(value: string): string {
  const amount = parseAmount(value);
  return amount ? amount.toLocaleString("ko-KR") : "";
}

export function calculateTax(
  employmentType: EmploymentType,
  monthlyGross: number,
  family: FamilyOptions = DEFAULT_FAMILY,
  businessInputMode: BusinessInputMode = "revenue",
): TaxResult {
  const annualGross = monthlyGross * 12;
  const includeEmployment = employmentType === "employee";
  const insurance = calcInsurance(monthlyGross, includeEmployment);
  const annualInsurance =
    (insurance.nationalPension +
      insurance.healthInsurance +
      insurance.longTermCare +
      insurance.employmentInsurance) *
    12;

  const spouseDeductionApplied = isSpouseDeductionEligible(family);
  const spouseDeductionMessage = getSpouseDeductionMessage(family);
  const personalDeductionTotal = calcPersonalDeduction(family);
  const childTaxCredit = calcChildTaxCredit(family.childCount);
  const personalDeductionItems = buildPersonalDeductionItems(family);

  let withholdingTax = 0;
  let incomeTax = 0;
  let localTax = 0;
  let taxableIncome = 0;
  let annualIncomeTax = 0;
  let annualLocalTax = 0;
  let annualWithholdingTotal = 0;
  let annualAdditionalTax = 0;
  const incomeDeductions: IncomeDeductionItem[] = [];

  const appendTaxSummary = (
    grossIncomeTax: number,
    finalIncomeTax: number,
    finalLocalTax: number,
  ) => {
    incomeDeductions.push(
      {
        label: "세금 매기는 돈",
        amount: taxableIncome,
        highlight: true,
        note: "공제 다 뺀 뒤 남은 금액",
      },
      {
        label: "계산된 세금",
        amount: grossIncomeTax,
        note: "자녀 혜택 적용 전",
      },
    );

    if (childTaxCredit > 0) {
      incomeDeductions.push({
        label: "자녀 세금 깎아주기",
        amount: childTaxCredit,
        note: "세금에서 직접 차감",
      });
    }

    incomeDeductions.push(
      {
        label: "최종 소득세",
        amount: finalIncomeTax,
        note: childTaxCredit > 0 ? "자녀 혜택 반영 후" : undefined,
      },
      {
        label: "지방세 (10%)",
        amount: finalLocalTax,
        note: "소득세의 10%",
      },
    );
  };

  if (employmentType === "freelancer") {
    withholdingTax = Math.floor(
      monthlyGross * RATES_2026.freelancerWithholding,
    );
    annualWithholdingTotal = withholdingTax * 12;

    const comprehensive = calcComprehensiveTax(
      annualGross,
      RATES_2026.businessExpenseRatio,
      annualInsurance,
      personalDeductionTotal,
      childTaxCredit,
    );
    taxableIncome = comprehensive.taxableIncome;
    annualIncomeTax = comprehensive.incomeTax;
    annualLocalTax = comprehensive.localTax;
    annualAdditionalTax = Math.max(
      0,
      annualIncomeTax + annualLocalTax - annualWithholdingTotal,
    );
    incomeTax = Math.floor(annualAdditionalTax / 12);

    incomeDeductions.push(
      { label: "연 총수입", amount: annualGross },
      {
        label: "필요경비 공제",
        amount: comprehensive.expenseDeduction,
        note: "수입의 60%",
      },
      {
        label: "4대보험료 소득공제",
        amount: annualInsurance,
        note: "연간 납부액",
      },
      ...personalDeductionItems,
    );
    appendTaxSummary(
      comprehensive.grossIncomeTax,
      annualIncomeTax,
      annualLocalTax,
    );
    incomeDeductions.push({
      label: "원천징수 합계",
      amount: annualWithholdingTotal,
      note: "3.3% × 12개월",
    });
    if (annualAdditionalTax > 0) {
      incomeDeductions.push({
        label: "추가납부 추정",
        amount: annualAdditionalTax,
        note: "연말정산·5월 신고",
        highlight: true,
      });
    }
  } else if (employmentType === "business") {
    const comprehensive = calcComprehensiveTaxFromBusiness(
      annualGross,
      businessInputMode,
      annualInsurance,
      personalDeductionTotal,
      childTaxCredit,
    );
    taxableIncome = comprehensive.taxableIncome;
    annualIncomeTax = comprehensive.incomeTax;
    annualLocalTax = comprehensive.localTax;
    incomeTax = Math.floor(annualIncomeTax / 12);
    localTax = Math.floor(annualLocalTax / 12);

    incomeDeductions.push(
      {
        label:
          businessInputMode === "profit" ? "연 순익 (사업소득)" : "연 총매출",
        amount: comprehensive.revenue,
      },
    );

    if (businessInputMode === "revenue") {
      incomeDeductions.push({
        label: "필요경비 공제",
        amount: comprehensive.expenseDeduction,
        note: "매출의 60% (간편)",
      });
    }

    if (businessInputMode === "profit") {
      incomeDeductions.push({
        label: "사업소득",
        amount: comprehensive.businessIncome,
        note: "실제 순익 기준",
      });
    }

    incomeDeductions.push(
      {
        label: "4대보험료 소득공제",
        amount: annualInsurance,
        note: "연간 납부액",
      },
      ...personalDeductionItems,
    );
    appendTaxSummary(
      comprehensive.grossIncomeTax,
      annualIncomeTax,
      annualLocalTax,
    );
  } else {
    const earnedDeduction = calcEarnedIncomeDeduction(annualGross);
    taxableIncome = Math.max(
      0,
      annualGross -
        earnedDeduction -
        personalDeductionTotal -
        annualInsurance,
    );
    const grossIncomeTax = calcProgressiveIncomeTax(taxableIncome);
    annualIncomeTax = Math.max(0, grossIncomeTax - childTaxCredit);
    annualLocalTax = Math.floor(annualIncomeTax * RATES_2026.localTaxRatio);
    incomeTax = Math.floor(annualIncomeTax / 12);
    localTax = Math.floor(annualLocalTax / 12);

    incomeDeductions.push(
      { label: "내 연봉 (세전)", amount: annualGross },
      {
        label: "직장인 공제",
        amount: earnedDeduction,
        note: "근로자만 받는 공제",
      },
      ...personalDeductionItems,
      {
        label: "4대보험 낸 돈",
        amount: annualInsurance,
        note: "1년치 보험료",
      },
    );
    appendTaxSummary(
      grossIncomeTax,
      annualIncomeTax,
      annualLocalTax,
    );
  }

  const totalDeductions =
    insurance.nationalPension +
    insurance.healthInsurance +
    insurance.longTermCare +
    insurance.employmentInsurance +
    withholdingTax +
    incomeTax +
    localTax;

  const netMonthly = Math.max(0, monthlyGross - totalDeductions);
  const netAnnual = netMonthly * 12;
  const taxRatio =
    monthlyGross > 0 ? ((monthlyGross - netMonthly) / monthlyGross) * 100 : 0;

  const breakdown: TaxBreakdownItem[] = [
    {
      label: "국민연금",
      amount: insurance.nationalPension,
      note: pensionNote(monthlyGross),
    },
    {
      label: "건강보험",
      amount: insurance.healthInsurance,
      note: healthNote(monthlyGross),
    },
    {
      label: "장기요양보험",
      amount: insurance.longTermCare,
      note: "건보료의 13.14%",
    },
  ];

  if (includeEmployment) {
    breakdown.push({
      label: "고용보험",
      amount: insurance.employmentInsurance,
      note: "0.9%",
    });
  }

  if (employmentType === "freelancer") {
    breakdown.push({
      label: "원천징수세 (3.3%)",
      amount: withholdingTax,
      note: "사업소득세+지방세",
    });
    if (incomeTax > 0) {
      breakdown.push({
        label: "종합소득세 (월 추정)",
        amount: incomeTax,
        note: "연말정산 추가납부 추정",
      });
    }
  } else if (employmentType === "business") {
    breakdown.push({
      label: "종합소득세",
      amount: incomeTax,
      note: "월 추정 분할",
    });
    breakdown.push({
      label: "지방소득세",
      amount: localTax,
      note: "종소세의 10%",
    });
  } else {
    breakdown.push({
      label: "근로소득세",
      amount: incomeTax,
      note: "간이세액 추정",
    });
    breakdown.push({
      label: "지방소득세",
      amount: localTax,
      note: "소득세의 10%",
    });
  }

  breakdown.push({ label: "실수령액", amount: netMonthly });

  return {
    employmentType,
    monthlyGross,
    annualGross,
    ...insurance,
    incomeTax,
    localTax,
    withholdingTax,
    totalDeductions,
    netMonthly,
    netAnnual,
    taxRatio,
    breakdown,
    incomeDeductions,
    taxableIncome,
    annualIncomeTax,
    annualLocalTax,
    annualWithholdingTotal,
    annualAdditionalTax,
    family,
    personalDeductionTotal,
    childTaxCredit,
    spouseDeductionApplied,
    spouseDeductionMessage,
    businessInputMode,
  };
}

export const EMPLOYMENT_LABELS: Record<EmploymentType, string> = {
  freelancer: "프리랜서 (3.3%)",
  business: "개인사업자",
  employee: "근로소득자",
};
