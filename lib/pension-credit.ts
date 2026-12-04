/**
 * 연금저축·IRP(퇴직연금) 세액공제 계산 로직 — 2026년 귀속 현행 기준.
 *
 * 근거(2026-12-04 확인)
 * - 소득세법(법률 제21221호) 제59조의3 제1항: 연금저축계좌 납입액 중 연 600만원 이내의 금액과
 *   퇴직연금계좌 납입액을 합한 금액 중 연 900만원을 초과하는 금액은 없는 것으로 본다.
 *   같은 항 본문: 종합소득금액 4,500만원(근로소득만 있으면 총급여 5,500만원) 이하 15%, 초과 12%.
 * - 같은 조 제4항(ISA 만기 전환): 전환금액의 10%와 300만원 중 적은 금액만큼 공제 한도 추가.
 * - 같은 법 제61조 제2항·제3항: 세액공제 합계가 산출세액을 넘으면 넘는 금액은 없는 것으로 보고,
 *   초과분은 연금계좌세액공제를 받지 아니한 것으로 본다.
 * - 같은 법 제21조 제1항 제21호, 제129조: 연금 외 수령 시 기타소득세 15%(지방소득세 포함 16.5%).
 * - 지방소득세: 소득세액의 10%(지방세법 제103조의13).
 *
 * 2026년 12월 2일 국회 본회의를 통과한 2026년 세제개편안(청년 퇴직연금 공제율 15%,
 * 생산적금융 ISA 전환 추가한도)은 2027년 1월 1일 이후 납입분부터 적용되는 개정 사항이라
 * 이 계산(2026년 귀속)에는 반영하지 않는다. 화면에는 안내 문구로만 구분한다.
 */

export type IncomeType = "salary" | "comprehensive";
export type IsaDestination = "savings" | "irp";

/** 기준선: 근로소득만 있으면 총급여 5,500만원, 그 밖의 소득이 있으면 종합소득금액 4,500만원 */
export const INCOME_THRESHOLD: Record<IncomeType, number> = {
  salary: 55_000_000,
  comprehensive: 45_000_000,
};

export const SAVINGS_CAP = 6_000_000;
export const TOTAL_CAP = 9_000_000;
export const ISA_RATE = 0.1;
export const ISA_CAP = 3_000_000;
export const LOCAL_INCOME_TAX_RATE = 0.1;
/** 연금 외 수령(해지) 시 기타소득세 — 지방소득세 포함 */
export const TERMINATION_RATE = 0.165;

export type PensionCreditInput = {
  incomeType: IncomeType;
  /** 총급여액(근로소득만) 또는 종합소득금액(그 밖의 소득이 있는 경우) */
  income: number;
  /** 연금저축계좌 납입액(연) */
  pensionSavings: number;
  /** IRP·DC 추가납입액(연) */
  retirementPension: number;
  /** ISA 만기 후 연금계좌로 전환한 금액(옮긴 해에만 추가 한도) */
  isaTransfer: number;
  /** ISA 전환금을 넣은 계좌 — 연금저축이면 600만원 한도부터 적용된다 */
  isaDestination: IsaDestination;
  /**
   * 결정세액 입력 방식.
   * sufficient: 입력하지 않고 "낼 세금이 충분하다"고 보고 계산
   * input: 원천징수영수증의 결정세액을 넣어 실제 적용 한도를 반영
   */
  determinedTaxMode: "sufficient" | "input";
  /** 결정세액(소득세). determinedTaxIncludesLocal이면 지방소득세 포함 금액 */
  determinedTax: number;
  /** 입력한 결정세액에 지방소득세가 포함되어 있는지 */
  determinedTaxIncludesLocal: boolean;
};

export type PensionCreditResult = {
  incomeType: IncomeType;
  income: number;
  threshold: number;
  /** 소득세 공제율 0.15 | 0.12 */
  rate: number;
  /** 지방소득세 포함 체감 공제율 0.165 | 0.132 */
  rateWithLocal: number;

  savingsPaid: number;
  irpPaid: number;
  isaTransfer: number;
  isaDestination: IsaDestination;
  /** ISA 전환금을 포함한 연금저축 납입액 */
  savingsContribution: number;
  /** ISA 전환금을 포함한 IRP 납입액 */
  irpContribution: number;
  /** 연금저축 600만원 한도 안에서 인정된 금액 */
  savingsRecognized: number;
  /** 연금저축 인정액과 합쳐 900만원 한도 안에서 인정된 IRP 금액 */
  irpRecognized: number;
  /** 기본 한도(900만원) 안의 공제 대상 */
  baseRecognized: number;
  /** ISA 전환 추가 한도로 인정된 금액 */
  isaRecognized: number;
  /** 최종 공제 대상 인정 금액 */
  totalRecognized: number;
  /** 입력한 납입액 합계(ISA 전환금 포함) */
  totalPaid: number;
  /** 공제 대상에서 빠진 납입액 */
  excluded: number;
  /** 연금저축 600만원 초과분 */
  savingsExcluded: number;
  /** 합산 900만원 초과분 */
  combinedExcluded: number;

  /** 이론상 소득세 세액공제 */
  incomeTaxCredit: number;
  localTaxCredit: number;
  /** 이론상 환급액(지방소득세 포함) */
  totalCredit: number;

  /** 결정세액을 입력했는지 */
  determinedEntered: boolean;
  /** 입력한 결정세액을 소득세 기준으로 환산한 값(없으면 null) */
  determinedIncomeTax: number | null;
  /** 결정세액 한도 안에서 실제 적용된 세액공제(소득세) */
  appliedIncomeTax: number;
  appliedLocalTax: number;
  /** 실제 적용된 환급액(지방소득세 포함) */
  appliedTotal: number;
  /** 결정세액이 모자라 쓰지 못한 세액공제(소득세) */
  lostIncomeTax: number;
  /** 결정세액이 모자라 공제받지 못한 것으로 보는 납입액(제61조 제3항) */
  lostBase: number;
  /** 실제로 세액공제를 받은 납입액 */
  appliedBase: number;
  capped: boolean;

  /** 최대 효과가 나는 공제 대상 금액(결정세액 ÷ 공제율). 입력하지 않으면 null */
  effectiveLimit: number | null;
  /** 연금저축에 더 넣을 수 있는 금액(600만원 한도) */
  savingsRoom: number;
  /** IRP에 더 넣을 수 있는 금액(합산 900만원 한도) */
  irpRoom: number;
  /** 결정세액까지 감안해 실제로 효과가 남아 있는 여력(공제 대상 기준) */
  usableRoom: number;
  /** 그 여력을 채우면 늘어나는 환급액(지방소득세 포함) */
  extraRefund: number;

  /** 55세 전 해지 시 원천징수되는 기타소득세(세액공제 받은 납입액 기준) */
  terminationTax: number;
  /** 해지 후 남는 차액(환급액 − 해지 세금) */
  terminationNet: number;

  tips: string[];
};

const clampPositive = (value: number) => (Number.isFinite(value) && value > 0 ? Math.round(value) : 0);
const won = (value: number) => `${new Intl.NumberFormat("ko-KR").format(Math.round(value))}원`;
const pct = (value: number) => `${Number((value * 100).toFixed(1))}%`;

export function creditRate(input: Pick<PensionCreditInput, "incomeType" | "income">): {
  rate: number;
  rateWithLocal: number;
  threshold: number;
} {
  const threshold = INCOME_THRESHOLD[input.incomeType];
  const rate = clampPositive(input.income) <= threshold ? 0.15 : 0.12;
  return { rate, rateWithLocal: Number((rate * (1 + LOCAL_INCOME_TAX_RATE)).toFixed(4)), threshold };
}

/** ISA 전환 추가 한도: 전환금액의 10%와 300만원 중 적은 금액 */
export function isaAdditionalLimit(transfer: number): number {
  const amount = clampPositive(transfer);
  if (amount === 0) return 0;
  return Math.min(Math.floor(amount * ISA_RATE), ISA_CAP);
}

export function calculatePensionCredit(input: PensionCreditInput): PensionCreditResult {
  const { rate, rateWithLocal, threshold } = creditRate(input);
  const income = clampPositive(input.income);

  const savingsPaid = clampPositive(input.pensionSavings);
  const irpPaid = clampPositive(input.retirementPension);
  const isaTransfer = clampPositive(input.isaTransfer);
  const isaDestination = input.isaDestination;
  const savingsContribution = savingsPaid + (isaDestination === "savings" ? isaTransfer : 0);
  const irpContribution = irpPaid + (isaDestination === "irp" ? isaTransfer : 0);

  // 1단계: 연금저축을 600만원에서 자른다. ISA 전환금을 연금저축에 넣었다면 여기에 포함된다.
  const savingsRecognized = Math.min(savingsContribution, SAVINGS_CAP);
  const savingsExcluded = savingsContribution - savingsRecognized;

  // 2단계: 자른 금액에 퇴직연금 납입액을 더해 900만원에서 다시 자른다.
  const combinedRaw = savingsRecognized + irpContribution;
  const baseRecognized = Math.min(combinedRaw, TOTAL_CAP);
  const irpRecognized = Math.max(0, baseRecognized - savingsRecognized);
  const combinedExcluded = Math.max(0, combinedRaw - TOTAL_CAP);

  // ISA 만기 전환분은 기본 한도와 별도로 추가 한도까지만 인정된다.
  const isaRecognized = isaAdditionalLimit(isaTransfer);
  const totalRecognized = baseRecognized + isaRecognized;

  const totalPaid = savingsPaid + irpPaid + isaTransfer;
  const excluded = Math.max(0, totalPaid - totalRecognized);

  const incomeTaxCredit = Math.round(totalRecognized * rate);
  const localTaxCredit = Math.round(incomeTaxCredit * LOCAL_INCOME_TAX_RATE);
  const totalCredit = incomeTaxCredit + localTaxCredit;

  const determinedEntered = input.determinedTaxMode === "input";
  const determinedIncomeTax = determinedEntered
    ? input.determinedTaxIncludesLocal
      ? Math.round(clampPositive(input.determinedTax) / (1 + LOCAL_INCOME_TAX_RATE))
      : clampPositive(input.determinedTax)
    : null;

  const appliedIncomeTax =
    determinedIncomeTax === null ? incomeTaxCredit : Math.min(incomeTaxCredit, determinedIncomeTax);
  const appliedLocalTax = Math.round(appliedIncomeTax * LOCAL_INCOME_TAX_RATE);
  const appliedTotal = appliedIncomeTax + appliedLocalTax;
  const lostIncomeTax = incomeTaxCredit - appliedIncomeTax;
  const lostBase = rate > 0 ? Math.min(totalRecognized, Math.round(lostIncomeTax / rate)) : 0;
  const appliedBase = Math.max(0, totalRecognized - lostBase);
  const capped = lostIncomeTax > 0;

  const effectiveLimit =
    determinedIncomeTax === null || rate === 0 ? null : Math.floor(determinedIncomeTax / rate);

  const savingsRoom = Math.max(0, SAVINGS_CAP - savingsContribution);
  const irpRoom = Math.max(0, TOTAL_CAP - baseRecognized);
  const usableRoom =
    effectiveLimit === null ? irpRoom : Math.max(0, Math.min(irpRoom, effectiveLimit - totalRecognized));
  const extraRefund = Math.round(usableRoom * rate * (1 + LOCAL_INCOME_TAX_RATE));

  const terminationTax = Math.round(appliedBase * TERMINATION_RATE);
  const terminationNet = appliedTotal - terminationTax;

  const tips = buildTips({
    input,
    income,
    threshold,
    rate,
    rateWithLocal,
    savingsPaid,
    irpPaid,
    isaTransfer,
    isaDestination,
    savingsContribution,
    irpContribution,
    savingsRecognized,
    irpRecognized,
    baseRecognized,
    isaRecognized,
    totalRecognized,
    totalPaid,
    excluded,
    savingsExcluded,
    combinedExcluded,
    totalCredit,
    appliedTotal,
    appliedBase,
    lostIncomeTax,
    lostBase,
    capped,
    determinedIncomeTax,
    effectiveLimit,
    savingsRoom,
    irpRoom,
    usableRoom,
    extraRefund,
    terminationTax,
  });

  return {
    incomeType: input.incomeType,
    income,
    threshold,
    rate,
    rateWithLocal,
    savingsPaid,
    irpPaid,
    isaTransfer,
    isaDestination,
    savingsContribution,
    irpContribution,
    savingsRecognized,
    irpRecognized,
    baseRecognized,
    isaRecognized,
    totalRecognized,
    totalPaid,
    excluded,
    savingsExcluded,
    combinedExcluded,
    incomeTaxCredit,
    localTaxCredit,
    totalCredit,
    determinedEntered,
    determinedIncomeTax,
    appliedIncomeTax,
    appliedLocalTax,
    appliedTotal,
    lostIncomeTax,
    lostBase,
    appliedBase,
    capped,
    effectiveLimit,
    savingsRoom,
    irpRoom,
    usableRoom,
    extraRefund,
    terminationTax,
    terminationNet,
    tips,
  };
}

type TipContext = {
  input: PensionCreditInput;
  income: number;
  threshold: number;
  rate: number;
  rateWithLocal: number;
  savingsPaid: number;
  irpPaid: number;
  isaTransfer: number;
  isaDestination: IsaDestination;
  /** ISA 전환금을 포함한 연금저축 납입액 */
  savingsContribution: number;
  /** ISA 전환금을 포함한 IRP 납입액 */
  irpContribution: number;
  savingsRecognized: number;
  irpRecognized: number;
  baseRecognized: number;
  isaRecognized: number;
  totalRecognized: number;
  totalPaid: number;
  excluded: number;
  savingsExcluded: number;
  combinedExcluded: number;
  totalCredit: number;
  appliedTotal: number;
  appliedBase: number;
  lostIncomeTax: number;
  lostBase: number;
  capped: boolean;
  determinedIncomeTax: number | null;
  effectiveLimit: number | null;
  savingsRoom: number;
  irpRoom: number;
  usableRoom: number;
  extraRefund: number;
  terminationTax: number;
};

function buildTips(ctx: TipContext): string[] {
  const tips: string[] = [];
  const { input, rate, rateWithLocal, savingsPaid, irpPaid } = ctx;

  if (ctx.savingsExcluded > 0 && ctx.isaTransfer === 0) {
    tips.push(
      `연금저축(ISA 전환 포함)에 넣은 ${won(ctx.savingsExcluded)}이 600만원 한도를 넘어 공제 대상에서 빠졌습니다. 같은 금액을 IRP·DC 추가납입으로 넣었다면 900만원 한도 안에서 공제받을 수 있었습니다.`,
    );
  }
  if (ctx.combinedExcluded > 0 && ctx.isaTransfer === 0) {
    tips.push(
      `연금저축 600만원 이내 금액과 IRP를 합친 ${won(ctx.combinedExcluded)}이 900만원 한도를 넘어 공제되지 않았습니다. 빠진 금액은 나중에 인출할 때 세금이 붙지 않는 과세제외금액으로 남습니다.`,
    );
  }
  if (ctx.isaRecognized > 0) {
    tips.push(
      `ISA 만기 전환금액 ${won(ctx.isaTransfer)}은 ${
        ctx.isaDestination === "savings" ? "연금저축" : "IRP"
      } 납입액으로 보아 900만원 한도에 반영하고, 추가 한도 ${won(
        ctx.isaRecognized,
      )}을 적용했습니다. 추가 한도는 전환금액의 10%와 300만원 중 적은 금액이고, 옮긴 해에만 쓸 수 있습니다.`,
    );
  }
  if (ctx.savingsContribution > 0 && ctx.irpContribution === 0 && ctx.savingsRoom === 0 && ctx.irpRoom > 0) {
    tips.push(
      `연금저축 한도(600만원)를 다 채웠습니다. 900만원까지 공제받으려면 남은 ${won(ctx.irpRoom)}을 IRP·DC 추가납입으로 넣어야 합니다.`,
    );
  }
  if (ctx.savingsRoom > 0 && ctx.irpRoom > 0) {
    tips.push(
      `아직 연금저축 ${won(ctx.savingsRoom)}, 합산 한도 ${won(ctx.irpRoom)}이 남아 있습니다. 연금저축을 먼저 채우면 남은 한도는 IRP로 넣어야 인정됩니다.`,
    );
  }
  if (ctx.totalRecognized === 0) {
    tips.push(
      `납입액이 0원이라 세액공제가 없습니다. 2026년 12월 31일까지 넣은 금액이 2026년 귀속 공제 대상입니다(펀드·ETF 매수는 12월 30일까지).`,
    );
  }

  if (ctx.capped) {
    tips.push(
      `결정세액이 ${won(ctx.determinedIncomeTax ?? 0)}이라 세액공제 ${won(ctx.lostIncomeTax)}이 잘렸습니다. 잘린 ${won(
        ctx.lostBase,
      )}은 공제받지 않은 것으로 보아(소득세법 제61조 제3항) 나중에 세금 없이 꺼낼 수 있는 원금이 됩니다.`,
    );
    if ((ctx.effectiveLimit ?? 0) > 0 && ctx.usableRoom === 0) {
      tips.push(
        `결정세액 ${won(ctx.determinedIncomeTax ?? 0)}으로는 공제 대상 약 ${won(
          ctx.effectiveLimit ?? 0,
        )}까지만 효과가 있습니다. 이미 그 선을 넘어 더 넣어도 올해 돌려받는 세금은 늘지 않습니다.`,
      );
    }
  } else if (ctx.determinedIncomeTax !== null && ctx.usableRoom > 0) {
    tips.push(
      `결정세액 ${won(ctx.determinedIncomeTax)} 안에서 ${won(ctx.usableRoom)}을 더 넣으면 ${won(
        ctx.extraRefund,
      )}을 더 돌려받을 수 있습니다(지방소득세 포함). 그 이상은 결정세액이 모자라 효과가 없습니다.`,
    );
  }

  if (!ctx.capped && input.determinedTaxMode === "sufficient" && ctx.totalRecognized > 0) {
    tips.push(
      `결정세액을 넣지 않아 “낼 세금이 충분하다”고 보고 계산했습니다. 실제 환급액은 지난해 원천징수영수증의 결정세액까지만 줄어들므로, 결정세액이 작으면 결과보다 적게 돌려받습니다.`,
    );
  }

  if (ctx.totalRecognized > 0) {
    tips.push(
      `55세 전에 해지하면 세액공제받은 납입액 ${won(ctx.appliedBase)}에 기타소득세 16.5%가 붙어 ${won(
        ctx.terminationTax,
      )}을 다시 냅니다. ${
        rate === 0.12
          ? "12% 구간은 받은 공제보다 해지 세금이 커서 원금에서 손실이 납니다."
          : "15% 구간은 받은 공제를 그대로 토해내는 셈입니다."
      } 운용수익에도 16.5%가 붙습니다.`,
    );
  }

  tips.push(
    `공제율 ${pct(rate)}는 ${
      input.incomeType === "salary" ? "총급여 5,500만원" : "종합소득금액 4,500만원"
    } 이하 기준입니다. 지방소득세 10%를 더한 체감 공제율은 ${pct(rateWithLocal)}입니다.`,
  );

  if (ctx.income > ctx.threshold && ctx.income - ctx.threshold <= 1_000_000) {
    tips.push(
      `기준선을 ${won(ctx.income - ctx.threshold)} 넘어 공제율이 12%로 낮아지는 구간입니다. 900만원을 채우면 15% 구간보다 ${won(
        9_000_000 * 0.03 * 1.1,
      )} 적게 돌려받습니다.`,
    );
  }

  return tips;
}

export const DEFAULT_PENSION_INPUT: PensionCreditInput = {
  incomeType: "salary",
  income: 45_000_000,
  pensionSavings: 3_000_000,
  retirementPension: 1_000_000,
  isaTransfer: 0,
  isaDestination: "irp",
  determinedTaxMode: "sufficient",
  determinedTax: 0,
  determinedTaxIncludesLocal: false,
};
