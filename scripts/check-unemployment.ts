/**
 * 실업급여(구직급여) 계산기 검산 스크립트.
 * 실행:
 *   npx tsc lib/unemployment.ts scripts/check-unemployment.ts --outDir /tmp/unemp-check \
 *     --module commonjs --target es2022 --moduleResolution node --skipLibCheck --esModuleInterop
 *   node /tmp/unemp-check/scripts/check-unemployment.js
 */
import {
  DAILY_HOURS_OPTIONS,
  UNEMPLOYMENT_RULES,
  calcThreeMonthDays,
  calculateEarlyReemployment,
  calculateUnemployment,
  ceilingDailyBenefit,
  floorDailyBenefit,
  getRule,
  insuredBandOf,
  insuredDaysOf,
  limitTable,
  ruleYearOf,
  type UnemploymentInput,
} from "../lib/unemployment";

let passed = 0;
const failures: string[] = [];

function check(name: string, actual: number | string | boolean | null | undefined, expected: number | string | boolean | null | undefined) {
  const ok = actual === expected;
  if (ok) {
    passed += 1;
  } else {
    failures.push(`${name}: 실제 ${String(actual)} / 기대 ${String(expected)}`);
  }
}

const base: UnemploymentInput = {
  separationDate: "2026-12-31",
  age: 40,
  disabled: false,
  dailyHours: 8,
  insuredMonths: 36,
  wageTotal3Months: 9_000_000,
  days3Months: 92,
};
const calc = (patch: Partial<UnemploymentInput>) => calculateUnemployment({ ...base, ...patch });

/* ── 1. 이직일 기준 연도 분기 ─────────────────────────────────── */
check("2026-12-31 이직 → 2026년", ruleYearOf("2026-12-31"), 2026);
check("2027-01-01 이직 → 2027년", ruleYearOf("2027-01-01"), 2027);
check("2026-01-01 이직 → 2026년", ruleYearOf("2026-01-01"), 2026);
check("2024-05-01 이직 → 2025년으로 보정", ruleYearOf("2024-05-01"), 2025);
check("2028-01-01 이직 → 2027년으로 보정", ruleYearOf("2028-01-01"), 2027);
check("2027년 기준 상태", getRule("2027-01-01").capStatus, "확정");
check("2027년 확정 상한 기초일액", getRule("2027-01-01").baseDailyCap, 117_614);
check("2026년 상한 기초일액", getRule("2026-12-31").baseDailyCap, 113_500);

/* ── 2. 3개월 역일수 자동 계산(89~92일) ──────────────────────── */
check("이직일 2027-01-01 역일수", calcThreeMonthDays("2027-01-01"), 92);
check("이직일 2027-03-01 역일수", calcThreeMonthDays("2027-03-01"), 90);
check("이직일 2026-03-01 역일수", calcThreeMonthDays("2026-03-01"), 90);
check("이직일 2026-06-15 역일수", calcThreeMonthDays("2026-06-15"), 92);
check("이직일 2027-05-31 역일수", calcThreeMonthDays("2027-05-31"), 92);
for (const d of ["2026-01-01", "2026-02-01", "2026-04-15", "2026-12-31", "2027-01-01", "2027-02-28", "2027-08-31", "2027-12-31"]) {
  const days = calcThreeMonthDays(d);
  check(`역일수 범위(${d})`, days >= 89 && days <= 92, true);
}

/* ── 3. 고용보험법 제46조: 하한·60%·상한 컷 ──────────────────── */
check("2026 8h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2026], 8), 66_048);
check("2026 8h 상한", ceilingDailyBenefit(UNEMPLOYMENT_RULES[2026]), 68_100);
check("2027 8h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2027], 8), 68_480);
check("2027 확정 상한", ceilingDailyBenefit(UNEMPLOYMENT_RULES[2027]), 70_568);
check("2027 기초일액 상한 산식(10,700×8×1.374)", Math.round(10_700 * 8 * 1.374 * 10) / 10, 117_614.4);
check("2027 1일 상한 산식(117,614.4×60%, 원 미만 절사)", Math.floor(117_614.4 * 0.6), 70_568);
check("2025 8h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2025], 8), 64_192);
check("2025 8h 상한", ceilingDailyBenefit(UNEMPLOYMENT_RULES[2025]), 66_000);

{
  // 이직일 2026-12-31, 월 250만원(3개월 750만원 ÷ 92일 = 81,522원) → 60% 48,913원 < 하한
  const r = calc({ wageTotal3Months: 7_500_000 });
  check("2026 월 250만 기초일액", r.averageDailyWage, 81_522);
  check("2026 월 250만 60%", r.sixtyPercent, 48_913);
  check("2026 월 250만 1일 지급액(하한)", r.dailyBenefit, 66_048);
  check("2026 월 250만 적용", r.applied, "floor");
  check("2026 월 250만 총액(180일)", r.totalBenefit, 11_888_640);
}
{
  // 같은 조건을 2027-01-01 이직으로 → 하한이 68,480원으로 오른다
  const r = calc({ separationDate: "2027-01-01", wageTotal3Months: 7_500_000 });
  check("2027 1월 1일 이직년도", r.ruleYear, 2027);
  check("2027 월 250만 기초일액", r.averageDailyWage, 81_522);
  check("2027 월 250만 1일 지급액(하한 68,480)", r.dailyBenefit, 68_480);
  check("2027 월 250만 적용", r.applied, "floor");
  check("2027 월 250만 월 환산(30일)", r.monthlyBenefit, 2_054_400);
  check("2027 월 250만 총액(180일)", r.totalBenefit, 12_326_400);
}
{
  // 2026 60%가 그대로 적용되는 구간: 월 340만원 수준(3개월 1,020만원 ÷ 92일 = 110,870원 → 66,522원)
  const r = calc({ wageTotal3Months: 10_200_000 });
  check("2026 중간 구간 기초일액", r.averageDailyWage, 110_870);
  check("2026 중간 구간 60%", r.sixtyPercent, 66_522);
  check("2026 중간 구간 1일 지급액", r.dailyBenefit, 66_522);
  check("2026 중간 구간 적용", r.applied, "sixty");
}
{
  // 2026 고임금: 3개월 1,200만원 ÷ 92일 = 130,435원 → 기초일액 상한 113,500원 → 68,100원
  const r = calc({ wageTotal3Months: 12_000_000 });
  check("2026 고임금 기초일액", r.baseDailyWage, 130_435);
  check("2026 고임금 기초일액 상한", r.cappedBaseDailyWage, 113_500);
  check("2026 고임금 1일 지급액(상한)", r.dailyBenefit, 68_100);
  check("2026 고임금 적용", r.applied, "ceiling");
  check("2026 고임금 총액(270일)", calc({ wageTotal3Months: 12_000_000, age: 55, insuredMonths: 120 }).totalBenefit, 18_387_000);
}
{
  // 2027 확정 시행령: 고임금이면 기초일액 상한 117,614원 → 60% 70,568원
  const r = calc({ separationDate: "2027-01-01", wageTotal3Months: 30_000_000 });
  check("2027 고임금 기초일액", r.baseDailyWage, 326_087);
  check("2027 고임금 기초일액 상한", r.cappedBaseDailyWage, 117_614);
  check("2027 고임금 1일 지급액(상한)", r.dailyBenefit, 70_568);
  check("2027 고임금 적용", r.applied, "ceiling");
  check("2027 고임금 상한 상태", r.capStatus, "확정");
  check("2027 고임금 8h 상한액", r.ceilingDaily, 70_568);
}
{
  // 2027 확정: 월 400만원(3개월 1,200만원 ÷ 92일 = 130,435원) → 상한 117,614 → 70,568원, 180일 12,702,240원
  const r = calc({ separationDate: "2027-01-01", wageTotal3Months: 12_000_000 });
  check("2027 400만 기초일액", r.averageDailyWage, 130_435);
  check("2027 400만 1일", r.dailyBenefit, 70_568);
  check("2027 400만 적용", r.applied, "ceiling");
  check("2027 400만 180일 총액", r.totalBenefit, 12_702_240);
  check("2027 400만 2026년 대비 하루 차", r.dailyBenefit - 68_100, 2_468);
  check("2027 400만 2026년 대비 180일 차", r.totalBenefit - 12_258_000, 444_240);
  const r270 = calc({ separationDate: "2027-01-01", wageTotal3Months: 30_000_000, age: 55, insuredMonths: 120 });
  check("2027 고임금 총액(270일)", r270.totalBenefit, 19_053_360);
}
{
  // 2027 확정 상한 경계와 60% 구간(하한 68,480원 < 60% < 상한 70,568원)
  const low = calc({ separationDate: "2027-01-01", wageTotal3Months: 7_500_000 });
  check("2027 저임금 1일(하한)", low.dailyBenefit, 68_480);
  const under = calc({ separationDate: "2027-01-01", wageTotal3Months: 10_500_000 });
  check("2027 기초일액 114,130", under.baseDailyWage, 114_130);
  check("2027 60% 68,478 → 하한 68,480", under.dailyBenefit, 68_480);
  check("2027 하한 경계 적용", under.applied, "floor");
  const over = calc({ separationDate: "2027-01-01", wageTotal3Months: 10_500_500 });
  check("2027 기초일액 114,136", over.baseDailyWage, 114_136);
  check("2027 60% 68,482 그대로", over.dailyBenefit, 68_482);
  check("2027 60% 구간 적용", over.applied, "sixty");
  const between = calc({ separationDate: "2027-01-01", wageTotal3Months: 10_672_000 });
  check("2027 기초일액 116,000", between.baseDailyWage, 116_000);
  check("2027 60% 69,600", between.dailyBenefit, 69_600);
  check("2027 중간 적용", between.applied, "sixty");
  const exactCap = calc({ separationDate: "2027-01-01", wageTotal3Months: 10_820_488 });
  check("2027 기초일액 상한 정확히 117,614", exactCap.baseDailyWage, 117_614);
  check("2027 상한 경계 60%", exactCap.dailyBenefit, 70_568);
  check("2027 상한 경계 적용", exactCap.applied, "sixty");
  const aboveCap = calc({ separationDate: "2027-01-01", wageTotal3Months: 10_820_535 });
  check("2027 기초일액 117,615", aboveCap.baseDailyWage, 117_615);
  check("2027 상한 초과 컷", aboveCap.cappedBaseDailyWage, 117_614);
  check("2027 상한 초과 적용", aboveCap.applied, "ceiling");
  check("2027 상한 초과 1일", aboveCap.dailyBenefit, 70_568);
}

/* ── 4. 1일 소정근로시간 비례 하한 ───────────────────────────── */
check("2026 4h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2026], 4), 33_024);
check("2026 5h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2026], 5), 41_280);
check("2026 6h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2026], 6), 49_536);
check("2026 7h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2026], 7), 57_792);
check("2027 4h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2027], 4), 34_240);
check("2027 5h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2027], 5), 42_800);
check("2027 6h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2027], 6), 51_360);
check("2027 7h 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2027], 7), 59_920);
{
  const r4 = calc({ dailyHours: 4, wageTotal3Months: 3_000_000 });
  check("2026 4h 저임금 1일", r4.dailyBenefit, 33_024);
  check("2026 4h 저임금 적용", r4.applied, "floor");
  const r4hi = calc({ dailyHours: 4, wageTotal3Months: 12_000_000 });
  check("2026 4h 고임금 1일(상한 68,100)", r4hi.dailyBenefit, 68_100);
  check("2026 4h 고임금 적용", r4hi.applied, "ceiling");
  const r6 = calc({ separationDate: "2027-01-01", dailyHours: 6, wageTotal3Months: 3_000_000 });
  check("2027 6h 저임금 1일", r6.dailyBenefit, 51_360);
  const r4_2027hi = calc({ separationDate: "2027-01-01", dailyHours: 4, wageTotal3Months: 30_000_000 });
  check("2027 4h 고임금 1일(상한 70,568)", r4_2027hi.dailyBenefit, 70_568);
  check("2027 4h 고임금 적용", r4_2027hi.applied, "ceiling");
}

/* ── 5. 통상임금 하회(제45조① 단서) ──────────────────────────── */
{
  const lowAvgHighOrdinary = calc({ wageTotal3Months: 3_000_000, monthlyOrdinaryWage: 4_000_000 });
  check("통상임금 일액(월 400만 × 8 ÷ 209)", lowAvgHighOrdinary.ordinaryDailyWage, 153_110);
  check("통상임금 적용 여부", lowAvgHighOrdinary.ordinaryApplied, true);
  check("통상임금 반영 기초일액", lowAvgHighOrdinary.baseDailyWage, 153_110);
  check("통상임금 반영 1일(상한 컷)", lowAvgHighOrdinary.dailyBenefit, 68_100);

  const ordinaryLower = calc({ wageTotal3Months: 7_500_000, monthlyOrdinaryWage: 2_000_000 });
  check("통상임금이 더 낮으면 미적용", ordinaryLower.ordinaryApplied, false);
  check("통상임금 미적용 기초일액", ordinaryLower.baseDailyWage, 81_522);
  check("통상임금 미적용 1일", ordinaryLower.dailyBenefit, 66_048);

  const noOrdinary = calc({ wageTotal3Months: 7_500_000 });
  check("통상임금 미입력 시 일액", noOrdinary.ordinaryDailyWage, null);
}

/* ── 6. 소정급여일수(별표 1) ─────────────────────────────────── */
check("1년 미만 50세 미만", insuredDaysOf(30, 11, false), 120);
check("1년 미만 50세 이상", insuredDaysOf(55, 11, false), 120);
check("1~3년 50세 미만", insuredDaysOf(49, 12, false), 150);
check("1~3년 50세 정확히", insuredDaysOf(50, 12, false), 180);
check("1~3년 30세 장애인", insuredDaysOf(30, 23, true), 180);
check("3~5년 50세 미만", insuredDaysOf(40, 36, false), 180);
check("3~5년 50세 이상", insuredDaysOf(55, 59, false), 210);
check("5~10년 50세 미만", insuredDaysOf(40, 60, false), 210);
check("5~10년 50세 이상", insuredDaysOf(55, 119, false), 240);
check("10년 이상 50세 미만", insuredDaysOf(49, 120, false), 240);
check("10년 이상 50세 이상", insuredDaysOf(55, 120, false), 270);
check("구간 라벨 2년 11개월", insuredBandOf(35).label, "1년 이상 3년 미만");
check("구간 라벨 10년", insuredBandOf(120).label, "10년 이상");
{
  const r = calc({ age: 52, insuredMonths: 36 });
  check("52세 3년: senior", r.senior, true);
  check("52세 3년: 소정급여일수 210", r.insuredDays, 210);
  check("52세 3년: 1일 66,048 총액", r.totalBenefit, 66_048 * 210);
  const r2 = calc({ age: 35, insuredMonths: 36 });
  check("35세 3년: 소정급여일수 180", r2.insuredDays, 180);
}

/* ── 7. 조기재취업수당 ───────────────────────────────────────── */
{
  const a = calculateEarlyReemployment(66_048, 150, 40);
  check("조기재취업 남은 일수", a.remainingDays, 110);
  check("조기재취업 대상", a.eligible, true);
  check("조기재취업 금액(66,048×110×1/2)", a.amount, 3_632_640);

  const b = calculateEarlyReemployment(66_048, 150, 76);
  check("절반 미만 남으면 대상 아님", b.eligible, false);
  check("절반 미만 금액 0", b.amount, 0);

  const c = calculateEarlyReemployment(66_048, 150, 75);
  check("정확히 절반 남으면 대상", c.eligible, true);
  check("정확히 절반 금액", c.amount, 66_048 * 75 / 2);

  const d = calculateEarlyReemployment(68_480, 270, 0);
  check("2027 270일 전액 남음 금액", d.amount, 9_244_800);

  const e = calculateEarlyReemployment(66_048, 150, 150);
  check("이미 다 받았으면 대상 아님", e.eligible, false);
}

/* ── 8. 경계·보정·직접 입력 ──────────────────────────────────── */
{
  // 이직일 2026-12-31 vs 2027-01-01: 같은 임금·조건에서 하한만 달라진다
  const y2026 = calc({ separationDate: "2026-12-31", wageTotal3Months: 7_500_000 });
  const y2027 = calc({ separationDate: "2027-01-01", wageTotal3Months: 7_500_000 });
  check("연말 이직 1일", y2026.dailyBenefit, 66_048);
  check("연초 이직 1일", y2027.dailyBenefit, 68_480);
  check("연초 이직 하루 차이", y2027.dailyBenefit - y2026.dailyBenefit, 2_432);

  // 2025-12-31 이직: 2025년 기준
  const y2025 = calc({ separationDate: "2025-12-31", wageTotal3Months: 30_000_000 });
  check("2025 이직 상한 66,000", y2025.dailyBenefit, 66_000);
  const y2025low = calc({ separationDate: "2025-12-31", wageTotal3Months: 3_000_000 });
  check("2025 이직 하한 64,192", y2025low.dailyBenefit, 64_192);

  // 지원 범위 밖(2028년 이직)
  const y2028 = calc({ separationDate: "2028-01-01", wageTotal3Months: 7_500_000 });
  check("2028년 이직은 2027 기준+경고", y2028.outOfRange, true);
  check("2028년 이직 기준 연도", y2028.ruleYear, 2027);

  // 3개월 역일수 직접 입력
  const manual = calc({ wageTotal3Months: 9_000_000, days3Months: 90 });
  check("역일수 직접 입력 90일", manual.days3Months, 90);
  check("역일수 직접 입력 기초일액", manual.averageDailyWage, 100_000);
  const auto = calc({ wageTotal3Months: 9_000_000, days3Months: 0 });
  check("역일수 자동(2026-12-31)", auto.days3Months, auto.days3MonthsAuto);
  check("자동 역일수 2026-12-31", auto.days3Months, calcThreeMonthDays("2026-12-31"));

  // 이직일 선택 시 2026·2027 모두 확정된 상한이 결과에 실린다
  check("2026 결과 capStatus 확정", calc({}).capStatus, "확정");
  check("2027 결과 capStatus 확정", y2027.capStatus, "확정");
  check("2027 결과 기초일액 상한", y2027.baseDailyCap, 117_614);
}

/* ── 9. 표·상수 ──────────────────────────────────────────────── */
check("소정근로시간 선택지", DAILY_HOURS_OPTIONS.join(","), "4,5,6,7,8");
check("2026 표 8h 하한", limitTable(2026)[4].floor, 66_048);
check("2026 표 8h 상한", limitTable(2026)[4].ceiling, 68_100);
check("2027 표 4h 하한", limitTable(2027)[0].floor, 34_240);
check("2027 표 8h 하한", limitTable(2027)[4].floor, 68_480);
check("2027 표 8h 상한", limitTable(2027)[4].ceiling, 70_568);
check("2027 표 4h 상한도 같다", limitTable(2027)[0].ceiling, 70_568);

if (failures.length > 0) {
  console.error(`실패 ${failures.length}건 / 통과 ${passed}건`);
  for (const f of failures) console.error(" ✗ " + f);
  process.exit(1);
} else {
  console.log(`실업급여 계산기 검산 ${passed}건 모두 통과`);
}
