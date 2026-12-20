/**
 * 실업급여(구직급여) 계산 로직.
 *
 * 근거
 * - 고용보험법 제45조(구직급여의 산정 기초 임금일액)
 *   ① 기초임금일액은 평균임금. 다만 이직 전 3개월 임금으로 계산한 평균임금이 통상임금에 미치지 못하면 통상임금을 기초임금일액으로 본다.
 *   ④ 최저기초임금일액 = 이직일 당시 최저임금 시간급 × 이직 전 1일 소정근로시간
 *   ⑤ 기초임금일액이 대통령령으로 정하는 금액을 넘으면 그 금액을 기초임금일액으로 한다(시행령 제68조①).
 * - 고용보험법 제46조(구직급여일액)
 *   ① 기초임금일액 × 60%. 다만 기초임금일액이 최저기초임금일액 이하이면 최저기초임금일액 × 80%(최저구직급여일액)
 *   ② 제1항제1호로 계산한 금액이 최저구직급여일액보다 낮으면 최저구직급여일액을 지급
 * - 고용보험법 제50조·별표 1(소정급여일수 120~270일), 제49조(대기기간 7일)
 * - 최저임금: 2025년 10,030원 / 2026년 10,320원 / 2027년 10,700원(고용노동부 고시 제2026-60호, 2026-08-05)
 * - 2026년 기초일액 상한 113,500원(대통령령 제36588호, 2026-09-18 시행), 1일 상한 68,100원
 * - 2027년: 하한 68,480원 확정(10,700 × 8시간 × 80%).
 *   상한은 시행령 제68조① 개정(입법예고, 고용노동부 공고 제2026-446호) 전이므로 현행 113,500원을 기본으로 하고,
 *   개정안 산식(최저임금 × 8시간 × 1,374/1,000 = 117,614원 → 60% = 70,568원)은 가정값으로 함께 제공한다.
 *   기준일 2026-12-20, 개정 시행령 공포 전.
 * - 조기재취업수당: 구직급여일액 × 남은 소정급여일수 × 1/2, 남은 일수가 소정급여일수의 1/2 이상.
 *   지급 제외 임금액 월 300만원(고용노동부 고시 제2026-71호, 2026-11-01 이후 수급자격 인정 신청자).
 *
 * 주 6일 지급(법률 개정안, 국회 심의 중)은 확정되지 않아 계산 로직에 넣지 않는다.
 * 2028-01-01 이후 이직자부터는 이직 전 1년 보수 기준으로 바뀐다(법률 제21473호) — 이 계산기는 2025~2027년 이직일만 지원한다.
 *
 * 기준일: 2026-12-20
 */

export type CapStatus = "확정" | "시행령 공포 전";
export type CapScenario = "current" | "proposed";

export type UnemploymentRule = {
  /** 적용 연도(이직일 기준) */
  year: number;
  /** 이직일 당시 최저임금 시간급(원) */
  minWageHourly: number;
  /** 구직급여 지급률(60%) */
  benefitRate: number;
  /** 최저구직급여일액 산정률(80%) */
  floorRate: number;
  /** 현행 시행령 제68조①의 기초일액 상한(원) */
  baseDailyCap: number;
  /** 상한의 확정 여부 */
  capStatus: CapStatus;
  /** 상한 근거 */
  capSource: string;
  /**
   * 시행령 개정안(입법예고) 기준 기초일액 상한(원).
   * 공포된 뒤에는 이 값을 baseDailyCap으로 옮기고 이 필드를 지우면 한 줄 교체로 끝난다.
   */
  proposedBaseDailyCap?: number;
  proposedCapSource?: string;
};

/**
 * 연도별 상수. 2027년 상한 시행령이 공포되면 2027 객체의 baseDailyCap을
 * proposedBaseDailyCap(117,614) 값으로 바꾸고 capStatus를 "확정"으로 고치면 된다.
 */
export const UNEMPLOYMENT_RULES: Record<number, UnemploymentRule> = {
  2025: {
    year: 2025,
    minWageHourly: 10_030,
    benefitRate: 0.6,
    floorRate: 0.8,
    baseDailyCap: 110_000,
    capStatus: "확정",
    capSource: "고용보험법 시행령 제68조①(2025년 적용, 기초일액 110,000원)",
  },
  2026: {
    year: 2026,
    minWageHourly: 10_320,
    benefitRate: 0.6,
    floorRate: 0.8,
    baseDailyCap: 113_500,
    capStatus: "확정",
    capSource: "고용보험법 시행령 제68조①(대통령령 제36588호, 2026-09-18 시행)",
  },
  2027: {
    year: 2027,
    minWageHourly: 10_700,
    benefitRate: 0.6,
    floorRate: 0.8,
    // 2026-12-20 기준 시행령 개정 공포 전 — 현행 제68조① 113,500원이 그대로 유효하다.
    baseDailyCap: 113_500,
    capStatus: "시행령 공포 전",
    capSource: "고용보험법 시행령 제68조①(현행, 대통령령 제36588호) — 2027년 개정 전",
    // 개정안: 최저임금 10,700원 × 8시간 × 1,374/1,000 = 117,614원(원 미만 반올림)
    proposedBaseDailyCap: 117_614,
    proposedCapSource: "고용보험법 시행령 일부개정령안(고용노동부 공고 제2026-446호, 입법예고 2026-09-22~11-02, 공포 전)",
  },
};

export const LATEST_RULE_YEAR = 2027;
export const EARLIEST_RULE_YEAR = 2025;
export const WAITING_DAYS = 7;
export const EARLY_REEMPLOYMENT_WAGE_LIMIT = 3_000_000;
export const DAILY_HOURS_OPTIONS = [4, 5, 6, 7, 8] as const;

/** 이직일(YYYY-MM-DD)이 속한 연도의 기준을 돌려준다. 지원 범위를 벗어나면 가장 가까운 연도로 계산한다. */
export function ruleYearOf(separationDate: string): number {
  const year = Number(separationDate.slice(0, 4));
  if (!Number.isFinite(year)) return LATEST_RULE_YEAR;
  if (year < EARLIEST_RULE_YEAR) return EARLIEST_RULE_YEAR;
  if (year > LATEST_RULE_YEAR) return LATEST_RULE_YEAR;
  return year;
}

export function getRule(separationDate: string, scenario: CapScenario = "current"): UnemploymentRule {
  const base = UNEMPLOYMENT_RULES[ruleYearOf(separationDate)];
  if (scenario === "proposed" && base.proposedBaseDailyCap) {
    return { ...base, baseDailyCap: base.proposedBaseDailyCap };
  }
  return base;
}

/* ── 날짜 계산(UTC 기준으로 시간대 영향을 받지 않게 처리) ───────────── */

function toUtcDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return date;
}

function addMonthsUtc(date: Date, months: number): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + months;
  const targetY = y + Math.floor(m / 12);
  const targetM = ((m % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetY, targetM + 1, 0)).getUTCDate();
  return new Date(Date.UTC(targetY, targetM, Math.min(date.getUTCDate(), lastDay)));
}

/**
 * 이직일 직전 3개월의 역일수(89~92일).
 * 기간은 [이직일 3개월 전 같은 날, 이직일 전날]이다. 예) 이직일 2027-01-01 → 2026-10-01~12-31 = 92일.
 */
export function calcThreeMonthDays(separationDate: string): number {
  const end = toUtcDate(separationDate);
  if (!end) return 92;
  const start = addMonthsUtc(end, -3);
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  return days >= 89 && days <= 92 ? days : 92;
}

/* ── 일액 계산 ─────────────────────────────────────────────────── */

/** 최저구직급여일액(하한) = 최저임금 × 1일 소정근로시간 × 80% */
export function floorDailyBenefit(rule: UnemploymentRule, dailyHours: number): number {
  const hours = clampHours(dailyHours);
  return Math.round(rule.minWageHourly * hours * rule.floorRate);
}

/** 상한 구직급여일액 = 기초일액 상한 × 60% */
export function ceilingDailyBenefit(rule: UnemploymentRule, scenario: CapScenario = "current"): number {
  const cap = scenario === "proposed" && rule.proposedBaseDailyCap ? rule.proposedBaseDailyCap : rule.baseDailyCap;
  return Math.round(cap * rule.benefitRate);
}

function clampHours(hours: number): number {
  if (!Number.isFinite(hours) || hours <= 0) return 8;
  return Math.min(8, Math.max(1, hours));
}

/* ── 소정급여일수(고용보험법 별표 1) ───────────────────────────────── */

export type InsuredBand = {
  id: "lt1" | "1to3" | "3to5" | "5to10" | "gte10";
  label: string;
  under50: number;
  over50: number;
};

export const INSURED_BANDS: InsuredBand[] = [
  { id: "lt1", label: "1년 미만", under50: 120, over50: 120 },
  { id: "1to3", label: "1년 이상 3년 미만", under50: 150, over50: 180 },
  { id: "3to5", label: "3년 이상 5년 미만", under50: 180, over50: 210 },
  { id: "5to10", label: "5년 이상 10년 미만", under50: 210, over50: 240 },
  { id: "gte10", label: "10년 이상", under50: 240, over50: 270 },
];

/** 피보험기간(개월)이 들어가는 구간 */
export function insuredBandOf(insuredMonths: number): InsuredBand {
  const months = Math.max(0, insuredMonths);
  if (months < 12) return INSURED_BANDS[0];
  if (months < 36) return INSURED_BANDS[1];
  if (months < 60) return INSURED_BANDS[2];
  if (months < 120) return INSURED_BANDS[3];
  return INSURED_BANDS[4];
}

/** 소정급여일수(120~270일). 50세 이상 또는 장애인이면 긴 표를 쓴다. */
export function insuredDaysOf(age: number, insuredMonths: number, disabled: boolean): number {
  const band = insuredBandOf(insuredMonths);
  const senior = age >= 50 || disabled;
  return senior ? band.over50 : band.under50;
}

/* ── 본 계산 ───────────────────────────────────────────────────── */

export type UnemploymentInput = {
  /** 이직일(YYYY-MM-DD). 금액 기준은 신청일이 아니라 이직일이다. */
  separationDate: string;
  /** 이직일 기준 만 나이 */
  age: number;
  /** 장애인 여부(소정급여일수에서 50세 이상과 같은 표를 쓴다) */
  disabled: boolean;
  /** 이직 전 1일 소정근로시간(1~8) */
  dailyHours: number;
  /** 고용보험 피보험기간(개월). 1년 미만은 12개월 미만 */
  insuredMonths: number;
  /** 이직 전 3개월 동안 받은 임금 총액(원, 세전) */
  wageTotal3Months: number;
  /** 3개월 역일수 직접 입력(비우거나 0이면 이직일로 자동 계산) */
  days3Months?: number;
  /** 월 통상임금(원, 선택). 입력하면 1일 통상임금(월 × 8 ÷ 209)과 비교한다. */
  monthlyOrdinaryWage?: number;
  /** 2027년 상한 시행령 개정안 가정 여부(기본 current = 현행 시행령) */
  scenario?: CapScenario;
};

export type AppliedLimit = "floor" | "sixty" | "ceiling";

export type UnemploymentResult = {
  ruleYear: number;
  rule: UnemploymentRule;
  scenario: CapScenario;
  capStatus: CapStatus;
  /** 화면·표시용 기준 연도. 지원 범위 밖이면 ruleYear와 실제 연도가 다를 수 있다. */
  separationYear: number;
  outOfRange: boolean;
  dailyHours: number;
  days3Months: number;
  days3MonthsAuto: number;
  averageDailyWage: number;
  ordinaryDailyWage: number | null;
  ordinaryApplied: boolean;
  baseDailyWage: number;
  baseDailyCap: number;
  cappedBaseDailyWage: number;
  sixtyPercent: number;
  floorDaily: number;
  ceilingDaily: number;
  dailyBenefit: number;
  applied: AppliedLimit;
  senior: boolean;
  insuredDays: number;
  insuredBand: InsuredBand;
  totalBenefit: number;
  monthlyBenefit: number;
  /** 같은 조건에서 시행령 개정안 기준 1일 금액(2027년만 제공) */
  proposedDailyBenefit?: number;
  proposedCeilingDaily?: number;
  notes: string[];
};

const safeAmount = (value: number | undefined): number =>
  Number.isFinite(value) && (value as number) > 0 ? Math.floor(value as number) : 0;

export function calculateUnemployment(input: UnemploymentInput): UnemploymentResult {
  const scenario: CapScenario = input.scenario === "proposed" ? "proposed" : "current";
  const separationYear = Number(input.separationDate.slice(0, 4)) || LATEST_RULE_YEAR;
  const rule = getRule(input.separationDate, scenario);
  const outOfRange = separationYear < EARLIEST_RULE_YEAR || separationYear > LATEST_RULE_YEAR;

  const dailyHours = clampHours(input.dailyHours);
  const days3MonthsAuto = calcThreeMonthDays(input.separationDate);
  const manualDays = input.days3Months && input.days3Months > 0 ? Math.floor(input.days3Months) : 0;
  // 직접 입력은 89~100일처럼 현실적인 범위만 받아들이고, 범위를 벗어나면 자동 계산값을 쓴다.
  const days3Months = manualDays >= 28 && manualDays <= 100 ? manualDays : days3MonthsAuto;

  const wageTotal = safeAmount(input.wageTotal3Months);
  const averageDailyWage = wageTotal > 0 ? Math.round(wageTotal / days3Months) : 0;

  const ordinaryWageTotal = safeAmount(input.monthlyOrdinaryWage);
  const ordinaryDailyWage = ordinaryWageTotal > 0 ? Math.round((ordinaryWageTotal * 8) / 209) : null;
  const ordinaryApplied = ordinaryDailyWage !== null && ordinaryDailyWage > averageDailyWage;

  // 제45조① 단서: 3개월 평균임금이 통상임금보다 적으면 통상임금을 기초일액으로 본다.
  const baseDailyWage = ordinaryApplied ? (ordinaryDailyWage as number) : averageDailyWage;
  const cap = scenario === "proposed" && rule.proposedBaseDailyCap ? rule.proposedBaseDailyCap : rule.baseDailyCap;
  const cappedBaseDailyWage = Math.min(baseDailyWage, cap);
  // 기초일액의 60% (통상 원 미만은 반올림)
  const sixtyPercent = Math.round(cappedBaseDailyWage * rule.benefitRate);
  const ceilingDaily = Math.round(cap * rule.benefitRate);
  const floorDaily = floorDailyBenefit(rule, dailyHours);
  // 제46조②: 60% 계산값이 하한보다 낮으면 하한을 지급한다.
  const dailyBenefit = Math.max(sixtyPercent, floorDaily);
  const applied: AppliedLimit =
    dailyBenefit === floorDaily && sixtyPercent <= floorDaily
      ? "floor"
      : baseDailyWage > cap
        ? "ceiling"
        : "sixty";

  const senior = input.age >= 50 || input.disabled;
  const insuredMonths = Math.max(0, Math.floor(input.insuredMonths || 0));
  const insuredBand = insuredBandOf(insuredMonths);
  const insuredDays = senior ? insuredBand.over50 : insuredBand.under50;

  const notes: string[] = [];
  if (outOfRange) {
    notes.push(
      separationYear > LATEST_RULE_YEAR
        ? "2028년 1월 1일 이후 이직자는 이직 전 1년 보수 기준으로 산정 방식이 바뀝니다. 이 계산기는 2025~2027년 이직일 기준만 지원하므로 2027년 기준으로 계산했습니다."
        : "2025년 이전 이직일은 지원하지 않아 2025년 기준으로 계산했습니다. 실제 금액은 고용센터에 확인하세요.",
    );
  }
  if (rule.proposedBaseDailyCap) {
    notes.push("2027년 상한은 시행령 개정 공포 전입니다. 현행 시행령(68,100원)대로면 제46조②에 따라 하한 68,480원이 적용됩니다.");
  }
  if (ordinaryApplied) {
    notes.push("3개월 평균임금이 통상임금보다 낮아 통상임금(월 × 8 ÷ 209)을 기초일액으로 적용했습니다(제45조① 단서).");
  }
  if (baseDailyWage > cap) {
    notes.push(`기초일액이 상한 ${formatWonPlain(cap)}원을 넘어 상한으로 잘랐습니다.`);
  }
  notes.push("모의 계산이며, 실제 수급자격과 금액은 이직확인서의 1일 소정근로시간·임금과 고용센터 결정에 따라 달라집니다.");

  const totalBenefit = dailyBenefit * insuredDays;
  const monthlyBenefit = dailyBenefit * 30;

  let proposedDailyBenefit: number | undefined;
  let proposedCeilingDaily: number | undefined;
  if (rule.proposedBaseDailyCap) {
    const pCap = rule.proposedBaseDailyCap;
    proposedCeilingDaily = Math.round(pCap * rule.benefitRate);
    const pSixty = Math.round(Math.min(baseDailyWage, pCap) * rule.benefitRate);
    proposedDailyBenefit = Math.max(pSixty, floorDaily);
  }

  return {
    ruleYear: rule.year,
    rule,
    scenario,
    capStatus: rule.capStatus,
    separationYear,
    outOfRange,
    dailyHours,
    days3Months,
    days3MonthsAuto,
    averageDailyWage,
    ordinaryDailyWage,
    ordinaryApplied,
    baseDailyWage,
    baseDailyCap: cap,
    cappedBaseDailyWage,
    sixtyPercent,
    floorDaily,
    ceilingDaily,
    dailyBenefit,
    applied,
    senior,
    insuredDays,
    insuredBand,
    totalBenefit,
    monthlyBenefit,
    proposedDailyBenefit,
    proposedCeilingDaily,
    notes,
  };
}

/* ── 조기재취업수당(간이 계산) ────────────────────────────────────── */

export type EarlyReemploymentResult = {
  remainingDays: number;
  eligible: boolean;
  amount: number;
  reason: string;
};

/**
 * 조기재취업수당 = 구직급여일액 × 남은 소정급여일수 × 1/2.
 * 재취업한 날의 전날 기준으로 소정급여일수의 1/2 이상이 남아야 한다.
 * 월 300만원 이상 임금을 받는 곳에 재취업하면 제외된다(2026-11-01 이후 수급자격 인정 신청자).
 */
export function calculateEarlyReemployment(dailyBenefit: number, totalDays: number, receivedDays: number): EarlyReemploymentResult {
  const received = Math.max(0, Math.min(totalDays, Math.floor(receivedDays || 0)));
  const remainingDays = totalDays - received;
  if (remainingDays <= 0) {
    return { remainingDays: 0, eligible: false, amount: 0, reason: "남은 소정급여일수가 없습니다." };
  }
  if (remainingDays * 2 < totalDays) {
    return {
      remainingDays,
      eligible: false,
      amount: 0,
      reason: `남은 일수(${remainingDays}일)가 소정급여일수의 절반(${Math.ceil(totalDays / 2)}일)에 못 미쳐 대상이 아닙니다.`,
    };
  }
  const amount = Math.floor((dailyBenefit * remainingDays) / 2);
  return {
    remainingDays,
    eligible: true,
    amount,
    reason: `남은 ${remainingDays}일의 절반인 ${Math.floor(remainingDays / 2)}일분을 일시금으로 받습니다.`,
  };
}

/* ── 표시용 도우미 ──────────────────────────────────────────────── */

export function formatWonPlain(value: number): string {
  return new Intl.NumberFormat("ko-KR").format(Math.round(value));
}

/** 연도별·소정근로시간별 하한·상한 표(계산기 하단 안내용) */
export function limitTable(year: number): { hours: number; floor: number; ceiling: number }[] {
  const rule = UNEMPLOYMENT_RULES[year];
  if (!rule) return [];
  const ceiling = Math.round(rule.baseDailyCap * rule.benefitRate);
  return [4, 5, 6, 7, 8].map((hours) => ({
    hours,
    floor: floorDailyBenefit(rule, hours),
    ceiling,
  }));
}
