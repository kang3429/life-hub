/**
 * 연말정산 환급액 계산 로직 (2025년 귀속 · 2026년 귀속).
 *
 * 근거(2026-11-29 확인)
 * - 소득세법 제47조(근로소득공제), 제50조·제51조(인적공제), 제52조(특별소득공제: 건강·장기요양·고용보험료),
 *   제55조(기본세율), 제59조(근로소득세액공제), 제59조의2(자녀세액공제), 제59조의3(혼인세액공제),
 *   제59조의4(특별세액공제), 제126조의2(신용카드 등)
 * - 조세특례제한법 제126조의2(신용카드 등 사용금액 소득공제) — 2026년 귀속부터 자녀 수에 따른 기본한도 상향
 * - 국세청 「연말정산 종합 안내」(근로소득공제·근로소득세액공제·자녀세액공제·특별세액공제·기본세율)
 * - 국민연금법 제88조 및 부칙(2026년 9.5%, 근로자 4.75%) — 국민연금공단 4대보험료 안내
 * - 국민건강보험법 시행령 제44조(2026년 7.19%), 노인장기요양보험법 시행령 제4조(0.9448%)
 * - 고용보험법 시행령 제12조(실업급여 1.8%, 근로자 0.9%)
 *
 * 이 계산기는 근로소득만 있는 거주자의 연말정산을 다룹니다. 세액감면, 주택마련저축,
 * 장기주택저당차입금 이자, 정치자금·고향사랑기부금 등은 반영하지 않습니다(화면에 명시).
 */

export type TaxYear = 2025 | 2026;

export type YearEndTaxInput = {
  taxYear: TaxYear;
  /** 총급여액(비과세소득 제외) */
  grossSalary: number;
  /** 본인 외 기본공제 대상 인원(배우자·직계존비속 등) */
  dependents: number;
  /** 그중 70세 이상(경로우대) */
  seniors: number;
  /** 그중 장애인 */
  disabled: number;
  /** 자녀세액공제 대상 자녀 수(2025년 귀속 8세 이상, 2026년 귀속 9세 이상 20세 이하) */
  children: number;
  /** 신용카드 기본한도에 반영되는 20세 이하 자녀 수(자녀세액공제 대상이 아닌 어린 자녀 포함) */
  cardChildren: number;
  /** 출산·입양 세액공제: 0 없음, 1 첫째, 2 둘째, 3 셋째 이상 */
  birthOrder: 0 | 1 | 2 | 3;
  /** 혼인세액공제(2024~2026년 혼인신고, 생애 1회) */
  marriageCredit: boolean;
  /** 4대보험료 입력 방식 */
  insuranceMode: "auto" | "manual";
  /** 국민연금 근로자 부담분(연) */
  nationalPension: number;
  /** 건강보험·장기요양·고용보험 근로자 부담분 합계(연) */
  healthInsurance: number;
  /** 신용카드 사용액 */
  creditCard: number;
  /** 체크카드·현금영수증 사용액 */
  debitCard: number;
  /** 전통시장 사용액 */
  traditionalMarket: number;
  /** 대중교통 사용액 */
  publicTransport: number;
  /** 도서·공연·영화·수영장·체력단련장 등 문화체육 사용액(총급여 7천만원 이하만) */
  culture: number;
  /** 연금저축 납입액 */
  pensionSavings: number;
  /** IRP·DC 추가 납입액 */
  retirementPension: number;
  /** 보장성보험료 */
  protectionInsurance: number;
  /** 일반 의료비(연 700만원 한도) */
  medicalGeneral: number;
  /** 본인·6세 이하·65세 이상·장애인 의료비(한도 없음) */
  medicalUnlimited: number;
  /** 난임시술비 */
  medicalInfertility: number;
  /** 미숙아·선천성이상아 의료비 */
  medicalPremature: number;
  /** 본인 교육비 */
  educationSelf: number;
  /** 초·중·고 자녀 수 */
  schoolChildren: number;
  /** 초·중·고 교육비 합계 */
  schoolEducation: number;
  /** 대학생 자녀 수 */
  collegeChildren: number;
  /** 대학 교육비 합계 */
  collegeEducation: number;
  /** 특례·일반기부금 */
  donation: number;
  /** 연간 월세액 */
  monthlyRent: number;
  /** 월세 세액공제 요건(무주택 세대주·전입신고 등) 충족 여부 */
  rentEligible: boolean;
  /** 주택자금(전세자금대출 원리금 등) 소득공제 직접 입력 */
  otherDeduction: number;
  /** 기납부세액 입력 방식 */
  prepaidMode: "auto" | "manual";
  /** 원천징수영수증의 기납부세액(소득세+지방소득세) */
  prepaidTax: number;
};

/** 근로소득공제 구간(소득세법 제47조). 공제한도 2,000만원 */
export const EARNED_INCOME_BRACKETS = [
  { upTo: 5_000_000, rate: 0.7, base: 0, from: 0, label: "500만원 이하 70%" },
  { upTo: 15_000_000, rate: 0.4, base: 3_500_000, from: 5_000_000, label: "350만원 + (500만원 초과분 × 40%)" },
  { upTo: 45_000_000, rate: 0.15, base: 7_500_000, from: 15_000_000, label: "750만원 + (1,500만원 초과분 × 15%)" },
  { upTo: 100_000_000, rate: 0.05, base: 12_000_000, from: 45_000_000, label: "1,200만원 + (4,500만원 초과분 × 5%)" },
  {
    upTo: Number.POSITIVE_INFINITY,
    rate: 0.02,
    base: 14_750_000,
    from: 100_000_000,
    label: "1억원 초과 1,475만원+2%",
  },
] as const;

export const EARNED_INCOME_DEDUCTION_CAP = 20_000_000;

/** 종합소득세 기본세율(소득세법 제55조) */
export const TAX_BRACKETS = [
  { upTo: 14_000_000, rate: 0.06, deduction: 0, label: "1,400만원 이하 6%" },
  { upTo: 50_000_000, rate: 0.15, deduction: 1_260_000, label: "1,400만~5,000만원 15%" },
  { upTo: 88_000_000, rate: 0.24, deduction: 5_760_000, label: "5,000만~8,800만원 24%" },
  { upTo: 150_000_000, rate: 0.35, deduction: 15_440_000, label: "8,800만~1억5,000만원 35%" },
  { upTo: 300_000_000, rate: 0.38, deduction: 19_940_000, label: "1억5,000만~3억원 38%" },
  { upTo: 500_000_000, rate: 0.4, deduction: 25_940_000, label: "3억~5억원 40%" },
  { upTo: 1_000_000_000, rate: 0.42, deduction: 35_940_000, label: "5억~10억원 42%" },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.45, deduction: 65_940_000, label: "10억원 초과 45%" },
] as const;

export const PERSONAL_DEDUCTION = 1_500_000;
export const SENIOR_EXTRA = 1_000_000;
export const DISABLED_EXTRA = 2_000_000;
export const STANDARD_TAX_CREDIT = 130_000;
export const AGGREGATE_DEDUCTION_CAP = 25_000_000;
export const LOCAL_INCOME_TAX_RATE = 0.1;

/**
 * 근로자 부담 4대보험료율(비과세 제외 보수 기준).
 * 2025년: 국민연금 9%(근로자 4.5%), 건강보험 7.09%+장기요양 0.9182%(근로자 4.0041%), 고용 0.9%
 * 2026년: 국민연금 9.5%(근로자 4.75%), 건강보험 7.19%+장기요양 0.9448%(근로자 4.0674%), 고용 0.9%
 */
export const INSURANCE_RATES: Record<TaxYear, {
  nationalPensionEmployee: number;
  healthAndCareEmployee: number;
  employmentEmployee: number;
  pensionIncomeCapMonthly: number;
  pensionIncomeFloorMonthly: number;
}> = {
  2025: {
    nationalPensionEmployee: 0.045,
    healthAndCareEmployee: 0.040041,
    employmentEmployee: 0.009,
    pensionIncomeCapMonthly: 6_370_000,
    pensionIncomeFloorMonthly: 400_000,
  },
  2026: {
    nationalPensionEmployee: 0.0475,
    healthAndCareEmployee: 0.040674,
    employmentEmployee: 0.009,
    pensionIncomeCapMonthly: 6_590_000,
    pensionIncomeFloorMonthly: 410_000,
  },
};

export type CardDetail = {
  used: number;
  threshold: number;
  eligible: number;
  baseLimit: number;
  base: number;
  specialPool: number;
  additionalLimit: number;
  additional: number;
  deduction: number;
  baseLimitLabel: string;
};

export type YearEndTaxResult = {
  taxYear: TaxYear;
  grossSalary: number;
  earnedIncomeDeduction: number;
  earnedIncome: number;
  earnedIncomeLabel: string;
  personal: { self: number; dependents: number; senior: number; disabled: number; total: number };
  nationalPension: number;
  healthInsurance: number;
  card: CardDetail;
  otherDeduction: number;
  aggregateOver: number;
  totalDeductions: number;
  taxableBase: number;
  taxRate: number;
  taxRateLabel: string;
  progressiveDeduction: number;
  calculatedTax: number;
  credits: {
    earnedIncome: number;
    child: number;
    birth: number;
    marriage: number;
    pension: number;
    pensionBase: number;
    pensionRate: number;
    protection: number;
    protectionBase: number;
    medical: number;
    medicalBase: number;
    medicalThreshold: number;
    education: number;
    educationBase: number;
    donation: number;
    donationBase: number;
    rent: number;
    rentBase: number;
    rentRate: number;
    specialTotal: number;
    standard: number;
    appliedSpecialOrStandard: number;
    usedStandard: boolean;
    total: number;
    cappedByCalculatedTax: boolean;
  };
  determinedIncomeTax: number;
  localIncomeTax: number;
  totalTax: number;
  prepaid: number;
  prepaidEstimated: boolean;
  settlement: number;
  refund: number;
  additionalPayment: number;
  effectiveRate: number;
  marginalRate: number;
  tips: string[];
};

const clampPositive = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0);
const roundWon = (value: number) => Math.round(value);

export function earnedIncomeDeduction(gross: number): { amount: number; label: string } {
  const salary = clampPositive(gross);
  const bracket = EARNED_INCOME_BRACKETS.find((item) => salary <= item.upTo) ?? EARNED_INCOME_BRACKETS[0];
  const amount = Math.min(bracket.base + Math.max(0, salary - bracket.from) * bracket.rate, EARNED_INCOME_DEDUCTION_CAP);
  return { amount: roundWon(amount), label: bracket.label };
}

export function taxBracket(taxableBase: number) {
  const base = clampPositive(taxableBase);
  return TAX_BRACKETS.find((item) => base <= item.upTo) ?? TAX_BRACKETS[0];
}

export function calculatedTax(taxableBase: number): number {
  const base = clampPositive(taxableBase);
  if (base === 0) return 0;
  const bracket = taxBracket(base);
  return roundWon(Math.max(0, base * bracket.rate - bracket.deduction));
}

/** 근로소득세액공제 한도(소득세법 제59조) */
export function earnedIncomeTaxCreditLimit(gross: number): number {
  if (gross <= 33_000_000) return 740_000;
  if (gross <= 70_000_000) return Math.max(740_000 - (gross - 33_000_000) * 0.008, 660_000);
  if (gross <= 120_000_000) return Math.max(660_000 - (gross - 70_000_000) * 0.5, 500_000);
  return Math.max(500_000 - (gross - 120_000_000) * 0.5, 200_000);
}

export function earnedIncomeTaxCredit(tax: number, gross: number): number {
  if (tax <= 0) return 0;
  const raw = tax <= 1_300_000 ? tax * 0.55 : 715_000 + (tax - 1_300_000) * 0.3;
  return roundWon(Math.min(raw, earnedIncomeTaxCreditLimit(gross)));
}

/** 자녀세액공제(2025년·2026년 귀속 동일 금액) */
export function childTaxCredit(children: number): number {
  const count = Math.floor(clampPositive(children));
  if (count <= 0) return 0;
  if (count === 1) return 250_000;
  if (count === 2) return 550_000;
  return 550_000 + (count - 2) * 400_000;
}

/** 신용카드 등 기본공제 한도 */
export function cardBaseLimit(taxYear: TaxYear, gross: number, children: number): { amount: number; label: string } {
  const count = Math.floor(clampPositive(children));
  const under70 = gross <= 70_000_000;
  if (taxYear === 2026) {
    if (under70) {
      const amount = count >= 2 ? 4_000_000 : count === 1 ? 3_500_000 : 3_000_000;
      return { amount, label: count >= 2 ? "자녀 2명 이상 400만원" : count === 1 ? "자녀 1명 350만원" : "자녀 없음 300만원" };
    }
    const amount = count >= 2 ? 3_000_000 : count === 1 ? 2_750_000 : 2_500_000;
    return { amount, label: count >= 2 ? "총급여 7천만 초과·자녀 2명 이상 300만원" : count === 1 ? "총급여 7천만 초과·자녀 1명 275만원" : "총급여 7천만 초과 250만원" };
  }
  return {
    amount: under70 ? 3_000_000 : 2_500_000,
    label: under70 ? "총급여 7천만원 이하 300만원" : "총급여 7천만원 초과 250만원",
  };
}

export function cardDeduction(input: YearEndTaxInput): CardDetail {
  const credit = clampPositive(input.creditCard);
  const debit = clampPositive(input.debitCard);
  const traditional = clampPositive(input.traditionalMarket);
  const transport = clampPositive(input.publicTransport);
  const culture = input.grossSalary <= 70_000_000 ? clampPositive(input.culture) : 0;
  const used = credit + debit + traditional + transport + culture;
  const threshold = input.grossSalary * 0.25;

  // 최저사용금액(총급여 25%)은 공제율이 낮은 결제수단부터 채운 것으로 계산한다(조특법 §126의2 ② 6호).
  let remaining = threshold;
  const order: { amount: number; rate: number }[] = [
    { amount: credit, rate: 0.15 },
    { amount: debit, rate: 0.3 },
    { amount: culture, rate: 0.3 },
    { amount: traditional, rate: 0.4 },
    { amount: transport, rate: 0.4 },
  ];
  let eligible = 0;
  for (const item of order) {
    const usedForThreshold = Math.min(item.amount, remaining);
    remaining -= usedForThreshold;
    eligible += (item.amount - usedForThreshold) * item.rate;
  }
  eligible = roundWon(eligible);

  const cardChildren = Math.max(clampPositive(input.cardChildren), clampPositive(input.children));
  const base = cardBaseLimit(input.taxYear, input.grossSalary, cardChildren);
  const specialPool = roundWon(traditional * 0.4 + transport * 0.4 + culture * 0.3);
  const additionalLimit = input.grossSalary <= 70_000_000 ? 3_000_000 : 2_000_000;
  const basePart = Math.min(eligible, base.amount);
  const additional = Math.min(Math.max(0, eligible - base.amount), specialPool, additionalLimit);

  return {
    used: roundWon(used),
    threshold: roundWon(threshold),
    eligible,
    baseLimit: base.amount,
    base: roundWon(basePart),
    specialPool,
    additionalLimit,
    additional: roundWon(additional),
    deduction: roundWon(basePart + additional),
    baseLimitLabel: base.label,
  };
}

function pensionCreditBase(input: YearEndTaxInput): { base: number; rate: number } {
  const savings = Math.min(clampPositive(input.pensionSavings), 6_000_000);
  const irp = Math.min(clampPositive(input.retirementPension), Math.max(0, 9_000_000 - savings));
  return {
    base: roundWon(savings + irp),
    rate: input.grossSalary <= 55_000_000 ? 0.15 : 0.12,
  };
}

function medicalCredit(input: YearEndTaxInput): { credit: number; base: number; threshold: number } {
  const general = clampPositive(input.medicalGeneral);
  const unlimited = clampPositive(input.medicalUnlimited);
  const infertility = clampPositive(input.medicalInfertility);
  const premature = clampPositive(input.medicalPremature);
  const threshold = input.grossSalary * 0.03;

  // 제59조의4 제2항 제1호: 일반 의료비에서 총급여 3%를 뺀 금액에 연 700만원 한도를 적용한다(한도는 문턱 차감 뒤에 적용).
  let remaining = threshold;
  const generalExcess = Math.min(Math.max(0, general - remaining), 7_000_000);
  remaining = Math.max(0, remaining - general);
  const unlimitedExcess = Math.max(0, unlimited - remaining);
  remaining = Math.max(0, remaining - unlimited);
  const infertilityExcess = Math.max(0, infertility - remaining);
  remaining = Math.max(0, remaining - infertility);
  const prematureExcess = Math.max(0, premature - remaining);

  const credit = (generalExcess + unlimitedExcess) * 0.15 + infertilityExcess * 0.3 + prematureExcess * 0.2;
  return {
    credit: roundWon(credit),
    base: roundWon(generalExcess + unlimitedExcess + infertilityExcess + prematureExcess),
    threshold: roundWon(threshold),
  };
}

function educationCredit(input: YearEndTaxInput): { credit: number; base: number } {
  const self = clampPositive(input.educationSelf);
  const school = Math.min(clampPositive(input.schoolEducation), clampPositive(input.schoolChildren) * 3_000_000);
  const college = Math.min(clampPositive(input.collegeEducation), clampPositive(input.collegeChildren) * 9_000_000);
  const base = roundWon(self + school + college);
  return { credit: roundWon(base * 0.15), base };
}

function donationCredit(input: YearEndTaxInput, earnedIncome: number): { credit: number; base: number } {
  const base = Math.min(clampPositive(input.donation), earnedIncome * 0.3);
  const first = Math.min(base, 10_000_000);
  const over = Math.max(0, base - 10_000_000);
  return { credit: roundWon(first * 0.15 + over * 0.3), base: roundWon(base) };
}

function rentCredit(input: YearEndTaxInput): { credit: number; base: number; rate: number } {
  if (!input.rentEligible || input.grossSalary > 80_000_000) {
    return { credit: 0, base: 0, rate: 0 };
  }
  const base = Math.min(clampPositive(input.monthlyRent), 10_000_000);
  const rate = input.grossSalary <= 55_000_000 ? 0.17 : 0.15;
  return { credit: roundWon(base * rate), base: roundWon(base), rate };
}

/** 자동 추정 4대보험료(2026년 요율, 비과세·상·하한 단순 적용) */
export function estimateInsurance(gross: number, taxYear: TaxYear): { nationalPension: number; healthInsurance: number } {
  const rates = INSURANCE_RATES[taxYear];
  const monthly = gross / 12;
  const pensionBase = Math.min(Math.max(monthly, rates.pensionIncomeFloorMonthly), rates.pensionIncomeCapMonthly);
  return {
    nationalPension: roundWon(pensionBase * rates.nationalPensionEmployee * 12),
    healthInsurance: roundWon(gross * (rates.healthAndCareEmployee + rates.employmentEmployee)),
  };
}

/** 원천징수 기납부세액 간이 추정: 근로소득공제·인적공제·4대보험료만 반영 */
export function estimatePrepaid(input: YearEndTaxInput, personalTotal: number, pension: number, health: number): number {
  const earned = earnedIncomeDeduction(input.grossSalary).amount;
  const base = Math.max(0, input.grossSalary - earned - personalTotal - pension - health);
  const tax = calculatedTax(base);
  const credit = earnedIncomeTaxCredit(tax, input.grossSalary);
  const incomeTax = Math.max(0, tax - credit);
  return roundWon(incomeTax * (1 + LOCAL_INCOME_TAX_RATE));
}

export function calculateYearEndTax(input: YearEndTaxInput): YearEndTaxResult {
  const gross = clampPositive(input.grossSalary);
  const earned = earnedIncomeDeduction(gross);
  const earnedIncome = Math.max(0, gross - earned.amount);

  const self = PERSONAL_DEDUCTION;
  const dependents = roundWon(clampPositive(input.dependents) * PERSONAL_DEDUCTION);
  const senior = roundWon(clampPositive(input.seniors) * SENIOR_EXTRA);
  const disabled = roundWon(clampPositive(input.disabled) * DISABLED_EXTRA);
  const personalTotal = self + dependents + senior + disabled;

  const insurance =
    input.insuranceMode === "auto"
      ? estimateInsurance(gross, input.taxYear)
      : {
          nationalPension: roundWon(clampPositive(input.nationalPension)),
          healthInsurance: roundWon(clampPositive(input.healthInsurance)),
        };

  const card = cardDeduction({ ...input, grossSalary: gross });
  const other = roundWon(clampPositive(input.otherDeduction));
  const aggregate = card.deduction + other;
  const aggregateOver = Math.max(0, aggregate - AGGREGATE_DEDUCTION_CAP);

  const totalDeductions =
    personalTotal + insurance.nationalPension + insurance.healthInsurance + card.deduction + other - aggregateOver;
  const taxableBase = Math.max(0, earnedIncome - totalDeductions);

  const bracket = taxBracket(taxableBase);
  const calculated = calculatedTax(taxableBase);

  const earnedCredit = earnedIncomeTaxCredit(calculated, gross);
  const child = childTaxCredit(input.children);
  const birth =
    input.birthOrder === 1 ? 300_000 : input.birthOrder === 2 ? 500_000 : input.birthOrder === 3 ? 700_000 : 0;
  const marriage = input.taxYear === 2026 && input.marriageCredit ? 500_000 : 0;
  const pension = pensionCreditBase({ ...input, grossSalary: gross });
  const pensionCredit = roundWon(pension.base * pension.rate);

  const protectionBase = Math.min(clampPositive(input.protectionInsurance), 1_000_000);
  const protection = roundWon(protectionBase * 0.12);

  const medical = medicalCredit({ ...input, grossSalary: gross });
  const education = educationCredit(input);
  const donation = donationCredit({ ...input, grossSalary: gross }, earnedIncome);
  const rent = rentCredit({ ...input, grossSalary: gross });

  const specialTotal = protection + medical.credit + education.credit + donation.credit + rent.credit;
  const appliedSpecialOrStandard = Math.max(specialTotal, STANDARD_TAX_CREDIT);
  const usedStandard = specialTotal < STANDARD_TAX_CREDIT;

  const creditRaw = earnedCredit + child + birth + marriage + pensionCredit + appliedSpecialOrStandard;
  const totalCredit = Math.min(creditRaw, calculated);
  const cappedByCalculatedTax = creditRaw > calculated;

  const determinedIncomeTax = Math.max(0, calculated - totalCredit);
  const localIncomeTax = roundWon(determinedIncomeTax * LOCAL_INCOME_TAX_RATE);
  const totalTax = determinedIncomeTax + localIncomeTax;

  const prepaidEstimated = input.prepaidMode === "auto";
  const prepaid = prepaidEstimated
    ? estimatePrepaid({ ...input, grossSalary: gross }, personalTotal, insurance.nationalPension, insurance.healthInsurance)
    : roundWon(clampPositive(input.prepaidTax));

  const settlement = totalTax - prepaid;
  const refund = Math.max(0, -settlement);
  const additionalPayment = Math.max(0, settlement);

  const tips = buildTips({
    input,
    gross,
    personalTotal,
    insurance,
    card,
    pension,
    pensionCredit,
    specialTotal,
    usedStandard,
    medicalThreshold: medical.threshold,
    medicalTotal:
      clampPositive(input.medicalGeneral) +
      clampPositive(input.medicalUnlimited) +
      clampPositive(input.medicalInfertility) +
      clampPositive(input.medicalPremature),
    rent,
    taxableBase,
  });

  return {
    taxYear: input.taxYear,
    grossSalary: gross,
    earnedIncomeDeduction: earned.amount,
    earnedIncome,
    earnedIncomeLabel: earned.label,
    personal: { self, dependents, senior, disabled, total: personalTotal },
    nationalPension: insurance.nationalPension,
    healthInsurance: insurance.healthInsurance,
    card,
    otherDeduction: other,
    aggregateOver,
    totalDeductions,
    taxableBase,
    taxRate: bracket.rate,
    taxRateLabel: bracket.label,
    progressiveDeduction: bracket.deduction,
    calculatedTax: calculated,
    credits: {
      earnedIncome: earnedCredit,
      child,
      birth,
      marriage,
      pension: pensionCredit,
      pensionBase: pension.base,
      pensionRate: pension.rate,
      protection,
      protectionBase: roundWon(protectionBase),
      medical: medical.credit,
      medicalBase: medical.base,
      medicalThreshold: medical.threshold,
      education: education.credit,
      educationBase: education.base,
      donation: donation.credit,
      donationBase: donation.base,
      rent: rent.credit,
      rentBase: rent.base,
      rentRate: rent.rate,
      specialTotal,
      standard: STANDARD_TAX_CREDIT,
      appliedSpecialOrStandard,
      usedStandard,
      total: totalCredit,
      cappedByCalculatedTax,
    },
    determinedIncomeTax,
    localIncomeTax,
    totalTax,
    prepaid,
    prepaidEstimated,
    settlement,
    refund,
    additionalPayment,
    effectiveRate: gross > 0 ? totalTax / gross : 0,
    marginalRate: bracket.rate,
    tips,
  };
}

type TipContext = {
  input: YearEndTaxInput;
  gross: number;
  personalTotal: number;
  insurance: { nationalPension: number; healthInsurance: number };
  card: CardDetail;
  pension: { base: number; rate: number };
  pensionCredit: number;
  specialTotal: number;
  usedStandard: boolean;
  medicalThreshold: number;
  medicalTotal: number;
  rent: { credit: number; base: number; rate: number };
  taxableBase: number;
};

function buildTips(ctx: TipContext): string[] {
  const tips: string[] = [];
  const { input, gross, card, pension, pensionCredit, specialTotal } = ctx;

  if (card.used > 0 && card.used < card.threshold) {
    tips.push(
      `신용카드 등 사용액 ${won(card.used)}이 최저사용금액(총급여 25% = ${won(card.threshold)})에 ${won(
        card.threshold - card.used,
      )} 모자라 소득공제가 0원입니다. 이 선을 넘는 금액부터 공제가 시작됩니다.`,
    );
  } else if (card.used >= card.threshold && card.deduction < card.eligible) {
    tips.push(
      `공제 가능액 ${won(card.eligible)} 가운데 ${won(
        card.eligible - card.deduction,
      )}이 기본한도(${card.baseLimitLabel})와 추가한도에 걸려 공제되지 않았습니다. 한도가 남아 있다면 체크카드·현금영수증(30%)이 신용카드(15%)보다 유리합니다.`,
    );
  }

  const pensionRoom = 9_000_000 - pension.base;
  if (pensionRoom > 0 && gross > 0) {
    tips.push(
      `연금계좌(연금저축+IRP)에 ${won(pensionRoom)}을 더 납입하면 세액공제 대상이 늘어납니다. 지금 공제율 ${Math.round(
        pension.rate * 100,
      )}% 기준 최대 ${won(pensionRoom * pension.rate)}까지 세금이 줄어듭니다(납입한도 900만원).`,
    );
  }

  if (ctx.usedStandard) {
    tips.push(
      `보장성보험·의료비·교육비·기부금·월세 세액공제 합계가 ${won(specialTotal)}이라 13만원보다 적어, 표준세액공제 13만원이 자동 적용되었습니다.`,
    );
  } else {
    tips.push(
      `표준세액공제(13만원) 대신 특별세액공제·월세 세액공제 ${won(specialTotal)}이 적용되었습니다. 두 가지는 함께 받을 수 없습니다.`,
    );
  }

  if (ctx.medicalTotal > 0 && ctx.medicalTotal <= ctx.medicalThreshold) {
    tips.push(
      `의료비 ${won(ctx.medicalTotal)}은 총급여의 3%(${won(
        ctx.medicalThreshold,
      )})를 넘지 않아 공제가 0원입니다. 3%를 넘는 금액부터 15%(난임 30%·미숙아 20%)가 공제됩니다.`,
    );
  } else if (ctx.medicalTotal > ctx.medicalThreshold) {
    tips.push(`의료비는 총급여의 3%(${won(ctx.medicalThreshold)})를 넘는 금액부터 공제됩니다. 실손보험금으로 보전받은 금액은 빼고 입력하세요.`);
  }

  if (input.monthlyRent > 0 && ctx.rent.credit === 0) {
    tips.push(
      gross > 80_000_000
        ? `총급여가 8,000만원을 넘어 월세 세액공제 대상이 아닙니다(무주택 세대주·총급여 8,000만원 이하 요건).`
        : `월세 세액공제 요건(무주택 세대주, 임차주택 전입신고, 국민주택규모 또는 기준시가 4억원 이하)을 확인하세요. 요건을 충족하면 연 1,000만원 한도로 15~17%가 공제됩니다.`,
    );
  }

  if (input.children === 0 && input.dependents > 0) {
    tips.push(
      `자녀세액공제는 2026년 귀속 기준 9세 이상 20세 이하 기본공제 대상 자녀부터 적용됩니다(2025년 귀속은 8세 이상). 2017년생은 2026년 귀속에서 제외됩니다.`,
    );
  }

  if (input.taxYear === 2026 && input.children > 0) {
    tips.push(
      `2026년 귀속부터 신용카드 등 기본공제 한도가 자녀 수에 따라 늘어납니다(자녀 1명 350만원, 2명 이상 400만원, 총급여 7천만원 초과는 275만·300만원).`,
    );
  }

  if (gross > 55_000_000 && gross <= 60_000_000) {
    tips.push(
      `총급여 5,500만원을 넘어 연금계좌 세액공제율이 15%에서 12%로, 월세 세액공제율이 17%에서 15%로 낮아지는 구간입니다.`,
    );
  }

  if (input.prepaidMode === "manual" && input.prepaidTax === 0) {
    tips.push(
      `기납부세액을 0원으로 두면 결정세액 전액이 추가 납부로 표시됩니다. 원천징수영수증의 기납부세액(소득세+지방소득세)을 넣으면 실제 환급액에 가까워집니다.`,
    );
  }

  if (input.prepaidMode === "auto") {
    tips.push(
      `기납부세액은 근로소득공제·인적공제·4대보험료만 반영해 추정했습니다. 실제 원천징수는 간이세액표와 선택한 원천징수 비율(80·100·120%)에 따라 달라지므로, 원천징수영수증의 기납부세액을 직접 넣는 편이 정확합니다.`,
    );
  }

  if (ctx.taxableBase === 0 && gross > 0) {
    tips.push(`소득공제 합계가 근로소득금액을 넘어 과세표준이 0원입니다. 이 경우 산출세액도 0원이라 낸 세금 전액이 환급됩니다.`);
  }

  return tips;
}

const won = (value: number) => `${new Intl.NumberFormat("ko-KR").format(Math.round(value))}원`;

export const DEFAULT_INPUT: YearEndTaxInput = {
  taxYear: 2026,
  grossSalary: 45_000_000,
  dependents: 0,
  seniors: 0,
  disabled: 0,
  children: 0,
  cardChildren: 0,
  birthOrder: 0,
  marriageCredit: false,
  insuranceMode: "auto",
  nationalPension: 0,
  healthInsurance: 0,
  creditCard: 12_000_000,
  debitCard: 4_000_000,
  traditionalMarket: 600_000,
  publicTransport: 600_000,
  culture: 300_000,
  pensionSavings: 0,
  retirementPension: 0,
  protectionInsurance: 0,
  medicalGeneral: 0,
  medicalUnlimited: 0,
  medicalInfertility: 0,
  medicalPremature: 0,
  educationSelf: 0,
  schoolChildren: 0,
  schoolEducation: 0,
  collegeChildren: 0,
  collegeEducation: 0,
  donation: 0,
  monthlyRent: 0,
  rentEligible: false,
  otherDeduction: 0,
  prepaidMode: "auto",
  prepaidTax: 0,
};

/** 빠른 프리셋: 총급여와 가구 형태만 바꾸고 나머지 입력은 유지한다. */
export const PRESETS: { id: string; label: string; hint: string; patch: Partial<YearEndTaxInput> }[] = [
  {
    id: "single-3500",
    label: "연봉 3,500만 · 1인",
    hint: "부양가족 없음",
    patch: { grossSalary: 35_000_000, dependents: 0, seniors: 0, disabled: 0, children: 0, cardChildren: 0, birthOrder: 0 },
  },
  {
    id: "single-4500",
    label: "연봉 4,500만 · 1인",
    hint: "사회초년생",
    patch: { grossSalary: 45_000_000, dependents: 0, seniors: 0, disabled: 0, children: 0, cardChildren: 0, birthOrder: 0 },
  },
  {
    id: "family-6000",
    label: "연봉 6,000만 · 3인 가구",
    hint: "배우자+자녀 1명",
    patch: {
      grossSalary: 60_000_000,
      dependents: 2,
      seniors: 0,
      disabled: 0,
      children: 1,
      cardChildren: 1,
      birthOrder: 0,
      creditCard: 14_000_000,
      debitCard: 6_000_000,
      traditionalMarket: 800_000,
      publicTransport: 900_000,
      culture: 400_000,
    },
  },
  {
    id: "family-7000-3",
    label: "연봉 7,000만 · 자녀 3명",
    hint: "3자녀 가구",
    patch: {
      grossSalary: 70_000_000,
      dependents: 4,
      seniors: 0,
      disabled: 0,
      children: 3,
      cardChildren: 3,
      birthOrder: 0,
      creditCard: 16_000_000,
      debitCard: 8_000_000,
      traditionalMarket: 1_000_000,
      publicTransport: 1_200_000,
      culture: 500_000,
    },
  },
  {
    id: "high-10000",
    label: "연봉 1억 · 1인",
    hint: "고소득 구간",
    patch: { grossSalary: 100_000_000, dependents: 0, seniors: 0, disabled: 0, children: 0, cardChildren: 0, birthOrder: 0 },
  },
];
