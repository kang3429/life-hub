/**
 * 연금저축·IRP 세액공제 계산기 검산 스크립트.
 * 실행:
 *   npx tsc lib/pension-credit.ts scripts/check-pension-credit.ts --outDir /tmp/pc-check \
 *     --module commonjs --target es2022 --moduleResolution node --skipLibCheck --esModuleInterop
 *   node /tmp/pc-check/scripts/check-pension-credit.js
 */
import {
  DEFAULT_PENSION_INPUT,
  calculatePensionCredit,
  creditRate,
  isaAdditionalLimit,
  type PensionCreditInput,
} from "../lib/pension-credit";

let passed = 0;
const failures: string[] = [];

function check(name: string, actual: number | boolean | null, expected: number | boolean | null) {
  const ok = actual === expected;
  if (ok) {
    passed += 1;
  } else {
    failures.push(`${name}: 실제 ${String(actual)} / 기대 ${String(expected)}`);
  }
}

const base: PensionCreditInput = {
  ...DEFAULT_PENSION_INPUT,
  incomeType: "salary",
  income: 45_000_000,
  pensionSavings: 0,
  retirementPension: 0,
  isaTransfer: 0,
  isaDestination: "irp",
  determinedTaxMode: "sufficient",
  determinedTax: 0,
  determinedTaxIncludesLocal: false,
};

const calc = (patch: Partial<PensionCreditInput>) => calculatePensionCredit({ ...base, ...patch });

/* ── 1. 공제율 경계 ───────────────────────────────────────────── */
check("근로 총급여 5,000만 공제율", creditRate({ incomeType: "salary", income: 45_000_000 }).rate, 0.15);
check("근로 총급여 정확히 5,500만 공제율", creditRate({ incomeType: "salary", income: 55_000_000 }).rate, 0.15);
check("근로 총급여 5,500만 1원 공제율", creditRate({ incomeType: "salary", income: 55_000_001 }).rate, 0.12);
check("종합소득금액 정확히 4,500만 공제율", creditRate({ incomeType: "comprehensive", income: 45_000_000 }).rate, 0.15);
check("종합소득금액 4,500만 1원 공제율", creditRate({ incomeType: "comprehensive", income: 45_000_001 }).rate, 0.12);
check("지방세 포함 체감 공제율 15%", creditRate({ incomeType: "salary", income: 45_000_000 }).rateWithLocal, 0.165);
check("지방세 포함 체감 공제율 12%", creditRate({ incomeType: "salary", income: 60_000_000 }).rateWithLocal, 0.132);

/* ── 2. 600만·900만 이중 한도 ─────────────────────────────────── */
{
  const r = calc({ pensionSavings: 9_000_000 });
  check("연금저축 900만 인정액", r.savingsRecognized, 6_000_000);
  check("연금저축 900만 IRP 인정액", r.irpRecognized, 0);
  check("연금저축 900만 공제 대상", r.totalRecognized, 6_000_000);
  check("연금저축 900만 빠진 금액", r.excluded, 3_000_000);
  check("연금저축 900만 소득세 공제", r.incomeTaxCredit, 900_000);
  check("연금저축 900만 환급액(지방 포함)", r.totalCredit, 990_000);
  check("연금저축 900만 IRP 여력", r.irpRoom, 3_000_000);
  check("연금저축 900만 추가 환급", r.extraRefund, 495_000);
}
{
  const r = calc({ pensionSavings: 7_000_000 });
  check("연금저축 700만 인정액", r.savingsRecognized, 6_000_000);
  check("연금저축 700만 빠진 금액", r.excluded, 1_000_000);
  check("연금저축 700만 600초과분", r.savingsExcluded, 1_000_000);
  check("연금저축 700만 합산초과분", r.combinedExcluded, 0);
}
{
  const r = calc({ pensionSavings: 6_000_000, retirementPension: 3_000_000 });
  check("600+300 공제 대상", r.totalRecognized, 9_000_000);
  check("600+300 소득세 공제", r.incomeTaxCredit, 1_350_000);
  check("600+300 지방소득세", r.localTaxCredit, 135_000);
  check("600+300 환급액", r.totalCredit, 1_485_000);
  check("600+300 빠진 금액", r.excluded, 0);
  check("600+300 해지 세금", r.terminationTax, 1_485_000);
  check("600+300 해지 순차액", r.terminationNet, 0);
  check("600+300 남은 IRP 한도", r.irpRoom, 0);
}
{
  const r = calc({ pensionSavings: 6_000_000, retirementPension: 6_000_000 });
  check("600+600 공제 대상", r.totalRecognized, 9_000_000);
  check("600+600 빠진 금액", r.excluded, 3_000_000);
  check("600+600 합산초과분", r.combinedExcluded, 3_000_000);
  check("600+600 IRP 인정액", r.irpRecognized, 3_000_000);
}
{
  const r = calc({ pensionSavings: 4_000_000, retirementPension: 5_000_000 });
  check("400+500 공제 대상", r.totalRecognized, 9_000_000);
  check("400+500 IRP 인정액", r.irpRecognized, 5_000_000);
  check("400+500 빠진 금액", r.excluded, 0);
}
{
  const r = calc({ pensionSavings: 0, retirementPension: 9_000_000 });
  check("IRP 단독 900만 공제 대상", r.totalRecognized, 9_000_000);
  check("IRP 단독 900만 환급액", r.totalCredit, 1_485_000);
}
{
  const r = calc({ pensionSavings: 0, retirementPension: 12_000_000 });
  check("IRP 단독 1,200만 공제 대상", r.totalRecognized, 9_000_000);
  check("IRP 단독 1,200만 빠진 금액", r.excluded, 3_000_000);
}
{
  const r = calc({ pensionSavings: 7_000_000, retirementPension: 3_000_000 });
  check("700+300 공제 대상", r.totalRecognized, 9_000_000);
  check("700+300 빠진 금액", r.excluded, 1_000_000);
  check("700+300 IRP 인정액", r.irpRecognized, 3_000_000);
}
{
  const r = calc({ pensionSavings: 3_000_000, retirementPension: 2_000_000 });
  check("300+200 공제 대상", r.totalRecognized, 5_000_000);
  check("300+200 환급액", r.totalCredit, 825_000);
  check("300+200 연금저축 여력", r.savingsRoom, 3_000_000);
  check("300+200 합산 여력", r.irpRoom, 4_000_000);
}

/* ── 3. 납입액별 환급액(지방 포함) 표 ─────────────────────────── */
const table15: [number, number][] = [
  [1_000_000, 165_000],
  [2_000_000, 330_000],
  [3_000_000, 495_000],
  [4_000_000, 660_000],
  [5_000_000, 825_000],
  [6_000_000, 990_000],
  [7_000_000, 1_155_000],
  [8_000_000, 1_320_000],
  [9_000_000, 1_485_000],
];
for (const [paid, expected] of table15) {
  const savings = Math.min(paid, 6_000_000);
  const irp = Math.max(0, paid - savings);
  check(`16.5% ${paid / 10_000}만원 환급액`, calc({ pensionSavings: savings, retirementPension: irp }).totalCredit, expected);
  check(
    `13.2% ${paid / 10_000}만원 환급액`,
    calc({ income: 60_000_000, pensionSavings: savings, retirementPension: irp }).totalCredit,
    Math.round(paid * 0.132),
  );
}

/* ── 4. 12% 구간과 해지 손실 ──────────────────────────────────── */
{
  const r = calc({ income: 55_000_001, pensionSavings: 6_000_000, retirementPension: 3_000_000 });
  check("12% 900만 소득세 공제", r.incomeTaxCredit, 1_080_000);
  check("12% 900만 환급액", r.totalCredit, 1_188_000);
  check("12% 900만 해지 세금", r.terminationTax, 1_485_000);
  check("12% 900만 해지 순차액", r.terminationNet, -297_000);
  check("12% 연금저축 600만 환급액", calc({ income: 55_000_001, pensionSavings: 6_000_000 }).totalCredit, 792_000);
}

/* ── 5. ISA 만기 전환 추가 한도 ───────────────────────────────── */
check("ISA 3,000만 추가 한도", isaAdditionalLimit(30_000_000), 3_000_000);
check("ISA 500만 추가 한도", isaAdditionalLimit(5_000_000), 500_000);
check("ISA 3,005만 추가 한도(상한)", isaAdditionalLimit(30_050_000), 3_000_000);
check("ISA 100만 추가 한도", isaAdditionalLimit(1_000_000), 100_000);
check("ISA 0 추가 한도", isaAdditionalLimit(0), 0);
{
  const r = calc({ pensionSavings: 6_000_000, retirementPension: 3_000_000, isaTransfer: 30_000_000 });
  check("ISA 3,000만 공제 대상", r.totalRecognized, 12_000_000);
  check("ISA 3,000만 ISA 인정액", r.isaRecognized, 3_000_000);
  check("ISA 3,000만 환급액", r.totalCredit, 1_980_000);
}
{
  const r = calc({ pensionSavings: 6_000_000, retirementPension: 3_000_000, isaTransfer: 5_000_000 });
  check("ISA 500만 공제 대상", r.totalRecognized, 9_500_000);
  check("ISA 500만 환급액", r.totalCredit, 1_567_500);
}
{
  // ISA 전환금만 있고 다른 납입이 없는 경우: IRP로 옮기면 기본 900만원을 전환금으로 채운다.
  const r = calc({ isaTransfer: 30_000_000, isaDestination: "irp" });
  check("ISA 단독·IRP 전환 기본 공제", r.baseRecognized, 9_000_000);
  check("ISA 단독·IRP 전환 공제 대상", r.totalRecognized, 12_000_000);
  check("ISA 단독·IRP 전환 환급액", r.totalCredit, 1_980_000);
  check("ISA 단독·IRP 전환 연금저축 여력", r.savingsRoom, 6_000_000);
}
{
  // 같은 전환금을 연금저축으로 옮기면 600만원 한도가 먼저 적용된다.
  const r = calc({ isaTransfer: 30_000_000, isaDestination: "savings" });
  check("ISA 단독·연금저축 전환 공제 대상", r.totalRecognized, 9_000_000);
  check("ISA 단독·연금저축 전환 연금저축 인정", r.savingsRecognized, 6_000_000);
  check("ISA 단독·연금저축 전환 환급액", r.totalCredit, 1_485_000);
  check("ISA 단독·연금저축 전환 빠진 금액", r.excluded, 21_000_000);
}
{
  const r = calc({ isaTransfer: 5_000_000, isaDestination: "savings" });
  check("ISA 500만·연금저축 전환 공제 대상", r.totalRecognized, 5_500_000);
  check("ISA 500만·연금저축 전환 환급액", r.totalCredit, 907_500);
}
{
  const r = calc({
    income: 60_000_000,
    pensionSavings: 6_000_000,
    retirementPension: 3_000_000,
    isaTransfer: 33_000_000,
  });
  check("ISA 3,300만·12% 공제 대상", r.totalRecognized, 12_000_000);
  check("ISA 3,300만·12% 환급액", r.totalCredit, 1_584_000);
}

/* ── 6. 결정세액이 모자랄 때 ──────────────────────────────────── */
{
  const r = calc({
    pensionSavings: 6_000_000,
    retirementPension: 3_000_000,
    determinedTaxMode: "input",
    determinedTax: 1_000_000,
  });
  check("결정세액 100만 적용 공제", r.appliedIncomeTax, 1_000_000);
  check("결정세액 100만 적용 환급액", r.appliedTotal, 1_100_000);
  check("결정세액 100만 잘린 공제", r.lostIncomeTax, 350_000);
  check("결정세액 100만 잘린 납입액", r.lostBase, 2_333_333);
  check("결정세액 100만 캡 여부", r.capped, true);
  check("결정세액 100만 유효 납입 상한", r.effectiveLimit, 6_666_666);
  check("결정세액 100만 추가 여력", r.usableRoom, 0);
  check("결정세액 100만 추가 환급", r.extraRefund, 0);
  check("결정세액 100만 해지 세금", r.terminationTax, 1_100_000);
}
{
  const r = calc({
    pensionSavings: 6_000_000,
    retirementPension: 3_000_000,
    determinedTaxMode: "input",
    determinedTax: 1_100_000,
    determinedTaxIncludesLocal: true,
  });
  check("지방 포함 결정세액 환산", r.determinedIncomeTax, 1_000_000);
  check("지방 포함 결정세액 적용 환급", r.appliedTotal, 1_100_000);
}
{
  const r = calc({ pensionSavings: 6_000_000, determinedTaxMode: "input", determinedTax: 0 });
  check("결정세액 0 적용 공제", r.appliedIncomeTax, 0);
  check("결정세액 0 환급액", r.appliedTotal, 0);
  check("결정세액 0 잘린 납입액", r.lostBase, 6_000_000);
  check("결정세액 0 해지 세금", r.terminationTax, 0);
}
{
  const r = calc({
    pensionSavings: 6_000_000,
    retirementPension: 3_000_000,
    determinedTaxMode: "input",
    determinedTax: 2_000_000,
  });
  check("결정세액 충분 캡 여부", r.capped, false);
  check("결정세액 충분 환급액", r.appliedTotal, 1_485_000);
  check("결정세액 충분 유효 납입 상한", r.effectiveLimit, 13_333_333);
  check("결정세액 충분 추가 여력", r.usableRoom, 0);
}
{
  const r = calc({
    pensionSavings: 2_000_000,
    determinedTaxMode: "input",
    determinedTax: 1_000_000,
  });
  check("유효 여력 계산", r.usableRoom, 4_666_666);
  check("유효 여력 추가 환급", r.extraRefund, 770_000);
}
{
  const r = calc({
    income: 60_000_000,
    pensionSavings: 2_000_000,
    determinedTaxMode: "input",
    determinedTax: 100_000,
  });
  check("12% 결정세액 캡 유효 상한", r.effectiveLimit, 833_333);
  check("12% 결정세액 캡 잘린 공제", r.lostIncomeTax, 140_000);
  check("12% 결정세액 캡 적용 환급", r.appliedTotal, 110_000);
}

/* ── 7. 입력 방어·기본값 ──────────────────────────────────────── */
{
  const r = calc({ pensionSavings: -5_000_000, retirementPension: Number.NaN, isaTransfer: -1, income: -100 });
  check("음수·NaN 납입액", r.totalRecognized, 0);
  check("음수·NaN 환급액", r.totalCredit, 0);
  check("음수 소득 공제율", r.rate, 0.15);
}
{
  const r = calculatePensionCredit(DEFAULT_PENSION_INPUT);
  check("기본값 공제 대상", r.totalRecognized, 4_000_000);
  check("기본값 환급액", r.totalCredit, 660_000);
  check("기본값 공제율", r.rate, 0.15);
}

/* ── 결과 ────────────────────────────────────────────────────── */
console.log(`통과 ${passed}항목, 실패 ${failures.length}항목`);
if (failures.length > 0) {
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}
console.log("연금저축·IRP 세액공제 계산 검산 전부 통과");
