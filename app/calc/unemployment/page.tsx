import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import CopyLinkButton from "@/components/CopyLinkButton";
import UnemploymentCalculator from "@/components/UnemploymentCalculator";
import { absoluteUrl, site } from "@/lib/site";
import { getPostsBySlugs } from "@/lib/posts";
import { getCalculator } from "@/lib/calculators";
import { PostCard } from "@/components/Cards";
import { INSURED_BANDS, limitTable } from "@/lib/unemployment";

const TITLE = "실업급여(구직급여) 계산기 — 2026·2027 이직일 기준";
const DESCRIPTION =
  "2026~2027년 이직일 기준 실업급여(구직급여)를 계산합니다. 이직일·나이·1일 소정근로시간·피보험기간·퇴직 전 3개월 임금을 넣으면 하한(2027년 68,480원)과 상한(2027년 70,568원), 소정급여일수 120~270일, 조기재취업수당까지 보여 드립니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/calc/unemployment" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: absoluteUrl("/calc/unemployment"), type: "website" },
};

const faqs = [
  {
    q: "2026년 이직과 2027년 이직은 얼마나 다른가요?",
    a: "2026년 이직자는 하루 66,048원(최저임금 10,320원 × 8시간 × 80%)에서 68,100원(기초일액 상한 113,500원 × 60%) 사이입니다. 2027년 1월 1일 이후 이직자는 하한 68,480원(최저임금 10,700원 × 8시간 × 80%), 상한 70,568원(기초일액 상한 117,614원 × 60%)입니다. 2027년 상한은 고용보험법 시행령 제68조① 개정(대통령령 제37052호, 2026-12-31 공포, 2027-01-01 시행)으로 확정됐습니다.",
  },
  {
    q: "2027년 상한 70,568원은 확정된 금액인가요?",
    a: "네. 2026년 12월 31일 공포된 고용보험법 시행령 제68조①(대통령령 제37052호, 2027-01-01 시행)이 기초일액 상한을 이직일 당시 최저임금 시간급 × 8시간 × 1.374로 정했습니다. 2027년 최저임금 10,700원을 넣으면 10,700 × 8 × 1.374 = 117,614.4원이고, 원 미만을 절사한 117,614원의 60%가 1일 상한 70,568원(70,568.4원)입니다. 같은 시행령 부칙 제2조에 따라 2026년 12월 31일까지 이직한 사람은 종전 상한 68,100원이 그대로 적용됩니다.",
  },
  {
    q: "임금이 높으면 2027년에도 똑같이 70,568원인가요?",
    a: "네. 기초일액이 상한 117,614원을 넘으면 117,614원으로 잘라 60%를 곱하므로 1일 70,568원이 천장입니다. 반대로 60% 계산값이 하한 68,480원보다 낮으면 하한을 지급합니다(제46조②). 그래서 2027년 8시간 근무자는 임금 수준과 관계없이 하루 68,480원에서 70,568원 사이를 받습니다.",
  },
  {
    q: "단시간(알바) 근로자는 하한과 상한이 어떻게 달라지나요?",
    a: "하한은 이직 전 1일 소정근로시간에 비례합니다. 2027년 기준 4시간 34,240원, 5시간 42,800원, 6시간 51,360원, 7시간 59,920원, 8시간 68,480원입니다. 반면 상한은 근로시간과 관계없이 1일 70,568원(2026년 68,100원)까지 받을 수 있습니다.",
  },
  {
    q: "기초일액에 상여금과 연차수당도 들어가나요?",
    a: "이직 전 3개월 동안 지급된 임금이면 상여금·연차수당도 포함됩니다. 반대로 비과세 식대처럼 보수에서 빠지는 항목은 제외합니다. 3개월 평균임금이 통상임금보다 낮으면 통상임금(월 통상임금 × 8 ÷ 209)을 기초일액으로 씁니다(제45조① 단서).",
  },
  {
    q: "소정급여일수는 어떻게 정해지나요?",
    a: "이직일 현재 만 나이(50세 이상 또는 장애인 여부)와 고용보험 피보험기간으로 정해집니다. 1년 미만은 120일로 같고, 1년 이상 3년 미만은 150일(50세 이상·장애인 180일), 3~5년 180일(210일), 5~10년 210일(240일), 10년 이상 240일(270일)입니다.",
  },
  {
    q: "실업급여 주 6일 지급이나 2028년 변경도 반영됐나요?",
    a: "주 6일 지급은 고용보험법 개정안(국회 심의 중)이라 확정되지 않아 계산에 넣지 않았습니다. 통과 전까지는 현행대로 주 7일 기준입니다. 2028년 1월 1일 이후 이직자부터는 기초일액을 이직 전 3개월이 아니라 이직 전 1년간 보수로 계산하도록 법이 바뀌었습니다(법률 제21473호). 이 계산기는 2025~2027년 이직일만 지원합니다.",
  },
  {
    q: "실업급여에 세금이 떼이나요?",
    a: "아니요. 실업급여(구직급여)는 소득세법상 비과세소득이라 원천징수도 없고 연말정산에도 적지 않습니다. 다만 실업인정을 받으려면 대기기간 7일(건설일용근로자 제외)이 지나야 하고, 지정된 실업인정일마다 재취업활동을 신고해야 합니다.",
  },
  {
    q: "조기재취업수당은 얼마나 받나요?",
    a: "실업 신고일부터 14일이 지난 뒤 재취업하고, 재취업한 날의 전날 기준 소정급여일수의 1/2 이상이 남아 있으면 남은 구직급여일수의 1/2을 일시금으로 받습니다. 2026년 11월 1일 이후 수급자격을 인정 신청한 사람은 재취업한 직장의 월 임금이 300만원 이상이면 제외됩니다(고시 제2026-71호). 청구는 재취업한 날부터 12개월이 지난 뒤에 합니다.",
  },
  {
    q: "계산 결과와 실제 지급액이 다를 수 있나요?",
    a: "네. 이 계산기는 공개된 법령·고시와 입력값으로 계산한 모의 결과입니다. 실제 수급자격과 금액은 이직확인서에 적힌 1일 소정근로시간·임금, 피보험단위기간, 고용센터의 결정에 따라 달라집니다. 신청 전 고용24 모의계산이나 관할 고용센터(1350)에서 최종 확인하세요.",
  },
];

export default function UnemploymentPage() {
  const posts = getPostsBySlugs(getCalculator("unemployment")?.relatedPosts ?? []);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: TITLE,
      url: absoluteUrl("/calc/unemployment"),
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      inLanguage: "ko",
      description: DESCRIPTION,
      offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
      publisher: { "@type": "Organization", name: site.name, url: site.siteUrl },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: site.siteUrl },
        { "@type": "ListItem", position: 2, name: "계산기", item: absoluteUrl("/calc") },
        { "@type": "ListItem", position: 3, name: "실업급여 계산기", item: absoluteUrl("/calc/unemployment") },
      ],
    },
  ];

  const table2026 = limitTable(2026);
  const table2027 = limitTable(2027);

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="text-[12px] font-medium text-ink-500">
        <Link href="/" className="hover:text-brand-700">
          홈
        </Link>
        <span className="mx-1.5">/</span>
        <Link href="/calc" className="hover:text-brand-700">
          계산기
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-700">실업급여 계산기</span>
      </nav>

      <header className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brand-600/10 px-2.5 py-1 text-[11px] font-bold text-brand-700">
            실업급여 · 구직급여
          </span>
          <span className="text-[11px] font-medium text-ink-500">기준일 2027.01.01 · 제도 변경 시 갱신</span>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 ring-1 ring-brand-200">
            2027년 상한 확정 (대통령령 제37052호)
          </span>
          <CopyLinkButton className="ml-auto" />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-3xl">
          실업급여(구직급여) 계산기
        </h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          이직일·나이·1일 소정근로시간·피보험기간·퇴직 전 3개월 임금을 넣으면{" "}
          <strong className="font-semibold text-ink-900">하루 구직급여</strong>와{" "}
          <strong className="font-semibold text-ink-900">소정급여일수에 따른 총 수급액</strong>, 조기재취업수당까지 계산합니다.
          이직일이 2026년 12월 31일까지면 2026년 기준(66,048~68,100원), 2027년 1월 1일 이후면 2027년 기준(68,480~70,568원)이
          자동으로 적용됩니다.
        </p>
      </header>

      <div className="mt-6">
        <UnemploymentCalculator />
      </div>

      <AdSlot label="광고" />

      {/* 요약 표 */}
      <section className="mt-4">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">연도별 1일 상·하한 한눈에 보기</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-ink-200">
          <table className="w-full min-w-[520px] text-[13px]">
            <caption className="sr-only">이직일 기준 실업급여 1일 하한·상한(8시간 기준)</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">이직일</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">최저임금(시간급)</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">1일 하한(8시간)</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">1일 상한</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {[
                ["2025년 12월 31일 이전 (2025 기준)", "10,030원", "64,192원", "66,000원"],
                ["2026년 1월 1일~12월 31일", "10,320원", "66,048원", "68,100원"],
                ["2027년 1월 1일 이후", "10,700원", "68,480원", "70,568원"],
              ].map(([when, wage, floor, cap]) => (
                <tr key={when}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">
                    {when}
                  </th>
                  <td className="px-4 py-2.5 tabular-nums text-ink-700">{wage}</td>
                  <td className="px-4 py-2.5 tabular-nums font-semibold text-ink-900">{floor}</td>
                  <td className="px-4 py-2.5 tabular-nums text-brand-700">{cap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          2027년 상·하한은 모두 확정됐습니다. 하한 68,480원은 고용노동부 고시 제2026-60호(최저임금 10,700원), 상한
          70,568원은 고용보험법 시행령 제68조①(대통령령 제37052호, 2026-12-31 공포, 2027-01-01 시행)에 따른 값으로
          기초일액 상한은 10,700원 × 8시간 × 1.374 = 117,614.4원(원 미만 절사 117,614원)입니다. 시행령 부칙 제2조에 따라
          2026년 12월 31일까지 이직한 사람은 종전 상한 68,100원을 적용합니다.
        </p>
      </section>

      {/* 시간제 하한 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">단시간 근로자 하한액 (1일 소정근로시간 비례)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-ink-200">
            <table className="w-full text-[13px]">
              <caption className="sr-only">2026년 소정근로시간별 하한액</caption>
              <thead className="bg-ink-50 text-[12px] text-ink-700">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-left font-bold">2026년 이직</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-bold">1일 하한</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 bg-white">
                {table2026.map((row) => (
                  <tr key={row.hours}>
                    <th scope="row" className="px-4 py-2 text-left font-semibold text-ink-900">
                      {row.hours}시간
                    </th>
                    <td className="px-4 py-2 text-right tabular-nums text-ink-700">
                      {new Intl.NumberFormat("ko-KR").format(row.floor)}원
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-hidden rounded-2xl border border-ink-200">
            <table className="w-full text-[13px]">
              <caption className="sr-only">2027년 소정근로시간별 하한액</caption>
              <thead className="bg-ink-50 text-[12px] text-ink-700">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-left font-bold">2027년 이직</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-bold">1일 하한</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 bg-white">
                {table2027.map((row) => (
                  <tr key={row.hours}>
                    <th scope="row" className="px-4 py-2 text-left font-semibold text-ink-900">
                      {row.hours}시간
                    </th>
                    <td className="px-4 py-2 text-right tabular-nums text-brand-700">
                      {new Intl.NumberFormat("ko-KR").format(row.floor)}원
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          하한액은 1일 소정근로시간에 비례하지만 상한액(1일 70,568원, 2026년 68,100원)은 근로시간과 관계없이 같습니다.
        </p>
      </section>

      {/* 계산 방식 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">구직급여는 이렇게 계산됩니다</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "① 기초일액",
              formula: "이직 전 3개월 임금 총액 ÷ 역일수(89~92일)",
              body: "3개월 평균임금이 통상임금보다 낮으면 통상임금을 기초일액으로 씁니다(제45조① 단서).",
            },
            {
              title: "② 상한 컷",
              formula: "min(기초일액, 기초일액 상한)",
              body: "2026년은 113,500원, 2027년은 최저임금 10,700원 × 8시간 × 1.374 = 117,614원(대통령령 제37052호)입니다.",
            },
            {
              title: "③ 60%와 하한",
              formula: "max(기초일액 × 60%, 최저임금 × 시간 × 80%)",
              body: "60% 계산값이 하한보다 낮으면 하한을 지급합니다(제46조②).",
            },
            {
              title: "④ 총 수급액",
              formula: "1일 지급액 × 소정급여일수(120~270일)",
              body: "이직일 기준 만 나이(50세 이상·장애인 여부)와 피보험기간으로 일수가 정해집니다.",
            },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl border border-ink-200/80 bg-white p-5">
              <h3 className="text-[14px] font-extrabold text-ink-900">{card.title}</h3>
              <p className="mt-2 rounded-lg bg-ink-50 px-3 py-2 text-[11.5px] font-semibold tabular-nums leading-relaxed text-ink-700">
                {card.formula}
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-500">{card.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 rounded-xl bg-brand-50 px-4 py-3 text-[13px] leading-relaxed text-brand-900">
          <strong className="font-bold">2027년 1월 1일 이후 이직</strong>하면 하한 68,480원, 상한 70,568원이 적용됩니다. 상한은
          최저임금에 연동되는 시행령 개정(대통령령 제37052호)으로 확정돼 2026년 68,100원보다 2,468원 올라갔고, 하한보다
          2,088원 높습니다. 2026년 12월 31일까지 이직한 사람은 종전 상한 68,100원을 그대로 적용합니다(부칙 제2조).
        </p>
      </section>

      {/* 소정급여일수 표 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">소정급여일수 표 (고용보험법 별표 1)</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-ink-200">
          <table className="w-full min-w-[440px] text-[13px]">
            <caption className="sr-only">피보험기간과 연령에 따른 소정급여일수</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">피보험기간</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">50세 미만</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">50세 이상·장애인</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {INSURED_BANDS.map((band) => (
                <tr key={band.id}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">
                    {band.label}
                  </th>
                  <td className="px-4 py-2.5 tabular-nums text-ink-700">{band.under50}일</td>
                  <td className="px-4 py-2.5 tabular-nums text-brand-700">{band.over50}일</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          수급기간은 이직일 다음 날부터 12개월이고, 실업 신고일부터 7일(대기기간)은 지급되지 않습니다. 실업급여는 비과세 소득입니다.
        </p>
      </section>

      {/* 계산 예시 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">계산 예시 — 이직일·근로시간·조기재취업</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
          이직일 기준 만 35세, 피보험기간 4년(소정급여일수 180일), 1일 소정근로시간 8시간인 경우입니다. 2026-12-31과
          2027-01-01 모두 직전 3개월 역일수는 92일입니다.
        </p>

        <div className="mt-4 space-y-4">
          <div className="rounded-2xl border border-ink-200/80 bg-white p-5">
            <h3 className="text-[14px] font-extrabold text-ink-900">① 2026-12-31 이직 vs 2027-01-01 이직</h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full text-[11px] sm:text-[13px]">
                <caption className="sr-only">이직일과 월 평균임금에 따른 1일 지급액·180일 총액 비교(단위: 원)</caption>
                <thead className="bg-ink-50 text-[10.5px] text-ink-700 sm:text-[12px]">
                  <tr>
                    <th scope="col" className="px-1.5 py-2.5 text-left font-bold sm:px-3">
                      구분
                    </th>
                    <th scope="col" className="px-1.5 py-2.5 text-right font-bold sm:px-3">
                      2026-12-31 이직
                    </th>
                    <th scope="col" className="px-1.5 py-2.5 text-right font-bold text-brand-700 sm:px-3">
                      2027-01-01 이직 (확정)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ["1일 지급액 (월 300만원)", "66,048", "68,480"],
                    ["180일 총액 (월 300만원)", "11,888,640", "12,326,400"],
                    ["1일 지급액 (월 400만원)", "68,100", "70,568"],
                    ["180일 총액 (월 400만원)", "12,258,000", "12,702,240"],
                  ].map(([label, y2026, y2027], index) => (
                    <tr key={label} className={index === 2 || index === 3 ? "bg-brand-50/40" : ""}>
                      <th scope="row" className="px-1.5 py-2 text-left font-semibold text-ink-900 sm:px-3">
                        {label}
                      </th>
                      <td className="px-1.5 py-2 text-right tabular-nums text-ink-700 sm:px-3">{y2026}</td>
                      <td className="px-1.5 py-2 text-right tabular-nums font-semibold text-brand-700 sm:px-3">{y2027}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="mt-2 space-y-1.5 text-[12px] leading-relaxed text-ink-500">
              <li>
                · 월 300만원(3개월 900만원)이면 기초일액 97,826원의 60%가 58,696원이라 어느 기준에서도 하한이 적용됩니다.
                2026년 66,048원에서 2027년 68,480원으로 하루 2,432원, 180일이면 437,760원 늘어납니다.
              </li>
              <li>
                · 월 400만원(3개월 1,200만원)이면 기초일액 130,435원입니다. 2026년에는 상한 113,500원 × 60% = 68,100원,
                2027년에는 상한 117,614원 × 60% = 70,568원으로 하루 2,468원, 180일이면 444,240원 늘어납니다.
              </li>
              <li>
                · 2027년 상한 117,614원은 10,700원 × 8시간 × 1.374 = 117,614.4원을 원 미만 절사한 값이고(시행령 제68조①,
                대통령령 제37052호), 1일 상한은 117,614원 × 60% = 70,568원입니다.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-ink-200/80 bg-white p-5">
            <h3 className="text-[14px] font-extrabold text-ink-900">
              ② 단시간(6시간) 근로자 — 2027-01-01 이직 · 소정급여일수 180일
            </h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full text-[12px] sm:text-[13px]">
                <caption className="sr-only">2027년 6시간 근로자 월 평균임금별 1일 지급액·180일 총액</caption>
                <thead className="bg-ink-50 text-[11.5px] text-ink-700">
                  <tr>
                    <th scope="col" className="px-2.5 py-2.5 text-left font-bold sm:px-4">
                      월 평균임금 (3개월)
                    </th>
                    <th scope="col" className="px-2.5 py-2.5 text-right font-bold sm:px-4">
                      1일 지급액
                    </th>
                    <th scope="col" className="px-2.5 py-2.5 text-right font-bold sm:px-4">
                      180일 총액
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ["월 150만원 (450만원)", "51,360원 (하한)", "9,244,800원"],
                    ["월 300만원 (900만원)", "58,696원 (60%)", "10,565,280원"],
                  ].map(([wage, daily, total]) => (
                    <tr key={wage}>
                      <th scope="row" className="px-2.5 py-2 text-left font-semibold text-ink-900 sm:px-4">
                        {wage}
                      </th>
                      <td className="px-2.5 py-2 text-right tabular-nums font-semibold text-ink-900 sm:px-4">
                        {daily}
                      </td>
                      <td className="px-2.5 py-2 text-right tabular-nums text-brand-700 sm:px-4">{total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
              하한은 1일 소정근로시간에 비례해 2027년 6시간 51,360원(2026년 49,536원)이고, 상한은 근로시간과 관계없이 8시간과
              같습니다. 60% 계산값이 하한을 넘으면 6시간 근로자도 60% 금액을 받습니다.
            </p>
          </div>

          <div className="rounded-2xl border border-ink-200/80 bg-white p-5">
            <h3 className="text-[14px] font-extrabold text-ink-900">
              ③ 조기재취업수당 — 2027-01-01 이직 · 8시간 · 1일 68,480원
            </h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full text-[11px] sm:text-[13px]">
                <caption className="sr-only">소정급여일수 180일·1일 68,480원 기준 조기재취업수당 예시</caption>
                <thead className="bg-ink-50 text-[10.5px] text-ink-700 sm:text-[12px]">
                  <tr>
                    <th scope="col" className="px-1.5 py-2.5 text-left font-bold sm:px-4">
                      사례
                    </th>
                    <th scope="col" className="px-1.5 py-2.5 text-left font-bold sm:px-4">
                      판정
                    </th>
                    <th scope="col" className="px-1.5 py-2.5 text-right font-bold sm:px-4">
                      지급액
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ["80일 수령 후(100일 남음) · 월 280만원 재취업", "대상 (100일 ≥ 90일)", "3,424,000원"],
                    ["80일 수령 후(100일 남음) · 월 300만원 재취업", "월 임금 300만원 이상 → 제외", "0원"],
                    ["91일 수령 후(89일 남음) · 월 280만원 재취업", "90일 미만 → 대상 아님", "0원"],
                  ].map(([example, verdict, amount], index) => (
                    <tr key={example} className={index === 0 ? "bg-brand-50/60" : ""}>
                      <th scope="row" className="px-1.5 py-2 text-left font-semibold text-ink-900 sm:px-4">
                        {example}
                      </th>
                      <td className="px-1.5 py-2 text-ink-700 sm:px-4">{verdict}</td>
                      <td
                        className={`px-1.5 py-2 text-right tabular-nums sm:px-4 ${
                          index === 0 ? "font-extrabold text-brand-700" : "text-ink-500"
                        }`}
                      >
                        {amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
              지급액은 1일 구직급여 68,480원 × 남은 100일 × 1/2 = 3,424,000원입니다. 실업 신고일부터 14일이 지난 뒤
              재취업하고, 재취업한 날의 전날 기준 소정급여일수의 1/2 이상이 남아야 하며, 청구는 재취업한 날부터 12개월이 지난
              뒤에 합니다.
            </p>
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-900">
              <strong className="font-bold">월 임금 300만원 이상 제외 기준은 2026년 11월 1일 시행</strong>입니다. 2026-11-01
              이후 수급자격을 인정 신청한 사람이 월 임금 300만원 이상인 직장에 재취업하면 조기재취업수당에서 제외됩니다(고용노동부
              고시 제2026-71호).
            </p>
          </div>
        </div>
      </section>

      {/* 헷갈리기 쉬운 포인트 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">헷갈리기 쉬운 포인트</h2>
        <ul className="mt-4 space-y-3 rounded-2xl border border-ink-200/80 bg-white p-5 text-[13px] leading-relaxed text-ink-700">
          <li>
            <strong className="font-bold text-ink-900">기준은 퇴사일이 아니라 이직일입니다.</strong> 2026-12-31 이직과
            2027-01-01 이직은 하루 차이지만 하한이 적용되는 경우 1일 66,048원에서 68,480원으로 하루 2,432원(180일 437,760원),
            상한이 적용되는 고임금은 68,100원에서 70,568원으로 하루 2,468원(180일 444,240원) 달라집니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">주 6일 지급은 아직 법률안입니다.</strong> 국회 심의 중인 고용보험법
            개정안이라 계산에 넣지 않았고 현행 주 7일 기준입니다. 2028년 1월 1일 이후 이직자부터는 이직 전 1년 보수 기준으로
            바뀝니다(법률 제21473호).
          </li>
          <li>
            <strong className="font-bold text-ink-900">실업급여는 비과세 소득입니다.</strong> 원천징수도 없고 연말정산에도 적지
            않습니다. 다만 실업 신고일부터 7일 대기기간은 지급되지 않습니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">2027년 상한 70,568원은 확정됐습니다.</strong> 고용보험법 시행령 제68조①
            개정(대통령령 제37052호, 2026-12-31 공포, 2027-01-01 시행)으로 기초일액 상한이 최저임금 10,700원 × 8시간 × 1.374
            = 117,614원(원 미만 절사)으로 정해졌습니다. 2026년 12월 31일까지 이직한 사람은 부칙 제2조에 따라 종전 상한
            68,100원을 적용합니다.
          </li>
        </ul>
      </section>

      {/* FAQ */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">자주 묻는 질문</h2>
        <div className="mt-4 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-200 bg-white">
          {faqs.map((item) => (
            <details key={item.q} className="group px-5 py-4">
              <summary className="cursor-pointer list-none text-[14px] font-bold text-ink-900 marker:hidden">
                <span className="mr-1.5 text-brand-600">Q.</span>
                {item.q}
              </summary>
              <p className="mt-2 pl-5 text-[13px] leading-relaxed text-ink-700">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 출처 */}
      <section className="mt-10 rounded-2xl border border-ink-200/80 bg-white p-5">
        <h2 className="text-[14px] font-extrabold text-ink-900">출처와 기준</h2>
        <ul className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-ink-500">
          <li>· 고용보험법(법률 제21699호) 제45조·제46조·제48조·제49조·제50조·제58조, 별표 1</li>
          <li>
            · 고용보험법 시행령(대통령령 제37052호, 2026-12-31 공포, 2027-01-01 시행) 제68조① — 기초일액 상한을 최저임금 시간급 ×
            8시간 × 1.374로 연동(2027년 117,614.4원 → 117,614원, 1일 상한 70,568원). 부칙 제2조 — 시행 전 이직자는 종전 상한
            68,100원
          </li>
          <li>· 같은 시행령 제3조① — 고용보험 적용 제외 기준을 1개월 보수 80만원 미만으로 변경(2027-01-01 시행)</li>
          <li>· 고용보험법 시행령(대통령령 제36588호, 2026-09-18 시행) 제68조① — 2026년 기초일액 상한 113,500원(1일 68,100원)</li>
          <li>· 고용산재보험료징수법 시행령 제12조①2(대통령령 제37053호, 2026-12-31 공포, 2027-01-01 시행) — 실업급여 보험료율 2.0%(노사 각 1.0%)</li>
          <li>· 고용노동부 고시 제2026-60호(2027년 적용 최저임금 시간급 10,700원, 2026-08-05)</li>
          <li>· 고용노동부 고시 제2026-71호(조기재취업수당 지급 제외 임금액 월 300만원, 2026-11-01 시행)</li>
          <li>· 고용노동부 「고용보험 제도개편 방안」(2026-09-01), 「고용보험법 시행령」 등 소관 시행령안 6건 국무회의 의결 보도자료(2026-12-29) — 주 6일 지급은 법률 개정안으로 국회 심의 중(미확정)</li>
          <li>· 고용보험법 일부개정법률(법률 제21473호, 2026-03-17 공포) — 2028-01-01부터 이직 전 1년 보수 기준</li>
          <li>· 기준일: 2027년 1월 1일. 시행령·고시 변경 시 이 페이지와 계산기를 함께 갱신합니다.</li>
        </ul>
        <p className="mt-3 rounded-lg bg-ink-50 px-3 py-2 text-[12px] leading-relaxed text-ink-700">
          이 계산기는 참고용 모의 계산입니다. 최종 수급자격과 지급액은 이직확인서와 고용센터의 결정에 따르며, 신청 전 고용24
          모의계산이나 고용노동부 고객상담센터(1350)에서 한 번 더 확인하세요.
        </p>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          작성: {site.author} · 검수: 1차 출처 대조·파이썬 검산·단위 테스트 ·{" "}
          <Link href="/about#verification" className="font-semibold text-brand-700 hover:underline">
            작성·검수 기준
          </Link>
        </p>
      </section>

      {posts.length > 0 && (
        <section className="mt-10">
          <h2 className="text-base font-extrabold text-ink-900">함께 읽으면 좋은 글</h2>
          <div className="mt-3 grid gap-3">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} compact />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
