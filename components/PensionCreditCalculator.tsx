"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_PENSION_INPUT,
  SAVINGS_CAP,
  TOTAL_CAP,
  calculatePensionCredit,
  type IncomeType,
  type IsaDestination,
  type PensionCreditInput,
} from "@/lib/pension-credit";

const won = (value: number) => `${new Intl.NumberFormat("ko-KR").format(Math.round(value))}원`;
const man = (value: number) => `${new Intl.NumberFormat("ko-KR").format(Math.round(value / 10_000))}만원`;
const pct = (value: number) => `${Number((value * 100).toFixed(1))}%`;
const digits = (value: string): number => Number(value.replace(/[^\d]/g, "")) || 0;

function MoneyInput({
  id,
  label,
  hint,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-bold text-ink-700">
        {label}
      </label>
      {hint && <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">{hint}</p>}
      <div className="mt-1.5 flex items-center rounded-xl border border-ink-200 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value === 0 ? "" : new Intl.NumberFormat("ko-KR").format(value)}
          onChange={(event) => onChange(digits(event.target.value))}
          placeholder={placeholder ?? "0"}
          className="w-full bg-transparent py-2.5 text-right text-base font-bold tabular-nums text-ink-900 outline-none placeholder:font-normal placeholder:text-ink-500/60"
        />
        <span className="ml-1.5 shrink-0 text-sm font-semibold text-ink-500">원</span>
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { id: T; label: string; sub?: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[13px] font-bold text-ink-700">{legend}</legend>
      <div className={`mt-1.5 grid gap-2 ${options.length > 2 ? "grid-cols-3" : "grid-cols-2"}`}>
        {options.map((option) => {
          const active = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.id)}
              className={`rounded-xl border px-2.5 py-2 text-[12.5px] font-bold transition ${
                active
                  ? "border-brand-500 bg-brand-50 text-brand-700 ring-1 ring-brand-500"
                  : "border-ink-200 bg-white text-ink-700 hover:border-brand-300"
              }`}
            >
              {option.label}
              {option.sub && (
                <span className={`mt-0.5 block text-[10px] font-semibold ${active ? "text-brand-700/80" : "text-ink-500"}`}>
                  {option.sub}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function StepRow({
  label,
  value,
  note,
  emphasis = false,
  muted = false,
  sign,
}: {
  label: string;
  value: number;
  note?: string;
  emphasis?: boolean;
  muted?: boolean;
  sign?: "+" | "−";
}) {
  return (
    <div className={`flex items-baseline justify-between gap-3 px-4 py-2 ${emphasis ? "bg-brand-50/60" : ""}`}>
      <div className="min-w-0">
        <p
          className={`text-[12.5px] ${
            emphasis ? "font-extrabold text-ink-900" : muted ? "font-medium text-ink-500" : "font-semibold text-ink-700"
          }`}
        >
          {sign && <span className="mr-1 text-ink-500">{sign}</span>}
          {label}
        </p>
        {note && <p className="mt-0.5 text-[10.5px] leading-snug text-ink-500">{note}</p>}
      </div>
      <p
        className={`shrink-0 tabular-nums ${
          emphasis ? "text-[14px] font-extrabold text-ink-900" : "text-[12.5px] font-bold text-ink-700"
        }`}
      >
        {won(value)}
      </p>
    </div>
  );
}

const PRESETS: { id: string; label: string; hint: string; patch: Partial<PensionCreditInput> }[] = [
  {
    id: "savings-300",
    label: "연금저축 300만",
    hint: "연금저축만 조금 넣은 경우",
    patch: { pensionSavings: 3_000_000, retirementPension: 0, isaTransfer: 0 },
  },
  {
    id: "savings-600",
    label: "연금저축 600만",
    hint: "연금저축 한도까지",
    patch: { pensionSavings: 6_000_000, retirementPension: 0, isaTransfer: 0 },
  },
  {
    id: "full-900",
    label: "600만 + IRP 300만",
    hint: "900만원 한도 채움",
    patch: { pensionSavings: 6_000_000, retirementPension: 3_000_000, isaTransfer: 0 },
  },
  {
    id: "irp-900",
    label: "IRP 900만",
    hint: "IRP만으로 한도 채움",
    patch: { pensionSavings: 0, retirementPension: 9_000_000, isaTransfer: 0 },
  },
];

export default function PensionCreditCalculator() {
  const [input, setInput] = useState<PensionCreditInput>(DEFAULT_PENSION_INPUT);

  const set = <K extends keyof PensionCreditInput>(key: K, value: PensionCreditInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: value }));

  const applyPreset = (patch: Partial<PensionCreditInput>) => setInput((prev) => ({ ...prev, ...patch }));

  const result = useMemo(() => calculatePensionCredit(input), [input]);
  const incomeLabel = input.incomeType === "salary" ? "총급여액 (비과세 제외)" : "종합소득금액";
  const incomeHint =
    input.incomeType === "salary"
      ? "원천징수영수증의 총급여 칸 금액. 근로소득금액과 다릅니다"
      : "사업·기타소득 등이 있으면 총급여가 아니라 종합소득금액으로 판단합니다";

  const baseProgress = Math.min(100, Math.round((result.baseRecognized / TOTAL_CAP) * 100));
  const savingsProgress = Math.min(100, Math.round((result.savingsRecognized / SAVINGS_CAP) * 100));

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      {/* ── 입력 ── */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-extrabold text-ink-900">내 조건 입력</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
            입력한 값은 브라우저 밖으로 나가지 않습니다. 저장·전송하지 않습니다.
          </p>

          <div className="mt-4">
            <Segmented
              legend="소득 구분"
              value={input.incomeType}
              onChange={(value) => set("incomeType", value as IncomeType)}
              options={[
                { id: "salary" as IncomeType, label: "근로소득만", sub: "총급여 5,500만 기준" },
                { id: "comprehensive" as IncomeType, label: "사업·기타소득 있음", sub: "종합소득 4,500만 기준" },
              ]}
            />
          </div>

          <div className="mt-4">
            <MoneyInput
              id="income"
              label={incomeLabel}
              hint={incomeHint}
              value={input.income}
              onChange={(value) => set("income", value)}
              placeholder={input.incomeType === "salary" ? "45,000,000" : "40,000,000"}
            />
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {[30_000_000, 45_000_000, 55_000_000, 65_000_000, 80_000_000].map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => set("income", amount)}
                className="rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1 text-[11.5px] font-semibold text-ink-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
              >
                {man(amount)}
              </button>
            ))}
          </div>

          <p className="mt-3 rounded-xl bg-ink-50 px-3 py-2 text-[11.5px] leading-relaxed text-ink-700">
            {result.rate === 0.15 ? (
              <>
                <strong className="font-bold">{input.incomeType === "salary" ? "총급여" : "종합소득금액"} 기준선 이하</strong>
                라서 공제율은 15%(지방소득세 포함 16.5%)입니다. 기준선을 1원이라도 넘으면 12%(13.2%)로 내려갑니다.
              </>
            ) : (
              <>
                <strong className="font-bold">기준선을 넘어</strong> 공제율이 12%(지방소득세 포함 13.2%)입니다. 기준선{" "}
                {man(result.threshold)} 이하라면 15%(16.5%)였습니다.
              </>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-extrabold text-ink-900">2026년에 넣은 금액</h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-500">
            1월 1일부터 12월 31일까지 본인 명의 계좌에 넣은 돈입니다. 퇴직금을 IRP로 받은 금액, 다른 연금계좌에서 옮겨 온
            금액, 회사가 DC형에 넣어 준 부담금은 빼고 입력하세요.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <MoneyInput
              id="pension-savings"
              label="연금저축 납입액"
              hint="연 600만원까지만 인정"
              value={input.pensionSavings}
              onChange={(value) => set("pensionSavings", value)}
              placeholder="6,000,000"
            />
            <MoneyInput
              id="retirement-pension"
              label="IRP·DC 추가납입액"
              hint="연금저축과 합쳐 900만원까지"
              value={input.retirementPension}
              onChange={(value) => set("retirementPension", value)}
              placeholder="3,000,000"
            />
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                title={preset.hint}
                onClick={() => applyPreset(preset.patch)}
                className="rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1 text-[11.5px] font-semibold text-ink-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {result.excluded > 0 && (
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-amber-800">
              입력한 {won(result.totalPaid)} 가운데 {won(result.excluded)}이 한도를 넘어 공제 대상에서 빠졌습니다.
              {result.isaTransfer === 0 && result.savingsExcluded > 0 && ` 연금저축 600만원 초과 ${won(result.savingsExcluded)}`}
              {result.isaTransfer === 0 && result.savingsExcluded > 0 && result.combinedExcluded > 0 && ","}
              {result.isaTransfer === 0 && result.combinedExcluded > 0 && ` 합산 900만원 초과 ${won(result.combinedExcluded)}`}
              {result.isaTransfer === 0 ? "입니다." : ""} 빠진 금액은 나중에 세금 없이 꺼낼 수 있는 과세제외금액이
              되지만, 올해 공제 혜택은 없습니다.
            </p>
          )}
        </div>

        <details className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <summary className="cursor-pointer text-base font-extrabold text-ink-900">
            ISA 만기 전환 <span className="text-[12px] font-semibold text-ink-500">(해당할 때만)</span>
          </summary>
          <p className="mt-3 text-[11.5px] leading-relaxed text-ink-500">
            ISA 계약기간이 끝난 뒤 60일 안에 잔액을 연금계좌로 옮기면, 옮긴 금액의 10%와 300만원 중 적은 금액만큼 공제
            한도가 늘어납니다. 추가 한도는 옮긴 해에만 쓸 수 있습니다.
          </p>
          <div className="mt-3">
            <MoneyInput
              id="isa-transfer"
              label="ISA 만기 후 연금계좌로 옮긴 금액"
              hint="옮긴 해의 추가 한도: 전환금액의 10%, 최대 300만원"
              value={input.isaTransfer}
              onChange={(value) => set("isaTransfer", value)}
              placeholder="0"
            />
          </div>
          {input.isaTransfer > 0 && (
            <div className="mt-3">
              <Segmented
                legend="옮긴 계좌"
                value={input.isaDestination}
                onChange={(value) => set("isaDestination", value as IsaDestination)}
                options={[
                  { id: "savings" as IsaDestination, label: "연금저축", sub: "600만원 한도부터" },
                  { id: "irp" as IsaDestination, label: "IRP·DC", sub: "900만원 한도부터" },
                ]}
              />
            </div>
          )}
          {result.isaRecognized > 0 && (
            <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-brand-900">
              추가 한도 <strong className="font-bold">{won(result.isaRecognized)}</strong>이 적용되어 공제 대상이{" "}
              {won(result.totalRecognized)}까지 늘었습니다.
            </p>
          )}
        </details>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-extrabold text-ink-900">결정세액</h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-500">
            세액공제는 낼 세금이 있어야 효과가 나옵니다. 지난해 원천징수영수증의 결정세액을 넣으면 실제로 돌려받는
            금액을 계산합니다.
          </p>
          <div className="mt-3">
            <Segmented
              legend="입력 방식"
              value={input.determinedTaxMode}
              onChange={(value) => set("determinedTaxMode", value)}
              options={[
                { id: "sufficient", label: "낼 세금 충분", sub: "결정세액 모를 때" },
                { id: "input", label: "결정세액 입력", sub: "원천징수영수증" },
              ]}
            />
          </div>

          {input.determinedTaxMode === "input" ? (
            <>
              <div className="mt-3">
                <MoneyInput
                  id="determined-tax"
                  label="결정세액"
                  hint="원천징수영수증의 결정세액. 연금계좌 공제를 넣기 전 금액"
                  value={input.determinedTax}
                  onChange={(value) => set("determinedTax", value)}
                />
              </div>
              <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-xl border border-ink-200 bg-ink-50/60 px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={input.determinedTaxIncludesLocal}
                  onChange={(event) => set("determinedTaxIncludesLocal", event.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="text-[11.5px] leading-relaxed text-ink-700">
                  입력한 금액에 <strong className="font-bold">지방소득세가 포함</strong>되어 있음
                </span>
              </label>
            </>
          ) : (
            <p className="mt-3 rounded-xl bg-ink-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-ink-500">
              결정세액을 넣지 않으면 &ldquo;낼 세금이 충분하다&rdquo;고 보고 계산합니다. 지난해 결정세액은{" "}
              <Link href="/calc/year-end-tax" className="font-bold text-brand-700 underline underline-offset-2">
                연말정산 환급액 계산기
              </Link>
              에서 추정해 볼 수 있습니다.
            </p>
          )}
        </div>
      </div>

      {/* ── 결과 ── */}
      <div className="space-y-4 lg:sticky lg:top-20">
        <div className="rounded-2xl border border-brand-200 bg-gradient-to-b from-brand-50 to-white p-6 shadow-sm">
          <p className="text-[12px] font-bold uppercase tracking-wider text-brand-700">
            {result.capped ? "결정세액 한도까지 반영한 환급액" : "예상 세액공제 환급액"}
          </p>
          <p className="mt-2 text-4xl font-extrabold tabular-nums tracking-tight text-ink-900">
            {new Intl.NumberFormat("ko-KR").format(Math.round(result.appliedTotal))}
            <span className="ml-1 text-xl font-bold text-ink-700">원</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white">{pct(result.rateWithLocal)}</span>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-700 ring-1 ring-ink-200">
              공제 대상 {man(result.totalRecognized)}
            </span>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-700 ring-1 ring-ink-200">
              2026년 귀속
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-brand-200/70 pt-4 text-[12px]">
            <div>
              <dt className="text-ink-500">소득세 세액공제</dt>
              <dd className="mt-0.5 font-bold text-ink-900">{won(result.appliedIncomeTax)}</dd>
            </div>
            <div>
              <dt className="text-ink-500">지방소득세 (10%)</dt>
              <dd className="mt-0.5 font-bold text-ink-900">{won(result.appliedLocalTax)}</dd>
            </div>
            <div>
              <dt className="text-ink-500">공제 대상 인정액</dt>
              <dd className="mt-0.5 font-bold text-ink-900">{won(result.totalRecognized)}</dd>
            </div>
            <div>
              <dt className="text-ink-500">적용 공제율</dt>
              <dd className="mt-0.5 font-bold text-ink-900">
                {pct(result.rate)}<span className="ml-1 text-[10.5px] font-semibold text-ink-500">+ 지방 10%</span>
              </dd>
            </div>
          </dl>

          {result.capped ? (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[12px] font-semibold leading-relaxed text-amber-800">
              결정세액이 {won(result.determinedIncomeTax ?? 0)}이라, 이론상 공제 {won(result.totalCredit)} 가운데{" "}
              {won(result.lostIncomeTax * 1.1)}이 잘렸습니다. 잘린 납입액 {won(result.lostBase)}은 공제받지 않은 것으로
              보아 과세제외금액이 됩니다.
            </p>
          ) : (
            <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-[12px] font-semibold leading-relaxed text-brand-800">
              2027년 1~2월 연말정산에서 돌려받을 것으로 보이는 금액입니다. 회사에 낸 서류와 간소화 자료에 따라 달라질 수
              있습니다.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-[13px] font-extrabold text-ink-900">남은 납입 한도</h3>
            <span className="text-[11px] font-semibold text-ink-500">2026년 12월 31일까지</span>
          </div>

          <div className="mt-3 space-y-3">
            <div>
              <div className="flex items-baseline justify-between gap-3 text-[12px]">
                <span className="font-semibold text-ink-700">연금저축 (600만원)</span>
                <span className="font-bold tabular-nums text-ink-900">
                  {won(result.savingsRoom)} 남음
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink-100">
                <div className="h-full rounded-full bg-brand-500" style={{ width: `${savingsProgress}%` }} />
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3 text-[12px]">
                <span className="font-semibold text-ink-700">합산 (900만원)</span>
                <span className="font-bold tabular-nums text-ink-900">{won(result.irpRoom)} 남음</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink-100">
                <div className="h-full rounded-full bg-brand-600" style={{ width: `${baseProgress}%` }} />
              </div>
            </div>
          </div>

          {result.usableRoom > 0 ? (
            <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2.5 text-[12px] font-semibold leading-relaxed text-brand-900">
              {result.usableRoom < result.irpRoom ? "결정세액까지 감안해 " : ""}
              {won(result.usableRoom)}을 더 넣으면 환급액이{" "}
              <strong className="font-extrabold">+{won(result.extraRefund)}</strong> 늘어납니다.
            </p>
          ) : result.irpRoom > 0 ? (
            <p className="mt-3 rounded-xl bg-ink-50 px-3 py-2.5 text-[12px] leading-relaxed text-ink-700">
              합산 한도는 {won(result.irpRoom)} 남았지만, 결정세액이 모자라 더 넣어도 올해 돌려받는 세금은 늘지 않습니다.
            </p>
          ) : (
            <p className="mt-3 rounded-xl bg-ink-50 px-3 py-2.5 text-[12px] font-semibold leading-relaxed text-ink-700">
              올해 공제 한도를 모두 채웠습니다. 더 넣어도 2026년 귀속 공제는 늘지 않으니, 추가 납입은 2027년 공제로 넘기는 편이
              낫습니다.
            </p>
          )}

          {result.savingsRoom === 0 && result.irpRoom > 0 && result.usableRoom > 0 && (
            <p className="mt-2 text-[11px] leading-relaxed text-ink-500">
              연금저축 600만원은 이미 채웠습니다. 남은 {won(result.irpRoom)}은 IRP·DC 추가납입으로만 인정됩니다.
            </p>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-sm">
          <div className="border-b border-ink-100 px-4 py-3">
            <h3 className="text-[13px] font-extrabold text-ink-900">단계별 계산</h3>
          </div>
          <div className="divide-y divide-ink-100">
            <StepRow
              label="연금저축 납입액"
              value={result.savingsPaid}
              note={
                result.isaTransfer === 0 && result.savingsExcluded > 0
                  ? `600만원 초과 ${won(result.savingsExcluded)} 제외`
                  : "연 600만원 한도"
              }
            />
            <StepRow
              label="IRP·DC 추가납입액"
              value={result.irpPaid}
              note={
                result.isaTransfer === 0 && result.combinedExcluded > 0
                  ? `합산 900만원 초과 ${won(result.combinedExcluded)} 제외`
                  : "합산 한도 안"
              }
            />
            {result.isaTransfer > 0 && (
              <StepRow
                label="ISA 만기 전환금"
                value={result.isaTransfer}
                note={result.isaDestination === "savings" ? "연금저축으로 전환" : "IRP·DC로 전환"}
              />
            )}
            <StepRow
              label="연금저축 인정액"
              value={result.savingsRecognized}
              emphasis
              note={result.isaDestination === "savings" && result.isaTransfer > 0 ? "ISA 전환금 포함" : undefined}
            />
            <StepRow label="IRP 인정액" value={result.irpRecognized} emphasis />
            <StepRow label="공제 대상 (기본 한도)" value={result.baseRecognized} emphasis note="연금저축 600만 + IRP = 900만원 한도" />
            {result.isaRecognized > 0 && (
              <StepRow label="ISA 만기 전환 추가 한도" value={result.isaRecognized} sign="+" note="전환금액의 10%, 최대 300만원" />
            )}
            <StepRow label="공제 대상 합계" value={result.totalRecognized} emphasis />
            <StepRow
              label={`세액공제 (${pct(result.rate)})`}
              value={result.incomeTaxCredit}
              note={`${won(result.totalRecognized)} × ${pct(result.rate)}`}
            />
            <StepRow label="지방소득세 (10%)" value={result.localTaxCredit} sign="+" />
            <StepRow label="환급액 합계" value={result.totalCredit} emphasis />
            {result.determinedEntered && (
              <>
                <StepRow
                  label="결정세액"
                  value={result.determinedIncomeTax ?? 0}
                  note={input.determinedTaxIncludesLocal ? "지방소득세 포함 금액을 환산" : "소득세 기준"}
                />
                <StepRow label="실제 적용 공제" value={result.appliedIncomeTax} sign="−" emphasis />
                {result.lostIncomeTax > 0 && <StepRow label="결정세액 초과로 잘린 공제" value={result.lostIncomeTax} muted />}
                <StepRow label="실제 환급액" value={result.appliedTotal} emphasis />
              </>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-rose-200/70 bg-rose-50/40 p-5">
          <h3 className="text-[13px] font-extrabold text-ink-900">55세 전에 해지하면</h3>
          <dl className="mt-3 space-y-1.5 text-[12px]">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">받은 세액공제 (지방 포함)</dt>
              <dd className="font-bold tabular-nums text-ink-900">{won(result.appliedTotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">해지 시 기타소득세 (16.5%)</dt>
              <dd className="font-bold tabular-nums text-rose-700">{won(result.terminationTax)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-rose-200/70 pt-1.5">
              <dt className="font-bold text-ink-900">원금에서 남는 차액</dt>
              <dd className={`font-extrabold tabular-nums ${result.terminationNet < 0 ? "text-rose-700" : "text-ink-900"}`}>
                {won(result.terminationNet)}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-[11px] leading-relaxed text-ink-500">
            세액공제받은 납입액을 연금 외 방식으로 찾으면 16.5%가 원천징수됩니다. 운용수익에도 16.5%가 붙고, 해지한 해에
            납입한 금액은 세액공제를 받을 수 없습니다. 55세까지 묶어 둘 돈인지 먼저 확인하세요.
          </p>
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-[13px] font-extrabold text-ink-900">절세 체크포인트</h3>
          <ul className="mt-3 space-y-2.5">
            {result.tips.map((tip, index) => (
              <li key={index} className="flex gap-2 text-[12px] leading-relaxed text-ink-700">
                <span className="mt-0.5 shrink-0 font-bold text-brand-600">·</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
