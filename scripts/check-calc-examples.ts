/**
 * 계산기 3종 페이지(K-패스·연금저축·실업급여)에 적은 "계산 예시" 수치 검산 스크립트.
 * 화면에 적힌 숫자를 실제 lib 함수 출력과 1원까지 대조한다.
 * 실행:
 *   npx tsc --ignoreConfig lib/kpass.ts lib/pension-credit.ts lib/unemployment.ts scripts/check-calc-examples.ts \
 *     --outDir /tmp/calc-examples --module commonjs --target es2022 --skipLibCheck --esModuleInterop --types node
 *   node /tmp/calc-examples/scripts/check-calc-examples.js
 */
import { BASE_AMOUNTS, USER_TYPES, calculateKPass, type KPassInput } from "../lib/kpass";
import { calculatePensionCredit, type PensionCreditInput } from "../lib/pension-credit";
import {
  EARLY_REEMPLOYMENT_WAGE_LIMIT,
  calculateEarlyReemployment,
  calculateUnemployment,
  floorDailyBenefit,
  insuredDaysOf,
  UNEMPLOYMENT_RULES,
  type UnemploymentInput,
} from "../lib/unemployment";

let passed = 0;
const failures: string[] = [];

function check(
  name: string,
  actual: number | string | boolean | null | undefined,
  expected: number | string | boolean | null | undefined,
) {
  if (actual === expected) {
    passed += 1;
  } else {
    failures.push(`${name}: 실제 ${String(actual)} / 기대 ${String(expected)}`);
  }
}

/* ── 1. K-패스 계산 예시 ──────────────────────────────────────── */
const kbase: KPassInput = {
  userType: "general",
  region: "metro",
  totalFare: 70_000,
  rides: 40,
  fareOver3000: 0,
  offPeakFare: 0,
  firstMonth: false,
};
const kpass = (patch: Partial<KPassInput>) => calculateKPass({ ...kbase, ...patch });

check("K-패스 청소년 유형 존재", USER_TYPES.some((t) => t.id === "teen"), true);
check("수도권 일반 기준금액", `${BASE_AMOUNTS.metro.A.regular}/${BASE_AMOUNTS.metro.A.plus}`, "62000/100000");
check("수도권 청년·2자녀 기준금액", `${BASE_AMOUNTS.metro.B.regular}/${BASE_AMOUNTS.metro.B.plus}`, "55000/90000");
check("수도권 3자녀 기준금액", `${BASE_AMOUNTS.metro.C.regular}/${BASE_AMOUNTS.metro.C.plus}`, "45000/80000");

{
  // ① 일반 · 월 7만원
  const r = kpass({});
  check("K① 기본형", r.basic, 14_000);
  check("K① 일반형", r.regular, 8_000);
  check("K① 플러스형", r.plus, 0);
  check("K① 최종 환급액", r.amount, 14_000);
  check("K① 적용 방식", r.applied, "basic");
}
{
  // ② 청년·2자녀 · 월 10만원 / 12만원
  for (const userType of ["youth", "twoChild"] as const) {
    const r10 = kpass({ userType, totalFare: 100_000 });
    check(`K② ${userType} 10만 기본형`, r10.basic, 30_000);
    check(`K② ${userType} 10만 일반형`, r10.regular, 45_000);
    check(`K② ${userType} 10만 플러스형`, r10.plus, 10_000);
    check(`K② ${userType} 10만 최종`, r10.amount, 45_000);
    check(`K② ${userType} 10만 적용`, r10.applied, "regular");

    const r12 = kpass({ userType, totalFare: 120_000 });
    check(`K② ${userType} 12만 기본형`, r12.basic, 36_000);
    check(`K② ${userType} 12만 일반형`, r12.regular, 65_000);
    check(`K② ${userType} 12만 플러스형`, r12.plus, 30_000);
    check(`K② ${userType} 12만 최종`, r12.amount, 65_000);
    check(`K② ${userType} 12만 적용`, r12.applied, "regular");

    const r7 = kpass({ userType, totalFare: 70_000 });
    check(`K② ${userType} 7만 기본형`, r7.basic, 21_000);
    check(`K② ${userType} 7만 일반형`, r7.regular, 15_000);
    check(`K② ${userType} 7만 최종`, r7.amount, 21_000);
    check(`K② ${userType} 7만 적용`, r7.applied, "basic");
  }
}
{
  // ③ 3자녀 이상 · 청소년 · 월 7만원(시차 2만원 포함)
  const three = kpass({ userType: "threeChild", totalFare: 70_000, offPeakFare: 20_000 });
  check("K③ 3자녀 기본형(시차 2만)", three.basic, 41_000);
  check("K③ 3자녀 일반형", three.regular, 25_000);
  check("K③ 3자녀 최종", three.amount, 41_000);
  check("K③ 3자녀 시차 미적용", kpass({ userType: "threeChild" }).amount, 35_000);

  const teen = kpass({ userType: "teen", totalFare: 70_000, offPeakFare: 20_000 });
  check("K③ 청소년 기본형(시차 2만)", teen.basic, 20_000);
  check("K③ 청소년 일반형", teen.regular, 8_000);
  check("K③ 청소년 최종", teen.amount, 20_000);
  check("K③ 청소년 시차 미적용", kpass({ userType: "teen" }).amount, 14_000);
}
{
  // 헷갈리기 쉬운 포인트
  const blocked = kpass({ rides: 14 });
  check("K포인트 14회 지급 차단", blocked.amount, 0);
  check("K포인트 14회 차단 여부", blocked.blockedByRides, true);
  check("K포인트 14회 계산상 기본형", blocked.basic, 14_000);
  check("K포인트 첫 달 14회 예외", kpass({ rides: 14, firstMonth: true }).amount, 14_000);

  const wide = kpass({ totalFare: 140_000, fareOver3000: 80_000 });
  check("K포인트 광역 기본형", wide.basic, 28_000);
  check("K포인트 광역 일반형", wide.regular, 0);
  check("K포인트 광역 플러스형", wide.plus, 40_000);
  check("K포인트 광역 최종", wide.amount, 40_000);
  check("K포인트 광역 적용", wide.applied, "plus");
}

/* ── 2. 연금저축·IRP 계산 예시 ────────────────────────────────── */
const pbase: PensionCreditInput = {
  incomeType: "salary",
  income: 55_000_000,
  pensionSavings: 0,
  retirementPension: 0,
  isaTransfer: 0,
  isaDestination: "irp",
  determinedTaxMode: "sufficient",
  determinedTax: 0,
  determinedTaxIncludesLocal: false,
};
const pension = (patch: Partial<PensionCreditInput>) => calculatePensionCredit({ ...pbase, ...patch });

{
  // ① 총급여 5,500만원 이하 · 연금저축 600만 + IRP 300만
  const r = pension({ pensionSavings: 6_000_000, retirementPension: 3_000_000 });
  check("P① 공제율", r.rate, 0.15);
  check("P① 지방세 포함 공제율", r.rateWithLocal, 0.165);
  check("P① 연금저축 인정", r.savingsRecognized, 6_000_000);
  check("P① IRP 인정", r.irpRecognized, 3_000_000);
  check("P① 공제 대상", r.totalRecognized, 9_000_000);
  check("P① 소득세 공제", r.incomeTaxCredit, 1_350_000);
  check("P① 지방소득세", r.localTaxCredit, 135_000);
  check("P① 최종 환급액", r.totalCredit, 1_485_000);
}
{
  // ② 총급여 6,000만원 · 연금저축 700만 + IRP 200만(실수 시나리오)
  const r = pension({ income: 60_000_000, pensionSavings: 7_000_000, retirementPension: 2_000_000 });
  check("P② 공제율", r.rate, 0.12);
  check("P② 지방세 포함 공제율", r.rateWithLocal, 0.132);
  check("P② 연금저축 인정", r.savingsRecognized, 6_000_000);
  check("P② 연금저축 초과", r.savingsExcluded, 1_000_000);
  check("P② IRP 인정", r.irpRecognized, 2_000_000);
  check("P② 공제 대상", r.totalRecognized, 8_000_000);
  check("P② 빠진 금액", r.excluded, 1_000_000);
  check("P② 소득세 공제", r.incomeTaxCredit, 960_000);
  check("P② 지방소득세", r.localTaxCredit, 96_000);
  check("P② 최종 환급액", r.totalCredit, 1_056_000);

  const fixed = pension({ income: 60_000_000, pensionSavings: 6_000_000, retirementPension: 3_000_000 });
  check("P② 올바른 600+300 소득세", fixed.incomeTaxCredit, 1_080_000);
  check("P② 올바른 600+300 지방세", fixed.localTaxCredit, 108_000);
  check("P② 올바른 600+300 최종", fixed.totalCredit, 1_188_000);
  check("P② 놓친 차액", fixed.totalCredit - r.totalCredit, 132_000);
}
{
  // ③ 결정세액 100만원
  const r = pension({
    pensionSavings: 6_000_000,
    retirementPension: 3_000_000,
    determinedTaxMode: "input",
    determinedTax: 1_000_000,
  });
  check("P③ 이론 환급액", r.totalCredit, 1_485_000);
  check("P③ 실제 소득세 공제", r.appliedIncomeTax, 1_000_000);
  check("P③ 실제 지방소득세", r.appliedLocalTax, 100_000);
  check("P③ 실제 환급액", r.appliedTotal, 1_100_000);
  check("P③ 쓰지 못한 공제", r.lostIncomeTax, 350_000);
  check("P③ 공제 못 받는 납입액", r.lostBase, 2_333_333);
  check("P③ 효과가 남는 납입액", r.effectiveLimit, 6_666_666);

  const zero = pension({
    pensionSavings: 6_000_000,
    retirementPension: 3_000_000,
    determinedTaxMode: "input",
    determinedTax: 0,
  });
  check("P③ 결정세액 0 환급액", zero.appliedTotal, 0);
  check("P③ 결정세액 0 과세제외금액", zero.lostBase, 9_000_000);
}
{
  // 헷갈리기 쉬운 포인트
  const savingsOnly = pension({ pensionSavings: 9_000_000 });
  check("P포인트 연금저축 900만 환급액", savingsOnly.totalCredit, 990_000);
  check("P포인트 연금저축 900만 빠진 금액", savingsOnly.excluded, 3_000_000);
  check("P포인트 600+300과 차이", 1_485_000 - savingsOnly.totalCredit, 495_000);

  const loss12 = pension({ income: 60_000_000, pensionSavings: 6_000_000, retirementPension: 3_000_000 });
  check("P포인트 12% 해지 세금", loss12.terminationTax, 1_485_000);
  check("P포인트 12% 해지 순차액", loss12.terminationNet, -297_000);

  const loss15 = pension({ pensionSavings: 6_000_000, retirementPension: 3_000_000 });
  check("P포인트 15% 해지 세금", loss15.terminationTax, 1_485_000);
  check("P포인트 15% 해지 순차액", loss15.terminationNet, 0);
}

/* ── 3. 실업급여 계산 예시 ────────────────────────────────────── */
const ubase: UnemploymentInput = {
  separationDate: "2026-12-31",
  age: 35,
  disabled: false,
  dailyHours: 8,
  insuredMonths: 48,
  wageTotal3Months: 9_000_000,
};
const unemp = (patch: Partial<UnemploymentInput>) => calculateUnemployment({ ...ubase, ...patch });

check("U 소정급여일수 35세·4년", insuredDaysOf(35, 48, false), 180);
{
  // ① 2026-12-31 이직 · 월 300만원
  const r = unemp({});
  check("U① 2026 역일수", r.days3Months, 92);
  check("U① 2026 기초일액", r.averageDailyWage, 97_826);
  check("U① 2026 60%", r.sixtyPercent, 58_696);
  check("U① 2026 1일", r.dailyBenefit, 66_048);
  check("U① 2026 적용", r.applied, "floor");
  check("U① 2026 180일 총액", r.totalBenefit, 11_888_640);
}
{
  // ① 2027-01-01 이직 · 월 300만원 (현행·개정안 모두 하한)
  const r = unemp({ separationDate: "2027-01-01" });
  check("U① 2027 역일수", r.days3Months, 92);
  check("U① 2027 1일(현행)", r.dailyBenefit, 68_480);
  check("U① 2027 180일 총액", r.totalBenefit, 12_326_400);
  check("U① 2027 개정안 가정 1일", r.proposedDailyBenefit, 68_480);
  check("U① 2027 하루 차이", r.dailyBenefit - 66_048, 2_432);
  check("U① 2027 180일 차이", r.totalBenefit - 11_888_640, 437_760);

  const proposed = unemp({ separationDate: "2027-01-01", scenario: "proposed" });
  check("U① 2027 개정안 시나리오 1일", proposed.dailyBenefit, 68_480);
  check("U① 2027 개정안 시나리오 총액", proposed.totalBenefit, 12_326_400);
}
{
  // ① 2026-12-31 이직 · 월 400만원
  const r = unemp({ wageTotal3Months: 12_000_000 });
  check("U① 2026 400만 기초일액", r.averageDailyWage, 130_435);
  check("U① 2026 400만 60%", r.sixtyPercent, 68_100);
  check("U① 2026 400만 1일", r.dailyBenefit, 68_100);
  check("U① 2026 400만 적용", r.applied, "ceiling");
  check("U① 2026 400만 총액", r.totalBenefit, 12_258_000);
}
{
  // ① 2027-01-01 이직 · 월 400만원 (현행: 하한 역전 / 개정안 가정: 70,568)
  const r = unemp({ separationDate: "2027-01-01", wageTotal3Months: 12_000_000 });
  check("U① 2027 400만 1일(현행)", r.dailyBenefit, 68_480);
  check("U① 2027 400만 적용(현행)", r.applied, "floor");
  check("U① 2027 400만 총액(현행)", r.totalBenefit, 12_326_400);
  check("U① 2027 400만 개정안 참고", r.proposedDailyBenefit, 70_568);

  const proposed = unemp({ separationDate: "2027-01-01", wageTotal3Months: 12_000_000, scenario: "proposed" });
  check("U① 2027 400만 1일(개정안)", proposed.dailyBenefit, 70_568);
  check("U① 2027 400만 적용(개정안)", proposed.applied, "ceiling");
  check("U① 2027 400만 총액(개정안)", proposed.totalBenefit, 12_702_240);
  check("U① 개정안 상한 기초일액", UNEMPLOYMENT_RULES[2027].proposedBaseDailyCap, 117_614);
}
{
  // ② 단시간(6시간) · 2027-01-01
  const low = unemp({ separationDate: "2027-01-01", dailyHours: 6, wageTotal3Months: 4_500_000 });
  check("U② 6시간 450만 기초일액", low.averageDailyWage, 48_913);
  check("U② 6시간 450만 60%", low.sixtyPercent, 29_348);
  check("U② 6시간 450만 1일", low.dailyBenefit, 51_360);
  check("U② 6시간 450만 적용", low.applied, "floor");
  check("U② 6시간 450만 총액", low.totalBenefit, 9_244_800);

  const mid = unemp({ separationDate: "2027-01-01", dailyHours: 6, wageTotal3Months: 9_000_000 });
  check("U② 6시간 900만 기초일액", mid.averageDailyWage, 97_826);
  check("U② 6시간 900만 60%", mid.sixtyPercent, 58_696);
  check("U② 6시간 900만 1일", mid.dailyBenefit, 58_696);
  check("U② 6시간 900만 적용", mid.applied, "sixty");
  check("U② 6시간 900만 총액", mid.totalBenefit, 10_565_280);

  check("U② 2026 6시간 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2026], 6), 49_536);
  check("U② 2027 6시간 하한", floorDailyBenefit(UNEMPLOYMENT_RULES[2027], 6), 51_360);
}
{
  // ③ 조기재취업수당
  check("U③ 월 300만원 제외 기준", EARLY_REEMPLOYMENT_WAGE_LIMIT, 3_000_000);
  const a = calculateEarlyReemployment(68_480, 180, 80);
  check("U③ 100일 남음 대상", a.eligible, true);
  check("U③ 100일 남음 지급액", a.amount, 3_424_000);
  const b = calculateEarlyReemployment(68_480, 180, 91);
  check("U③ 89일 남음 대상 아님", b.eligible, false);
  check("U③ 89일 남음 지급액", b.amount, 0);
  const c = calculateEarlyReemployment(68_480, 180, 90);
  check("U③ 90일 남음 경계 대상", c.eligible, true);
  check("U③ 90일 남음 경계 금액", c.amount, 3_081_600);
}

/* ── 결과 ────────────────────────────────────────────────────── */
console.log(`계산 예시 검산 통과 ${passed}항목, 실패 ${failures.length}항목`);
if (failures.length > 0) {
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}
console.log("K-패스·연금저축·실업급여 계산 예시 수치 전부 일치");
