import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import CopyLinkButton from "@/components/CopyLinkButton";
import KPassCalculator from "@/components/KPassCalculator";
import { absoluteUrl, site } from "@/lib/site";
import { getPostsBySlugs } from "@/lib/posts";
import { getCalculator } from "@/lib/calculators";
import { PostCard } from "@/components/Cards";

const TITLE = "K-패스(모두의 카드) 월 환급액 계산기";
const DESCRIPTION =
  "2026년 기준 K-패스(모두의카드) 환급액을 계산합니다. 일반·청소년 20%, 청년·어르신·2자녀 30%, 3자녀 이상 50%, 저소득 53.3%에 시차 출퇴근 추가 환급(2026년 12월 31일 이용분까지), 일반형·플러스형 정액 환급까지 비교해 가장 유리한 금액을 보여 드립니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/calc/k-pass" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: absoluteUrl("/calc/k-pass"), type: "website" },
};

const faqs = [
  {
    q: "시차 출퇴근 추가 환급은 언제까지인가요?",
    a: "2026년 12월 31일 이용분까지 정률형 환급률에 30%포인트가 더해집니다. 2027년 운영 기간과 조건은 아직 공고 전입니다. 정액형이 더 큰 달에는 이 상향이 최종 환급액을 바꾸지 않습니다.",
  },
  {
    q: "청소년도 모두의카드를 쓸 수 있나요?",
    a: "네. 2026년 12월 1일부터 만 13세부터 18세 청소년도 이용할 수 있습니다. 정률형 20%, 정액형은 일반 국민과 같은 기준금액(수도권 일반형 6만 2,000원)이 적용되고, 선불·체크카드로만 발급됩니다.",
  },
  {
    q: "월 15회를 못 채우면 환급이 아예 없나요?",
    a: "네. 매월 1일~말일 기준 15회 이상 이용해야 환급됩니다. 다만 가입한 첫 달은 15회 미만이어도 지급됩니다. 환승은 한 번의 통행으로 묶여 1회로 계산됩니다.",
  },
  {
    q: "예전에 있던 월 60회 제한은 없어졌나요?",
    a: "2026년 모두의 카드 기준으로는 월 최대 이용 횟수 제한이 없습니다. 60회 제한이 적힌 자료는 과거 기준이니 현재 계산에 적용하지 않아도 됩니다.",
  },
  {
    q: "정률형이 유리한가요, 정액형이 유리한가요?",
    a: "매달 자동으로 비교됩니다. 기본형(정률)·일반형·플러스형 세 가지 중 환급금이 가장 큰 방식이 적용되므로, 교통비가 적으면 정률형이, 많으면 정액형이 유리한 경우가 많습니다. 이 계산기에서 세 가지를 한 번에 비교할 수 있습니다.",
  },
  {
    q: "청년·다자녀·저소득 환급률은 자동으로 적용되나요?",
    a: "아닙니다. 청년은 주민등록번호 검증으로 확인되고, 다자녀·저소득은 앱이나 누리집에서 신청해 '혜택 적용 중' 상태가 되어야 적용됩니다.",
  },
  {
    q: "계산 결과와 실제 환급액이 다를 수 있나요?",
    a: "네. 이 계산기는 공개된 기준금액과 환급률로 계산한 참고용 추정치입니다. 실제 금액은 이용 내역 검증, 지자체 추가 혜택, 카드사 처리에 따라 달라질 수 있습니다.",
  },
];

export default function KPassPage() {
  const posts = getPostsBySlugs(getCalculator("k-pass")?.relatedPosts ?? []);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: TITLE,
      url: absoluteUrl("/calc/k-pass"),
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
        { "@type": "ListItem", position: 3, name: "K-패스 환급액", item: absoluteUrl("/calc/k-pass") },
      ],
    },
  ];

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
        <span className="text-ink-700">K-패스 환급액</span>
      </nav>

      <header className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brand-600/10 px-2.5 py-1 text-[11px] font-bold text-brand-700">
            교통비 환급
          </span>
          <span className="text-[11px] font-medium text-ink-500">기준일 2026.12.20 · 매달 갱신</span>
          <CopyLinkButton className="ml-auto" />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-3xl">
          K-패스(모두의 카드) 월 환급액 계산기
        </h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          한 달 교통비를 넣으면 <strong className="font-semibold text-ink-900">기본형(정률)·일반형·플러스형(정액)</strong>을
          모두 계산해 실제로 적용될 금액을 보여 드립니다. 시차 출퇴근 시간 추가 환급(최대 +30%p)도 반영됩니다.
        </p>
      </header>

      <div className="mt-6">
        <KPassCalculator />
      </div>

      <AdSlot label="광고" />

      {/* 요약 표 */}
      <section className="mt-4">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">2026년 환급 기준 한눈에 보기</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200">
          <table className="w-full text-[13px]">
            <caption className="sr-only">2026년 K-패스(모두의 카드) 환급 기준</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">구분</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">기본형 환급률</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">시차시간 승차 시</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {[
                ["일반", "20%", "50%"],
                ["청소년(만 13~18세)", "20%", "50%"],
                ["청년(만 19~34세)", "30%", "60%"],
                ["어르신(만 65세 이상)", "30%", "60%"],
                ["2자녀", "30%", "60%"],
                ["3자녀 이상", "50%", "80%"],
                ["저소득(수급자·차상위)", "53.3%", "83.3%"],
              ].map(([label, rate, offPeak]) => (
                <tr key={label}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">{label}</th>
                  <td className="px-4 py-2.5 tabular-nums text-ink-700">{rate}</td>
                  <td className="px-4 py-2.5 tabular-nums text-brand-700">{offPeak}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          시차 출퇴근 시간은 승차 시각 기준 05:30~06:30, 09:00~10:00, 16:00~17:00, 19:00~20:00입니다. 2026년 12월 31일
          이용분까지 적용되며, 2027년 조건은 공고 전입니다.
        </p>
      </section>

      {/* 계산 방식 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">환급액은 이렇게 계산됩니다</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              title: "① 기본형 (정률)",
              formula: "이용금액 × 환급률",
              body: "내 유형의 환급률을 그대로 곱합니다. 시차시간 승차분은 환급률이 30%p 올라갑니다.",
            },
            {
              title: "② 일반형 (정액)",
              formula: "(3천원 미만 이용분 − 기준금액)",
              body: "3,000원 미만 결제분에서 지역·유형별 기준금액을 뺀 차액을 100% 돌려받습니다.",
            },
            {
              title: "③ 플러스형 (정액)",
              formula: "(전체 이용금액 − 기준금액)",
              body: "광역버스·GTX처럼 3,000원 이상 결제분까지 모두 포함해 기준금액 초과분을 돌려받습니다.",
            },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl border border-ink-200/80 bg-white p-5">
              <h3 className="text-[14px] font-extrabold text-ink-900">{card.title}</h3>
              <p className="mt-2 rounded-lg bg-ink-50 px-3 py-2 text-[12px] font-semibold tabular-nums text-ink-700">
                {card.formula}
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-500">{card.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 rounded-xl bg-brand-50 px-4 py-3 text-[13px] leading-relaxed text-brand-900">
          세 방식은 선택하는 것이 아니라 <strong className="font-bold">매달 자동으로 비교되어 가장 큰 금액</strong>이
          적용됩니다. 그래서 교통비가 적은 달은 정률형이, 많은 달은 정액형이 유리할 수 있습니다.
        </p>
      </section>

      {/* 계산 예시 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">계산 예시 — 수도권 월 이용금액별 환급액</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
          시차 출퇴근 시간 승차분이 없고, 모든 통행이 3,000원 미만 결제이며, 월 15회 이상 이용한 경우입니다.
        </p>

        <div className="mt-4 space-y-4">
          <div className="rounded-2xl border border-ink-200/80 bg-white p-5">
            <h3 className="text-[14px] font-extrabold text-ink-900">① 일반 · 월 7만원</h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full text-[12px] sm:text-[13px]">
                <caption className="sr-only">수도권 일반 월 7만원 K-패스 방식별 환급액 비교</caption>
                <thead className="bg-ink-50 text-[11.5px] text-ink-700">
                  <tr>
                    <th scope="col" className="px-2.5 py-2.5 text-left font-bold sm:px-4">
                      방식
                    </th>
                    <th scope="col" className="px-2.5 py-2.5 text-left font-bold sm:px-4">
                      계산
                    </th>
                    <th scope="col" className="px-2.5 py-2.5 text-right font-bold sm:px-4">
                      환급액
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ["기본형 (정률 20%)", "70,000 × 20%", "14,000원"],
                    ["일반형 (정액, 기준 62,000원)", "70,000 − 62,000", "8,000원"],
                    ["플러스형 (정액, 기준 100,000원)", "70,000 − 100,000", "0원"],
                  ].map(([method, formula, refund]) => (
                    <tr key={method}>
                      <th scope="row" className="px-2.5 py-2 text-left font-semibold text-ink-900 sm:px-4">
                        {method}
                      </th>
                      <td className="px-2.5 py-2 tabular-nums text-ink-700 sm:px-4">{formula}</td>
                      <td className="px-2.5 py-2 text-right tabular-nums font-semibold text-ink-900 sm:px-4">
                        {refund}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-brand-50/60">
                    <th scope="row" className="px-2.5 py-2 text-left font-bold text-ink-900 sm:px-4">
                      최종 적용
                    </th>
                    <td className="px-2.5 py-2 text-[11.5px] text-ink-500 sm:px-4">세 방식 중 가장 큰 금액</td>
                    <td className="px-2.5 py-2 text-right tabular-nums font-extrabold text-brand-700 sm:px-4">
                      기본형 14,000원
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
              월 7만원처럼 적게 쓰면 정액형 기준금액(62,000원)을 겨우 넘어 일반형 8,000원에 그치고, 기본형 14,000원이 더
              큽니다.
            </p>
          </div>

          <div className="rounded-2xl border border-ink-200/80 bg-white p-5">
            <h3 className="text-[14px] font-extrabold text-ink-900">② 청년 · 2자녀 · 월 10만원 / 12만원</h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full text-[12px] sm:text-[13px]">
                <caption className="sr-only">수도권 청년·2자녀 월 10만원·12만원 K-패스 방식별 환급액 비교</caption>
                <thead className="bg-ink-50 text-[11.5px] text-ink-700">
                  <tr>
                    <th scope="col" className="px-2.5 py-2.5 text-left font-bold sm:px-4">
                      방식
                    </th>
                    <th scope="col" className="px-2.5 py-2.5 text-right font-bold sm:px-4">
                      월 10만원
                    </th>
                    <th scope="col" className="px-2.5 py-2.5 text-right font-bold sm:px-4">
                      월 12만원
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ["기본형 (30%)", "30,000원", "36,000원"],
                    ["일반형 (정액, 기준 55,000원)", "45,000원", "65,000원"],
                    ["플러스형 (정액, 기준 90,000원)", "10,000원", "30,000원"],
                  ].map(([method, at100k, at120k]) => (
                    <tr key={method}>
                      <th scope="row" className="px-2.5 py-2 text-left font-semibold text-ink-900 sm:px-4">
                        {method}
                      </th>
                      <td className="px-2.5 py-2 text-right tabular-nums text-ink-700 sm:px-4">{at100k}</td>
                      <td className="px-2.5 py-2 text-right tabular-nums text-ink-700 sm:px-4">{at120k}</td>
                    </tr>
                  ))}
                  <tr className="bg-brand-50/60">
                    <th scope="row" className="px-2.5 py-2 text-left font-bold text-ink-900 sm:px-4">
                      최종 적용
                    </th>
                    <td className="px-2.5 py-2 text-right tabular-nums font-extrabold text-brand-700 sm:px-4">
                      일반형 45,000원
                    </td>
                    <td className="px-2.5 py-2 text-right tabular-nums font-extrabold text-brand-700 sm:px-4">
                      일반형 65,000원
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
              청년(만 19~34세)과 2자녀는 환급률 30%와 수도권 정액형 기준금액(일반형 55,000원·플러스형 90,000원)이 같아
              결과가 같습니다. 월 7만원이면 기본형 21,000원이 일반형 15,000원보다 크지만, 10만원부터는 일반형이 앞섭니다.
            </p>
          </div>

          <div className="rounded-2xl border border-ink-200/80 bg-white p-5">
            <h3 className="text-[14px] font-extrabold text-ink-900">
              ③ 3자녀 이상 · 청소년(2026-12-01 신설) · 월 7만원
            </h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full text-[11.5px] sm:text-[13px]">
                <caption className="sr-only">수도권 3자녀 이상·청소년 월 7만원 K-패스 환급액 비교</caption>
                <thead className="bg-ink-50 text-[11px] text-ink-700 sm:text-[12px]">
                  <tr>
                    <th scope="col" className="px-2 py-2.5 text-left font-bold sm:px-4">
                      유형
                    </th>
                    <th scope="col" className="px-2 py-2.5 text-right font-bold sm:px-4">
                      기본형
                    </th>
                    <th scope="col" className="px-2 py-2.5 text-right font-bold sm:px-4">
                      일반형
                    </th>
                    <th scope="col" className="px-2 py-2.5 text-right font-bold sm:px-4">
                      최종 적용
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ["3자녀 이상", "41,000원", "25,000원", "기본형 41,000원"],
                    ["청소년", "20,000원", "8,000원", "기본형 20,000원"],
                  ].map(([type, basic, regular, applied]) => (
                    <tr key={type}>
                      <th scope="row" className="px-2 py-2 text-left font-semibold text-ink-900 sm:px-4">
                        {type}
                      </th>
                      <td className="px-2 py-2 text-right tabular-nums text-ink-700 sm:px-4">{basic}</td>
                      <td className="px-2 py-2 text-right tabular-nums text-ink-700 sm:px-4">{regular}</td>
                      <td className="px-2 py-2 text-right tabular-nums font-extrabold text-brand-700 sm:px-4">
                        {applied}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
              월 7만원 중 2만원을 시차 출퇴근 시간에 승차한 경우입니다. 3자녀 이상(50%, 시차 80%)은 50,000 × 50% + 20,000
              × 80% = 41,000원(시차 미적용 35,000원), 청소년(20%, 시차 50%)은 50,000 × 20% + 20,000 × 50% = 20,000원(시차
              미적용 14,000원)입니다.
            </p>
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-900">
              <strong className="font-bold">시차 출퇴근 추가 환급(+30%p)은 2026년 12월 31일 이용분까지</strong>입니다.
              2027년 운영 기간과 조건은 아직 공고 전이며, 정액형이 더 큰 달에는 이 상향이 최종 환급액을 바꾸지 않습니다.
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
              청소년(만 13~18세)은 2026년 12월 1일부터 모두의카드를 이용할 수 있고, 정률 20%와 정액형 기준금액은 일반과
              같습니다. 선불·체크카드로만 발급됩니다.
            </p>
          </div>
        </div>
      </section>

      {/* 헷갈리기 쉬운 포인트 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">헷갈리기 쉬운 포인트</h2>
        <ul className="mt-4 space-y-3 rounded-2xl border border-ink-200/80 bg-white p-5 text-[13px] leading-relaxed text-ink-700">
          <li>
            <strong className="font-bold text-ink-900">월 15회 미만이면 환급액은 0원입니다(가입 첫 달만 예외).</strong> 월
            7만원을 14회 이용하면 계산상 기본형 14,000원이어도 지급되지 않습니다. 가입한 첫 달은 15회 미만이어도 지급되고,
            환승은 한 번의 통행으로 묶어 1회로 셉니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">3,000원 이상 결제분은 일반형에서 빠지고 플러스형에 들어갑니다.</strong>{" "}
            수도권 일반 월 14만원 중 8만원이 광역버스·GTX처럼 3,000원 이상 결제라면 기본형 28,000원, 일반형 0원(60,000 −
            62,000), 플러스형 40,000원(140,000 − 100,000)으로 플러스형 40,000원이 적용됩니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">월 60회 상한은 없습니다.</strong> 2026년 모두의 카드 기준으로 월 최대
            이용 횟수 제한이 없습니다. 60회 제한이 적힌 자료는 과거 기준이니 계산에 적용하지 않아도 됩니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">세 방식은 고르는 것이 아니라 매달 자동으로 비교됩니다.</strong> 정액형
            기준금액은 지역·유형군별로 다릅니다(수도권 일반형·플러스형: 일반 62,000·100,000원, 청년·2자녀 55,000·90,000원,
            3자녀 이상 45,000·80,000원). 교통비가 적은 달은 기본형, 많으면 정액형이 적용되고, 시차 출퇴근 상향은 정액형이 더
            큰 달의 최종 환급액을 바꾸지 않습니다.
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
          <li>· 모두의카드(구 K-패스) 공식 안내 — 환급 기준·기준금액·적립 안내: korea-pass.kr</li>
          <li>· 한국교통안전공단 모빌리티 정보서비스 — 대중교통비 환급 지원 사업 안내</li>
          <li>· 정부24 보조금24 — K-패스 지원 조건(2026.05.08 최종 수정)</li>
          <li>· 국토교통부 보도자료 — 시차시간 연장(2026.9.28), 청소년 유형 신설(2026.11.25), 2027년 예산(2026.12.3)</li>
          <li>· 기준일: 2026년 12월 20일. 제도 변경 시 이 페이지와 계산기를 함께 갱신합니다.</li>
        </ul>
        <p className="mt-3 rounded-lg bg-ink-50 px-3 py-2 text-[12px] leading-relaxed text-ink-700">
          이 계산기는 참고용입니다. 실제 환급액은 이용 내역 검증과 지자체 추가 혜택, 카드사 처리 결과에 따라 달라질 수
          있습니다.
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
