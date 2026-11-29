"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_INPUT,
  PRESETS,
  calculateYearEndTax,
  type TaxYear,
  type YearEndTaxInput,
} from "@/lib/year-end-tax";

const won = (value: number) => `${new Intl.NumberFormat("ko-KR").format(Math.round(value))}원`;
const pct = (value: number) => `${(Math.round(value * 1000) / 10).toFixed(1).replace(/\.0$/, "")}%`;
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

function CountInput({
  id,
  label,
  hint,
  value,
  onChange,
  max = 10,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-bold text-ink-700">
        {label}
      </label>
      {hint && <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">{hint}</p>}
      <div className="mt-1.5 flex items-stretch overflow-hidden rounded-xl border border-ink-200 bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
        <button
          type="button"
          aria-label={`${label} 줄이기`}
          onClick={() => onChange(Math.max(0, value - 1))}
          className="w-10 shrink-0 text-lg font-bold text-ink-500 transition hover:bg-ink-50 hover:text-ink-900"
        >
          −
        </button>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value === 0 ? "0" : String(value)}
          onChange={(event) => onChange(Math.min(max, digits(event.target.value)))}
          className="w-full min-w-0 bg-transparent py-2.5 text-center text-base font-bold tabular-nums text-ink-900 outline-none"
        />
        <button
          type="button"
          aria-label={`${label} 늘리기`}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="w-10 shrink-0 text-lg font-bold text-ink-500 transition hover:bg-ink-50 hover:text-ink-900"
        >
          +
        </button>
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
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[13px] font-bold text-ink-700">{legend}</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-2">
        {options.map((option) => {
          const active = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.id)}
              className={`rounded-xl border px-3 py-2 text-[12.5px] font-bold transition ${
                active
                  ? "border-brand-500 bg-brand-50 text-brand-700 ring-1 ring-brand-500"
                  : "border-ink-200 bg-white text-ink-700 hover:border-brand-300"
              }`}
            >
              {option.label}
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
    <div
      className={`flex items-baseline justify-between gap-3 px-4 py-2 ${
        emphasis ? "bg-brand-50/60" : ""
      }`}
    >
      <div className="min-w-0">
        <p className={`text-[12.5px] ${emphasis ? "font-extrabold text-ink-900" : muted ? "font-medium text-ink-500" : "font-semibold text-ink-700"}`}>
          {sign && <span className="mr-1 text-ink-500">{sign}</span>}
          {label}
        </p>
        {note && <p className="mt-0.5 text-[10.5px] leading-snug text-ink-500">{note}</p>}
      </div>
      <p className={`shrink-0 tabular-nums ${emphasis ? "text-[14px] font-extrabold text-ink-900" : "text-[12.5px] font-bold text-ink-700"}`}>
        {won(value)}
      </p>
    </div>
  );
}

const CREDIT_LABEL: Record<string, string> = {
  earnedIncome: "근로소득세액공제",
  child: "자녀세액공제",
  birth: "출산·입양 세액공제",
  marriage: "혼인세액공제",
  pension: "연금계좌 세액공제",
  protection: "보장성보험료 세액공제",
  medical: "의료비 세액공제",
  education: "교육비 세액공제",
  donation: "기부금 세액공제",
  rent: "월세 세액공제",
};

export default function YearEndTaxCalculator() {
  const [input, setInput] = useState<YearEndTaxInput>(DEFAULT_INPUT);

  const set = <K extends keyof YearEndTaxInput>(key: K, value: YearEndTaxInput[K]) =>
    setInput((prev) => ({ ...prev, [key]: value }));

  const applyPreset = (patch: Partial<YearEndTaxInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
  };

  const result = useMemo(() => calculateYearEndTax(input), [input]);
  const c = result.credits;

  const creditRows: { key: keyof typeof CREDIT_LABEL; amount: number; note?: string }[] = [
    { key: "earnedIncome", amount: c.earnedIncome, note: "산출세액 130만원 이하 55%·초과 30%, 총급여별 한도" },
    { key: "child", amount: c.child, note: `자녀 ${input.children}명 기준` },
    { key: "birth", amount: c.birth, note: "출산·입양한 해에만 적용(첫째 30만·둘째 50만·셋째 이상 70만)" },
    { key: "marriage", amount: c.marriage, note: "2024~2026년 혼인신고, 생애 1회 50만원" },
    { key: "pension", amount: c.pension, note: `공제대상 ${won(c.pensionBase)} × ${pct(c.pensionRate)}` },
    { key: "protection", amount: c.protection, note: `한도 100만원 × 12%` },
    { key: "medical", amount: c.medical, note: `총급여 3%(${won(c.medicalThreshold)}) 초과분` },
    { key: "education", amount: c.education, note: "본인 전액·초중고 300만·대학 900만 × 15%" },
    { key: "donation", amount: c.donation, note: "1,000만원 이하 15%·초과 30%" },
    { key: "rent", amount: c.rent, note: c.rentRate > 0 ? `연 1,000만원 한도 × ${pct(c.rentRate)}` : "요건 미충족" },
  ].filter((row) => row.amount > 0 || ["earnedIncome", "child"].includes(row.key));

  const headline =
    result.refund > 0 ? "예상 환급액" : result.additionalPayment > 0 ? "예상 추가 납부액" : "예상 정산액";
  const settlementAmount = result.refund > 0 ? result.refund : result.additionalPayment;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      {/* ── 입력 ── */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-extrabold text-ink-900">내 조건 입력</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
            입력한 값은 브라우저 밖으로 나가지 않습니다. 저장·전송하지 않습니다.
          </p>

          <fieldset className="mt-5">
            <legend className="text-[13px] font-bold text-ink-700">귀속연도</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {([
                { id: 2026 as TaxYear, label: "2026년 귀속", sub: "2027년 1~2월 정산" },
                { id: 2025 as TaxYear, label: "2025년 귀속", sub: "2026년 2월 정산" },
              ]).map((option) => {
                const active = input.taxYear === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set("taxYear", option.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                        : "border-ink-200 bg-white hover:border-brand-300"
                    }`}
                  >
                    <span className={`block text-[13px] font-bold ${active ? "text-brand-700" : "text-ink-900"}`}>
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-[10.5px] text-ink-500">{option.sub}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-4">
            <MoneyInput
              id="gross-salary"
              label="총급여액 (비과세 제외)"
              hint="원천징수영수증의 총급여 칸 금액"
              value={input.grossSalary}
              onChange={(value) => set("grossSalary", value)}
              placeholder="45,000,000"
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
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-extrabold text-ink-900">가구·인적공제</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <CountInput
              id="dependents"
              label="부양가족 수 (본인 제외)"
              hint="배우자·직계존비속 등 1명당 150만원"
              value={input.dependents}
              onChange={(value) => set("dependents", value)}
            />
            <CountInput
              id="children"
              label="자녀 수 (자녀세액공제)"
              hint={input.taxYear === 2026 ? "9세 이상 20세 이하. 2017년생은 제외" : "8세 이상 20세 이하"}
              value={input.children}
              onChange={(value) => set("children", value)}
            />
            <CountInput
              id="seniors"
              label="70세 이상 (경로우대)"
              hint="1명당 100만원 추가"
              value={input.seniors}
              onChange={(value) => set("seniors", value)}
            />
            <CountInput
              id="disabled"
              label="장애인"
              hint="1명당 200만원 추가"
              value={input.disabled}
              onChange={(value) => set("disabled", value)}
            />
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="birth-order" className="block text-[13px] font-bold text-ink-700">
                올해 출산·입양
              </label>
              <p className="mt-0.5 text-[11px] text-ink-500">첫째 30만·둘째 50만·셋째 이상 70만원</p>
              <select
                id="birth-order"
                value={input.birthOrder}
                onChange={(event) => set("birthOrder", Number(event.target.value) as YearEndTaxInput["birthOrder"])}
                className="mt-1.5 w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-[13px] font-semibold text-ink-900 outline-none focus:border-brand-500"
              >
                <option value={0}>없음</option>
                <option value={1}>첫째</option>
                <option value={2}>둘째</option>
                <option value={3}>셋째 이상</option>
              </select>
            </div>
            <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-ink-200 bg-ink-50/60 px-3 py-3 sm:mt-6">
              <input
                type="checkbox"
                checked={input.marriageCredit}
                disabled={input.taxYear !== 2026}
                onChange={(event) => set("marriageCredit", event.target.checked)}
                className="h-4 w-4 accent-emerald-600 disabled:opacity-40"
              />
              <span className="text-[12px] leading-relaxed text-ink-700">
                <strong className="font-bold">혼인세액공제 50만원</strong>
                <span className="block text-[11px] text-ink-500">2024~2026년 혼인신고, 생애 1회</span>
              </span>
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-extrabold text-ink-900">4대보험료 (근로자 부담)</h2>
          <div className="mt-3">
            <Segmented
              legend="입력 방식"
              value={input.insuranceMode}
              onChange={(value) => set("insuranceMode", value)}
              options={[
                { id: "auto", label: "총급여로 자동 추정" },
                { id: "manual", label: "직접 입력" },
              ]}
            />
          </div>
          {input.insuranceMode === "auto" ? (
            <p className="mt-3 rounded-xl bg-ink-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-ink-500">
              {input.taxYear === 2026
                ? "2026년 요율(국민연금 4.75%, 건강·장기요양 4.0674%, 고용 0.9%)로 계산합니다. 기준소득월액 상한 659만원을 적용하고, 비과세소득은 반영하지 않아 실제 고지액과 차이가 날 수 있습니다."
                : "2025년 요율(국민연금 4.5%, 건강·장기요양 4.0041%, 고용 0.9%)로 계산합니다. 기준소득월액 상한 637만원을 적용하고, 비과세소득은 반영하지 않아 실제 고지액과 차이가 날 수 있습니다."}
            </p>
          ) : (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <MoneyInput
                id="national-pension"
                label="국민연금 (연)"
                hint="급여명세서의 국민연금 본인부담 × 12"
                value={input.nationalPension}
                onChange={(value) => set("nationalPension", value)}
              />
              <MoneyInput
                id="health-insurance"
                label="건강·장기요양·고용보험 (연)"
                hint="세 항목 본인부담을 합산"
                value={input.healthInsurance}
                onChange={(value) => set("healthInsurance", value)}
              />
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-extrabold text-ink-900">신용카드 등 사용액 (연간)</h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-500">
            총급여의 25%를 넘는 금액부터 공제됩니다. 신용카드 15%, 체크·현금영수증 30%, 전통시장·대중교통 40%.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <MoneyInput
              id="credit-card"
              label="신용카드"
              value={input.creditCard}
              onChange={(value) => set("creditCard", value)}
            />
            <MoneyInput
              id="debit-card"
              label="체크카드·현금영수증"
              value={input.debitCard}
              onChange={(value) => set("debitCard", value)}
            />
            <MoneyInput
              id="traditional"
              label="전통시장"
              value={input.traditionalMarket}
              onChange={(value) => set("traditionalMarket", value)}
            />
            <MoneyInput
              id="transport"
              label="대중교통"
              value={input.publicTransport}
              onChange={(value) => set("publicTransport", value)}
            />
            <MoneyInput
              id="culture"
              label="도서·공연·수영장 등 문화체육"
              hint="총급여 7,000만원 이하만 30%"
              value={input.culture}
              onChange={(value) => set("culture", value)}
            />
            <CountInput
              id="card-children"
              label="20세 이하 자녀 수 (카드 한도)"
              hint="어린 자녀 포함. 0이면 자녀세액공제 대상 수로 계산"
              value={input.cardChildren}
              onChange={(value) => set("cardChildren", value)}
            />
          </div>
        </div>

        <details open className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <summary className="cursor-pointer text-base font-extrabold text-ink-900">
            연금·보험·의료비·교육비·기부금·월세 <span className="text-[12px] font-semibold text-ink-500">(선택 입력)</span>
          </summary>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <MoneyInput
              id="pension-savings"
              label="연금저축 납입액"
              hint="한도 600만원"
              value={input.pensionSavings}
              onChange={(value) => set("pensionSavings", value)}
              placeholder="6,000,000"
            />
            <MoneyInput
              id="irp"
              label="IRP·DC 추가 납입액"
              hint="연금저축과 합산 900만원 한도"
              value={input.retirementPension}
              onChange={(value) => set("retirementPension", value)}
            />
            <MoneyInput
              id="protection"
              label="보장성보험료"
              hint="한도 100만원, 12%"
              value={input.protectionInsurance}
              onChange={(value) => set("protectionInsurance", value)}
            />
            <MoneyInput
              id="medical-general"
              label="일반 의료비"
              hint="연 700만원 한도, 15%"
              value={input.medicalGeneral}
              onChange={(value) => set("medicalGeneral", value)}
            />
            <MoneyInput
              id="medical-unlimited"
              label="본인·6세 이하·65세 이상·장애인 의료비"
              hint="한도 없음, 15%"
              value={input.medicalUnlimited}
              onChange={(value) => set("medicalUnlimited", value)}
            />
            <MoneyInput
              id="medical-infertility"
              label="난임시술비"
              hint="30% 공제"
              value={input.medicalInfertility}
              onChange={(value) => set("medicalInfertility", value)}
            />
            <MoneyInput
              id="medical-premature"
              label="미숙아·선천성이상아 의료비"
              hint="20% 공제"
              value={input.medicalPremature}
              onChange={(value) => set("medicalPremature", value)}
            />
            <MoneyInput
              id="education-self"
              label="본인 교육비"
              hint="전액 공제"
              value={input.educationSelf}
              onChange={(value) => set("educationSelf", value)}
            />
            <MoneyInput
              id="donation"
              label="기부금 (특례·일반)"
              hint="1,000만원 이하 15%, 초과 30%"
              value={input.donation}
              onChange={(value) => set("donation", value)}
            />
          </div>

          <div className="mt-4 rounded-xl border border-ink-100 bg-ink-50/50 p-3">
            <p className="text-[12px] font-bold text-ink-700">교육비 (자녀)</p>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <CountInput
                id="school-children"
                label="초·중·고 자녀 수"
                hint="1명당 300만원 한도"
                value={input.schoolChildren}
                onChange={(value) => set("schoolChildren", value)}
              />
              <MoneyInput
                id="school-education"
                label="초·중·고 교육비 합계"
                value={input.schoolEducation}
                onChange={(value) => set("schoolEducation", value)}
              />
              <CountInput
                id="college-children"
                label="대학생 자녀 수"
                hint="1명당 900만원 한도"
                value={input.collegeChildren}
                onChange={(value) => set("collegeChildren", value)}
              />
              <MoneyInput
                id="college-education"
                label="대학 교육비 합계"
                value={input.collegeEducation}
                onChange={(value) => set("collegeEducation", value)}
              />
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <MoneyInput
              id="monthly-rent"
              label="연간 월세액"
              hint="연 1,000만원 한도. 월세 × 12"
              value={input.monthlyRent}
              onChange={(value) => set("monthlyRent", value)}
            />
            <label className="mt-1 flex cursor-pointer items-start gap-2 rounded-xl border border-ink-200 bg-ink-50/60 px-3 py-2.5 sm:mt-6">
              <input
                type="checkbox"
                checked={input.rentEligible}
                onChange={(event) => set("rentEligible", event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-emerald-600"
              />
              <span className="text-[11.5px] leading-relaxed text-ink-700">
                <strong className="font-bold">월세 공제 요건 충족</strong>
                <span className="block text-[10.5px] text-ink-500">
                  무주택 세대주, 전입신고, 국민주택규모(85㎡) 또는 기준시가 4억원 이하
                </span>
              </span>
            </label>
          </div>
        </details>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-extrabold text-ink-900">기타 소득공제·기납부세액</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <MoneyInput
              id="other-deduction"
              label="주택자금 등 기타 소득공제"
              hint="전세자금대출 원리금·주택마련저축 등. 요건은 직접 확인"
              value={input.otherDeduction}
              onChange={(value) => set("otherDeduction", value)}
            />
            <div>
              <Segmented
                legend="기납부세액"
                value={input.prepaidMode}
                onChange={(value) => set("prepaidMode", value)}
                options={[
                  { id: "auto", label: "자동 추정" },
                  { id: "manual", label: "직접 입력" },
                ]}
              />
            </div>
          </div>
          {input.prepaidMode === "manual" ? (
            <div className="mt-3">
              <MoneyInput
                id="prepaid-tax"
                label="기납부세액 (소득세+지방소득세)"
                hint="원천징수영수증의 기납부세액 합계"
                value={input.prepaidTax}
                onChange={(value) => set("prepaidTax", value)}
              />
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-ink-50 px-3 py-2.5 text-[11.5px] leading-relaxed text-ink-500">
              근로소득공제·인적공제·4대보험료만 반영해 추정합니다. 실제 원천징수는 간이세액표와 선택한 원천징수
              비율(80·100·120%)에 따라 달라집니다.
            </p>
          )}
        </div>
      </div>

      {/* ── 결과 ── */}
      <div className="space-y-4 lg:sticky lg:top-20">
        <div className="rounded-2xl border border-brand-200 bg-gradient-to-b from-brand-50 to-white p-6 shadow-sm">
          <p className="text-[12px] font-bold uppercase tracking-wider text-brand-700">{headline}</p>
          <p
            className={`mt-2 text-4xl font-extrabold tabular-nums tracking-tight ${
              result.additionalPayment > 0 ? "text-rose-600" : "text-ink-900"
            }`}
          >
            {new Intl.NumberFormat("ko-KR").format(Math.round(settlementAmount))}
            <span className="ml-1 text-xl font-bold text-ink-700">원</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white">
              {result.taxYear}년 귀속
            </span>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-700 ring-1 ring-ink-200">
              실효세율 {pct(result.effectiveRate)}
            </span>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-700 ring-1 ring-ink-200">
              한계세율 {pct(result.marginalRate)}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-brand-200/70 pt-4 text-[12px]">
            <div>
              <dt className="text-ink-500">결정세액 (소득세+지방)</dt>
              <dd className="mt-0.5 font-bold text-ink-900">{won(result.totalTax)}</dd>
            </div>
            <div>
              <dt className="text-ink-500">기납부세액</dt>
              <dd className="mt-0.5 font-bold text-ink-900">
                {won(result.prepaid)}
                <span className="ml-1 text-[10.5px] font-semibold text-ink-500">
                  {result.prepaidEstimated ? "추정" : "입력"}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-ink-500">산출세액</dt>
              <dd className="mt-0.5 font-bold text-ink-900">{won(result.calculatedTax)}</dd>
            </div>
            <div>
              <dt className="text-ink-500">세액공제 합계</dt>
              <dd className="mt-0.5 font-bold text-ink-900">{won(result.credits.total)}</dd>
            </div>
          </dl>

          {result.additionalPayment > 0 && (
            <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-[12px] font-semibold leading-relaxed text-rose-700">
              결정세액이 기납부세액보다 많아 차액을 더 내야 합니다. 공제 누락이 없는지 간소화 자료로 확인해 보세요.
            </p>
          )}
          {result.refund > 0 && (
            <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-[12px] font-semibold leading-relaxed text-brand-800">
              {result.taxYear + 1}년 2월 연말정산에서 돌려받을 것으로 보이는 금액입니다. 회사 제출 서류와 간소화 자료에
              따라 달라질 수 있습니다.
            </p>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-sm">
          <div className="border-b border-ink-100 px-4 py-3">
            <h3 className="text-[13px] font-extrabold text-ink-900">단계별 세액 산출</h3>
          </div>
          <div className="divide-y divide-ink-100">
            <StepRow label="총급여액" value={result.grossSalary} />
            <StepRow label="근로소득공제" value={result.earnedIncomeDeduction} sign="−" note={result.earnedIncomeLabel} />
            <StepRow label="근로소득금액" value={result.earnedIncome} emphasis />
            <StepRow
              label="인적공제"
              value={result.personal.total}
              sign="−"
              note={`본인 150만 + 부양가족 ${won(result.personal.dependents)} + 경로 ${won(result.personal.senior)} + 장애 ${won(result.personal.disabled)}`}
            />
            <StepRow label="국민연금보험료" value={result.nationalPension} sign="−" note="전액 소득공제" />
            <StepRow label="건강·장기요양·고용보험료" value={result.healthInsurance} sign="−" note="전액 소득공제" />
            <StepRow
              label="신용카드 등 소득공제"
              value={result.card.deduction}
              sign="−"
              note={`공제가능 ${won(result.card.eligible)} · 기본한도 ${result.card.baseLimitLabel}`}
            />
            {result.otherDeduction > 0 && (
              <StepRow label="주택자금 등 기타 소득공제" value={result.otherDeduction} sign="−" />
            )}
            {result.aggregateOver > 0 && (
              <StepRow label="소득공제 종합한도 초과액" value={result.aggregateOver} sign="+" note="한도 2,500만원" />
            )}
            <StepRow label="과세표준" value={result.taxableBase} emphasis />
            <StepRow label={`산출세액 (${result.taxRateLabel})`} value={result.calculatedTax} note="과세표준 × 세율 − 누진공제" emphasis />
            <StepRow label="세액공제 합계" value={result.credits.total} sign="−" />
            <StepRow label="결정세액 (소득세)" value={result.determinedIncomeTax} emphasis />
            <StepRow label="지방소득세 (10%)" value={result.localIncomeTax} sign="+" />
            <StepRow label="총 납부세액" value={result.totalTax} emphasis />
            <StepRow label="기납부세액" value={result.prepaid} sign="−" note={result.prepaidEstimated ? "자동 추정" : "직접 입력"} />
            <StepRow
              label={result.additionalPayment > 0 ? "추가 납부액" : "환급액"}
              value={settlementAmount}
              emphasis
            />
          </div>
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-[13px] font-extrabold text-ink-900">신용카드 등 공제 계산</h3>
          <dl className="mt-3 space-y-1.5 text-[12px]">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">사용액 합계</dt>
              <dd className="font-bold tabular-nums text-ink-900">{won(result.card.used)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">최저사용금액 (총급여 25%)</dt>
              <dd className="font-bold tabular-nums text-ink-900">{won(result.card.threshold)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">공제가능금액</dt>
              <dd className="font-bold tabular-nums text-ink-900">{won(result.card.eligible)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">기본공제 적용액 (한도 {won(result.card.baseLimit)})</dt>
              <dd className="font-bold tabular-nums text-ink-900">{won(result.card.base)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">추가한도 (전통시장·대중교통 등)</dt>
              <dd className="font-bold tabular-nums text-ink-900">
                {won(result.card.additional)}
                <span className="ml-1 text-[10.5px] font-semibold text-ink-500">/ {won(result.card.additionalLimit)}</span>
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-ink-100 pt-1.5">
              <dt className="font-bold text-ink-900">공제액</dt>
              <dd className="font-extrabold tabular-nums text-brand-700">{won(result.card.deduction)}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-[13px] font-extrabold text-ink-900">세액공제 내역</h3>
          <ul className="mt-3 space-y-2">
            {creditRows.map((row) => (
              <li key={row.key} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-ink-700">{CREDIT_LABEL[row.key]}</p>
                  {row.note && <p className="mt-0.5 text-[10.5px] leading-snug text-ink-500">{row.note}</p>}
                </div>
                <p className="shrink-0 text-[12px] font-bold tabular-nums text-ink-900">{won(row.amount)}</p>
              </li>
            ))}
            <li className="flex items-start justify-between gap-3 border-t border-ink-100 pt-2">
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-ink-700">
                  {c.usedStandard ? "표준세액공제" : "특별세액공제·월세 (표준 13만원 대체)"}
                </p>
                <p className="mt-0.5 text-[10.5px] leading-snug text-ink-500">
                  {c.usedStandard
                    ? "특별세액공제 합계가 13만원보다 적어 표준세액공제를 적용"
                    : `보장성보험·의료비·교육비·기부금·월세 합계 ${won(c.specialTotal)}`}
                </p>
              </div>
              <p className="shrink-0 text-[12px] font-bold tabular-nums text-ink-900">{won(c.appliedSpecialOrStandard)}</p>
            </li>
            <li className="flex items-center justify-between gap-3 border-t border-ink-100 pt-2">
              <p className="text-[12.5px] font-extrabold text-ink-900">합계</p>
              <p className="text-[13px] font-extrabold tabular-nums text-brand-700">{won(c.total)}</p>
            </li>
          </ul>
          {c.cappedByCalculatedTax && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11.5px] leading-relaxed text-amber-700">
              세액공제 합계가 산출세액보다 커서 산출세액까지만 반영했습니다. 결정세액은 0원입니다.
            </p>
          )}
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

        <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-[13px] font-extrabold text-ink-900">이 계산기가 반영하는 항목</h3>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-700">
            근로소득공제 · 인적공제(기본·경로·장애) · 국민연금 · 건강·장기요양·고용보험 · 신용카드 등 소득공제 ·
            주택자금(직접 입력) · 연금계좌 · 보장성보험 · 의료비(일반·본인·난임·미숙아) · 교육비 · 기부금 · 월세 ·
            표준세액공제 비교 · 근로소득세액공제 · 자녀세액공제 · 출산·입양 · 혼인세액공제 · 지방소득세
          </p>
          <h3 className="mt-4 text-[13px] font-extrabold text-ink-900">간소화·제외 항목</h3>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
            보험료·의료비·교육비·기부금·연금계좌·월세 등은 홈택스 간소화 서비스 자료로 자동 채워지므로, 1월 개통 후
            실제 금액으로 다시 확인하세요. 이 계산기는 세액감면(중소기업 취업자·연구인력 등) · 주택마련저축 ·
            장기주택저당차입금 이자 · 정치자금·고향사랑기부금 · 부녀자·한부모 공제 · ISA 전환 추가한도 · 비과세소득 ·
            중도 입·퇴사 · 종교인소득 · 사업소득을 반영하지 않습니다.
          </p>
        </div>
      </div>
    </div>
  );
}
