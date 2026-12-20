"use client";

import { useMemo, useState } from "react";
import {
  DAILY_HOURS_OPTIONS,
  EARLY_REEMPLOYMENT_WAGE_LIMIT,
  INSURED_BANDS,
  UNEMPLOYMENT_RULES,
  WAITING_DAYS,
  calculateEarlyReemployment,
  calculateUnemployment,
  formatWonPlain,
  type CapScenario,
} from "@/lib/unemployment";

const won = (value: number) => `${formatWonPlain(value)}원`;

function digits(value: string): number {
  return Number(value.replace(/[^\d]/g, "")) || 0;
}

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

const APPLIED_LABEL = {
  floor: "하한액 적용 (제46조②)",
  sixty: "기초일액 60% 그대로 적용",
  ceiling: "상한액 적용",
} as const;

export default function UnemploymentCalculator() {
  const [separationDate, setSeparationDate] = useState("2026-12-31");
  const [age, setAge] = useState(40);
  const [disabled, setDisabled] = useState(false);
  const [dailyHours, setDailyHours] = useState(8);
  const [insuredYears, setInsuredYears] = useState(3);
  const [insuredMonthsExtra, setInsuredMonthsExtra] = useState(0);
  const [wageTotal3Months, setWageTotal3Months] = useState(9_000_000);
  const [days3Months, setDays3Months] = useState(0);
  const [monthlyOrdinaryWage, setMonthlyOrdinaryWage] = useState(0);
  const [receivedDays, setReceivedDays] = useState(0);
  const [scenario, setScenario] = useState<CapScenario>("current");

  const insuredMonths = Math.max(0, insuredYears) * 12 + Math.max(0, Math.min(11, insuredMonthsExtra));

  const result = useMemo(
    () =>
      calculateUnemployment({
        separationDate,
        age,
        disabled,
        dailyHours,
        insuredMonths,
        wageTotal3Months,
        days3Months: days3Months > 0 ? days3Months : undefined,
        monthlyOrdinaryWage: monthlyOrdinaryWage > 0 ? monthlyOrdinaryWage : undefined,
        scenario,
      }),
    [separationDate, age, disabled, dailyHours, insuredMonths, wageTotal3Months, days3Months, monthlyOrdinaryWage, scenario],
  );

  const early = useMemo(
    () => calculateEarlyReemployment(result.dailyBenefit, result.insuredDays, receivedDays),
    [result.dailyBenefit, result.insuredDays, receivedDays],
  );

  const hasProposed = Boolean(result.rule.proposedBaseDailyCap);
  const is2027 = result.ruleYear === 2027;
  const proposedCeiling = result.proposedCeilingDaily;
  const senior = result.senior;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      {/* 입력 */}
      <div className="min-w-0 rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-extrabold text-ink-900">내 조건 입력</h2>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
          입력한 값은 브라우저 밖으로 나가지 않습니다. 저장·전송하지 않습니다.
        </p>

        <fieldset className="mt-5">
          <legend className="text-[13px] font-bold text-ink-700">1. 이직일 (마지막 근무 다음 날)</legend>
          <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">
            금액은 신청일이 아니라 <strong className="font-bold text-ink-700">이직일</strong> 기준입니다.
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <input
              id="separation-date"
              type="date"
              min="2025-01-01"
              max="2027-12-31"
              value={separationDate}
              onChange={(event) => {
                if (/^\d{4}-\d{2}-\d{2}$/.test(event.target.value)) setSeparationDate(event.target.value);
              }}
              className="rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-base font-bold tabular-nums text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
            <button
              type="button"
              onClick={() => setSeparationDate("2026-12-31")}
              className="rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1.5 text-[11.5px] font-semibold text-ink-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              2026-12-31
            </button>
            <button
              type="button"
              onClick={() => setSeparationDate("2027-01-01")}
              className="rounded-lg border border-ink-200 bg-ink-50 px-2.5 py-1.5 text-[11.5px] font-semibold text-ink-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              2027-01-01
            </button>
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-[13px] font-bold text-ink-700">2. 이직일 기준 나이·장애 여부</legend>
          <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="age" className="block text-[11.5px] font-semibold text-ink-500">
                만 나이
              </label>
              <div className="mt-1 flex items-center rounded-xl border border-ink-200 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
                <input
                  id="age"
                  inputMode="numeric"
                  value={age === 0 ? "" : age}
                  onChange={(event) => setAge(Math.min(99, digits(event.target.value)))}
                  className="w-full bg-transparent py-2.5 text-right text-base font-bold tabular-nums text-ink-900 outline-none"
                />
                <span className="ml-1.5 shrink-0 text-sm font-semibold text-ink-500">세</span>
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-ink-200 bg-ink-50/60 px-3 py-2.5 sm:mt-[18px]">
              <input
                type="checkbox"
                checked={disabled}
                onChange={(event) => setDisabled(event.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              <span className="text-[12px] leading-relaxed text-ink-700">
                <strong className="font-bold">장애인</strong>
                <span className="block text-[11px] text-ink-500">50세 이상과 같은 소정급여일수 표 적용</span>
              </span>
            </label>
          </div>
          <p className="mt-2 text-[11.5px] font-semibold text-brand-700">
            {senior ? "50세 이상·장애인 기준(180~270일 표) 적용" : "50세 미만 기준(150~240일 표) 적용"}
          </p>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-[13px] font-bold text-ink-700">3. 이직 전 1일 소정근로시간</legend>
          <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">
            이직확인서에 적힌 마지막 사업장의 1일 소정근로시간입니다. 하한액이 이 시간에 비례합니다.
          </p>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {DAILY_HOURS_OPTIONS.map((hours) => {
              const active = hours === dailyHours;
              return (
                <button
                  key={hours}
                  type="button"
                  onClick={() => setDailyHours(hours)}
                  aria-pressed={active}
                  className={`rounded-xl border px-2 py-2 text-center text-[13px] font-bold transition ${
                    active
                      ? "border-brand-500 bg-brand-50 text-brand-700 ring-1 ring-brand-500"
                      : "border-ink-200 bg-white text-ink-700 hover:border-brand-300"
                  }`}
                >
                  {hours}시간
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-[13px] font-bold text-ink-700">4. 고용보험 피보험기간</legend>
          <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">
            이전 사업장 기간은 3년 안에 다시 가입하면 합산됩니다(구직급여를 받은 기간은 제외).
          </p>
          <div className="mt-1.5 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="insured-years" className="block text-[11.5px] font-semibold text-ink-500">
                년
              </label>
              <div className="mt-1 flex items-center rounded-xl border border-ink-200 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
                <input
                  id="insured-years"
                  inputMode="numeric"
                  value={insuredYears === 0 ? "" : insuredYears}
                  onChange={(event) => setInsuredYears(Math.min(50, digits(event.target.value)))}
                  className="w-full bg-transparent py-2.5 text-right text-base font-bold tabular-nums text-ink-900 outline-none"
                />
                <span className="ml-1.5 shrink-0 text-sm font-semibold text-ink-500">년</span>
              </div>
            </div>
            <div>
              <label htmlFor="insured-months" className="block text-[11.5px] font-semibold text-ink-500">
                개월
              </label>
              <div className="mt-1 flex items-center rounded-xl border border-ink-200 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
                <input
                  id="insured-months"
                  inputMode="numeric"
                  value={insuredMonthsExtra === 0 ? "" : insuredMonthsExtra}
                  onChange={(event) => setInsuredMonthsExtra(Math.min(11, digits(event.target.value)))}
                  className="w-full bg-transparent py-2.5 text-right text-base font-bold tabular-nums text-ink-900 outline-none"
                />
                <span className="ml-1.5 shrink-0 text-sm font-semibold text-ink-500">개월</span>
              </div>
            </div>
          </div>
          <p className="mt-2 text-[11.5px] font-semibold text-brand-700">
            {result.insuredBand.label} · 소정급여일수 {result.insuredDays}일
          </p>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-[13px] font-bold text-ink-700">5. 이직 전 3개월 임금 총액</legend>
          <div className="mt-1.5">
            <MoneyInput
              id="wage-total"
              label="3개월 동안 받은 임금 합계 (세전)"
              hint="상여금·연차수당도 그 기간에 지급됐다면 포함합니다. 비과세 식대 등 보수가 아닌 항목은 제외합니다."
              value={wageTotal3Months}
              onChange={setWageTotal3Months}
              placeholder="9,000,000"
            />
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
            이직일 직전 3개월 역일수: <strong className="font-semibold text-ink-700">{result.days3Months}일</strong>
            {days3Months > 0 ? " (직접 입력)" : " (이직일로 자동 계산, 보통 89~92일)"}
          </p>
        </fieldset>

        <details className="mt-5 rounded-xl border border-ink-200 bg-ink-50/50 px-4 py-3">
          <summary className="cursor-pointer text-[13px] font-bold text-ink-700">
            통상임금 비교·역일수·2027 상한 시나리오 (선택)
          </summary>
          <div className="mt-3 space-y-4">
            <MoneyInput
              id="ordinary-wage"
              label="월 통상임금 (선택)"
              hint="비우면 무시합니다. 3개월 평균임금이 통상임금보다 낮으면 통상임금(월 × 8 ÷ 209)을 기초일액으로 씁니다(제45조① 단서)."
              value={monthlyOrdinaryWage}
              onChange={setMonthlyOrdinaryWage}
              placeholder="0"
            />
            <div>
              <label htmlFor="days-3m" className="block text-[13px] font-bold text-ink-700">
                3개월 역일수 직접 입력
              </label>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">
                비우거나 0이면 이직일로 자동 계산합니다(보통 89~92일).
              </p>
              <div className="mt-1.5 flex items-center rounded-xl border border-ink-200 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
                <input
                  id="days-3m"
                  inputMode="numeric"
                  value={days3Months === 0 ? "" : days3Months}
                  onChange={(event) => setDays3Months(Math.min(100, digits(event.target.value)))}
                  placeholder={`자동 ${result.days3MonthsAuto}`}
                  className="w-full bg-transparent py-2.5 text-right text-base font-bold tabular-nums text-ink-900 outline-none placeholder:font-normal placeholder:text-ink-500/60"
                />
                <span className="ml-1.5 shrink-0 text-sm font-semibold text-ink-500">일</span>
              </div>
            </div>

            {hasProposed && (
              <div>
                <p className="text-[13px] font-bold text-ink-700">2027년 상한 시행령 기준</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">
                  2026-12-20 기준 상한 연동 시행령은 공포 전입니다. 현행 시행령과 입법예고안을 바꿔 볼 수 있습니다.
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "current", label: "현행 시행령 (공포 전)", sub: "기초일액 상한 113,500원" },
                      { id: "proposed", label: "개정안 가정 (미확정)", sub: "상한 117,614원 → 70,568원" },
                    ] as const
                  ).map((option) => {
                    const active = scenario === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setScenario(option.id)}
                        aria-pressed={active}
                        className={`rounded-xl border px-3 py-2 text-left transition ${
                          active
                            ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                            : "border-ink-200 bg-white hover:border-brand-300"
                        }`}
                      >
                        <span className={`block text-[12px] font-bold ${active ? "text-brand-700" : "text-ink-900"}`}>
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-[10.5px] text-ink-500">{option.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </details>
      </div>

      {/* 결과 */}
      <div className="min-w-0 space-y-4 lg:sticky lg:top-20">
        <div className="rounded-2xl border border-brand-200 bg-gradient-to-b from-brand-50 to-white p-6 shadow-sm">
          <p className="text-[12px] font-bold uppercase tracking-wider text-brand-700">예상 1일 구직급여</p>
          <p className="mt-2 text-4xl font-extrabold tabular-nums tracking-tight text-ink-900">
            {formatWonPlain(result.dailyBenefit)}
            <span className="ml-1 text-xl font-bold text-ink-700">원</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white">
              {APPLIED_LABEL[result.applied]}
            </span>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-700 ring-1 ring-ink-200">
              {result.ruleYear}년 이직 기준
            </span>
            {is2027 ? (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200">
                상한 시행령 공포 전 (2026-12-20 기준)
              </span>
            ) : (
              <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200">
                배지 · 확정 기준
              </span>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-brand-200/70 pt-4 text-[12px]">
            <div>
              <dt className="text-ink-500">3개월 평균임금(기초일액)</dt>
              <dd className="font-bold tabular-nums text-ink-900">{won(result.averageDailyWage)}</dd>
            </div>
            <div>
              <dt className="text-ink-500">1일 통상임금</dt>
              <dd className="font-bold tabular-nums text-ink-900">
                {result.ordinaryDailyWage === null ? "미입력" : won(result.ordinaryDailyWage)}
                {result.ordinaryApplied && <span className="ml-1 text-brand-700">적용</span>}
              </dd>
            </div>
            <div>
              <dt className="text-ink-500">기초일액 상한</dt>
              <dd className="font-bold tabular-nums text-ink-900">
                {won(result.baseDailyCap)}
                {result.baseDailyWage > result.baseDailyCap && <span className="ml-1 text-brand-700">컷 적용</span>}
              </dd>
            </div>
            <div>
              <dt className="text-ink-500">기초일액 × 60%</dt>
              <dd className="font-bold tabular-nums text-ink-900">{won(result.sixtyPercent)}</dd>
            </div>
            <div>
              <dt className="text-ink-500">최저구직급여일액(하한)</dt>
              <dd className="font-bold tabular-nums text-ink-900">
                {won(result.floorDaily)} <span className="font-medium text-ink-500">({result.dailyHours}시간)</span>
              </dd>
            </div>
            <div>
              <dt className="text-ink-500">상한액</dt>
              <dd className="font-bold tabular-nums text-ink-900">{won(result.ceilingDaily)}</dd>
            </div>
          </dl>

          {is2027 && (
            <div className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-[12px] leading-relaxed text-amber-800">
              {scenario === "current" ? (
                <>
                  2027년 상한 연동 시행령은 <strong className="font-bold">아직 공포 전</strong>이라 현행 시행령(기초일액 상한
                  113,500원 → 1일 68,100원)으로 계산했습니다. 하한(68,480원)이 더 높아 제46조②에 따라 하한을 지급합니다.
                  {hasProposed && (
                    <>
                      {" "}
                      개정안이 그대로 공포되면 상한은 <strong className="font-bold">{won(proposedCeiling ?? 0)}</strong>이 됩니다.
                    </>
                  )}
                </>
              ) : (
                <>
                  입법예고안 산식(최저임금 10,700원 × 8시간 × 1,374/1,000 = 기초일액 상한 117,614원)을 적용한{" "}
                  <strong className="font-bold">계산값</strong>입니다. 시행령 공포 전이므로 확정 금액이 아닙니다.
                </>
              )}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-[13px] font-extrabold text-ink-900">총 수급액 (대기기간 {WAITING_DAYS}일 제외)</h3>
          <p className="mt-3 text-3xl font-extrabold tabular-nums tracking-tight text-ink-900">
            {formatWonPlain(result.totalBenefit)}
            <span className="ml-1 text-base font-bold text-ink-700">원</span>
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
            {won(result.dailyBenefit)} × 소정급여일수 <strong className="font-semibold text-ink-700">{result.insuredDays}일</strong>
            {" · "}월 환산(30일 기준) <strong className="font-semibold text-ink-700">{won(result.monthlyBenefit)}</strong>
          </p>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
            1차 인정 전까지 {WAITING_DAYS}일은 지급되지 않습니다. 수급기간은 이직일 다음 날부터 12개월이고, 구직급여는 비과세입니다.
          </p>
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-[13px] font-extrabold text-ink-900">소정급여일수 표</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
            이직일 현재 연령과 피보험기간으로 정해집니다(고용보험법 제50조·별표 1).
          </p>
          <div className="mt-3 overflow-x-auto rounded-xl border border-ink-100">
            <table className="w-full min-w-[420px] text-[11.5px]">
              <thead className="bg-ink-50 text-[11px] text-ink-500">
                <tr>
                  <th className="px-2.5 py-2 text-left font-semibold">구분</th>
                  <th className="px-2.5 py-2 text-right font-semibold">1년 미만</th>
                  <th className="px-2.5 py-2 text-right font-semibold">1~3년</th>
                  <th className="px-2.5 py-2 text-right font-semibold">3~5년</th>
                  <th className="px-2.5 py-2 text-right font-semibold">5~10년</th>
                  <th className="px-2.5 py-2 text-right font-semibold">10년 이상</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                <tr className={!senior ? "bg-brand-50/70" : "bg-white"}>
                  <th scope="row" className={`px-2.5 py-2 text-left font-bold ${!senior ? "text-brand-700" : "text-ink-700"}`}>
                    50세 미만
                  </th>
                  {INSURED_BANDS.map((band) => (
                    <td
                      key={band.id}
                      className={`px-2.5 py-2 text-right tabular-nums ${
                        !senior && band.id === result.insuredBand.id ? "font-extrabold text-brand-700" : "text-ink-700"
                      }`}
                    >
                      {band.under50}일
                    </td>
                  ))}
                </tr>
                <tr className={senior ? "bg-brand-50/70" : "bg-white"}>
                  <th scope="row" className={`px-2.5 py-2 text-left font-bold ${senior ? "text-brand-700" : "text-ink-700"}`}>
                    50세 이상·장애인
                  </th>
                  {INSURED_BANDS.map((band) => (
                    <td
                      key={band.id}
                      className={`px-2.5 py-2 text-right tabular-nums ${
                        senior && band.id === result.insuredBand.id ? "font-extrabold text-brand-700" : "text-ink-700"
                      }`}
                    >
                      {band.over50}일
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-[13px] font-extrabold text-ink-900">조기재취업수당 간이 계산</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
            소정급여일수의 1/2 이상을 남기고 재취업하면 남은 급여의 1/2을 한 번에 받습니다(제58조).
          </p>
          <div className="mt-3 flex items-end gap-3">
            <div className="flex-1">
              <label htmlFor="received-days" className="block text-[11.5px] font-semibold text-ink-500">
                이미 받은 구직급여 일수
              </label>
              <div className="mt-1 flex items-center rounded-xl border border-ink-200 bg-white px-3 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
                <input
                  id="received-days"
                  inputMode="numeric"
                  value={receivedDays === 0 ? "" : receivedDays}
                  onChange={(event) => setReceivedDays(Math.min(result.insuredDays, digits(event.target.value)))}
                  placeholder="0"
                  className="w-full bg-transparent py-2.5 text-right text-base font-bold tabular-nums text-ink-900 outline-none"
                />
                <span className="ml-1.5 shrink-0 text-sm font-semibold text-ink-500">일</span>
              </div>
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-ink-50 px-3 py-2.5">
            {early.eligible ? (
              <>
                <p className="text-[11.5px] font-semibold text-ink-500">예상 조기재취업수당</p>
                <p className="mt-0.5 text-xl font-extrabold tabular-nums text-ink-900">{won(early.amount)}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-500">
                  남은 {early.remainingDays}일 × {won(result.dailyBenefit)} × 1/2
                </p>
              </>
            ) : (
              <p className="text-[11.5px] leading-relaxed text-ink-700">{early.reason}</p>
            )}
          </div>
          <ul className="mt-3 space-y-1 text-[11px] leading-relaxed text-ink-500">
            <li>· 실업 신고일부터 14일이 지난 뒤 재취업, 12개월 이상 계속 고용돼야 합니다.</li>
            <li>· 재취업한 날의 전날 기준 소정급여일수의 1/2 이상이 남아야 합니다.</li>
            <li>
              · 재취업한 직장의 임금이 월 {formatWonPlain(EARLY_REEMPLOYMENT_WAGE_LIMIT)}원 이상이면 제외됩니다(2026-11-01 이후
              수급자격 인정 신청자 기준, 고시 제2026-71호).
            </li>
            <li>· 청구는 재취업한 날부터 12개월이 지난 뒤에 합니다(65세 이상은 재취업일부터 청구 가능).</li>
          </ul>
        </div>

        <details className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm">
          <summary className="cursor-pointer text-[13px] font-extrabold text-ink-900">계산 공식과 가정</summary>
          <ol className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-700">
            <li>
              <strong className="font-bold">① 기초일액</strong> = 이직 전 3개월 임금 총액 ÷ 역일수({result.days3Months}일). 3개월
              평균임금이 통상임금보다 낮으면 통상임금(월 통상임금 × 8 ÷ 209)을 씁니다.{" "}
              {result.ordinaryApplied ? "이번 계산은 통상임금을 적용했습니다." : "통상임금은 입력하지 않았거나 더 낮아 평균임금을 썼습니다."}
            </li>
            <li>
              <strong className="font-bold">② 상한 컷</strong> = 기초일액이{" "}
              {formatWonPlain(result.baseDailyCap)}원을 넘으면 그 금액으로 자릅니다(
              {is2027 && scenario === "current" ? "2027년 현행 시행령, 공포 전" : `${result.ruleYear}년 시행령 제68조①`}).
            </li>
            <li>
              <strong className="font-bold">③ 60%</strong> = 잘린 기초일액 × 60% = {won(result.sixtyPercent)}.
            </li>
            <li>
              <strong className="font-bold">④ 하한</strong> = 최저임금 {formatWonPlain(result.rule.minWageHourly)}원 ×{" "}
              {result.dailyHours}시간 × 80% = {won(result.floorDaily)}. 60% 계산값이 이보다 낮으면 하한을 지급합니다(제46조②).
            </li>
            <li>
              <strong className="font-bold">⑤ 총액</strong> = 1일 지급액 × 소정급여일수({result.insuredDays}일). 원 미만은 반올림했습니다.
            </li>
          </ol>
          {result.notes.length > 0 && (
            <ul className="mt-3 space-y-1 rounded-lg bg-ink-50 px-3 py-2 text-[11.5px] leading-relaxed text-ink-700">
              {result.notes.map((note) => (
                <li key={note}>· {note}</li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-[11px] leading-relaxed text-ink-500">
            연도 상수 출처: {UNEMPLOYMENT_RULES[result.ruleYear].capSource}
            {is2027 && hasProposed ? ` / ${UNEMPLOYMENT_RULES[2027].proposedCapSource}` : ""}
          </p>
        </details>
      </div>
    </div>
  );
}
