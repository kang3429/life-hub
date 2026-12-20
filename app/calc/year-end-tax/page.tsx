import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import CopyLinkButton from "@/components/CopyLinkButton";
import YearEndTaxCalculator from "@/components/YearEndTaxCalculator";
import { absoluteUrl, site } from "@/lib/site";
import { getPostsBySlugs } from "@/lib/posts";
import { getCalculator } from "@/lib/calculators";
import { PostCard } from "@/components/Cards";

const TITLE = "연말정산 환급액 계산기";
const DESCRIPTION =
  "2026년 귀속(2027년 1~2월 정산) 연말정산 환급액을 계산합니다. 근로소득공제부터 인적공제·4대보험료·신용카드 소득공제, 근로소득세액공제·자녀세액공제·연금계좌·의료비·교육비·월세 세액공제와 지방소득세까지 단계별로 계산하고 절세 포인트를 함께 보여 드립니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/calc/year-end-tax" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: absoluteUrl("/calc/year-end-tax"), type: "website" },
};

const faqs = [
  {
    q: "계산한 환급액이 실제 연말정산 결과와 같나요?",
    a: "아니요. 참고용 추정치입니다. 실제 금액은 ① 원천징수영수증의 기납부세액, ② 회사에 제출한 공제·감면 서류, ③ 홈택스 간소화 자료, ④ 세액감면(중소기업 취업자 등)에 따라 달라집니다. 계산기는 기납부세액을 직접 입력하거나 근로소득공제·인적공제·4대보험료만 반영해 추정합니다.",
  },
  {
    q: "기납부세액을 모르면 어떻게 하나요?",
    a: "그대로 '자동 추정'으로 두면 됩니다. 다만 실제 원천징수는 국세청 간이세액표와 회사에서 선택한 원천징수 비율(80%·100%·120%)로 이뤄지므로 차이가 날 수 있습니다. 정확한 값을 원하면 원천징수영수증의 '기납부세액'에 소득세와 지방소득세를 합한 금액을 넣으세요.",
  },
  {
    q: "2026년 귀속에서 2025년과 무엇이 달라졌나요?",
    a: "① 자녀세액공제 대상이 8세 이상에서 9세 이상으로 올라갔고 2017년생은 제외됩니다. ② 신용카드 등 기본공제 한도가 자녀 수에 따라 늘어납니다(총급여 7천만원 이하: 자녀 1명 350만·2명 이상 400만원). ③ 교육비 세액공제의 자녀 소득요건이 폐지되고 초등 2학년 이하 예체능 학원비가 포함됩니다. ④ 월세 세액공제는 주말부부 배우자와 3자녀 이상 가구의 주택 면적 기준이 완화됩니다.",
  },
  {
    q: "자녀세액공제는 자녀가 몇 명이면 얼마인가요?",
    a: "2025년·2026년 귀속 모두 1명 25만원, 2명 55만원, 3명 이상은 55만원에 2명을 초과하는 1명당 40만원을 더합니다. 3명 95만원, 4명 135만원, 5명 175만원입니다. 출산·입양한 해에는 별도로 첫째 30만·둘째 50만·셋째 이상 70만원이 추가됩니다.",
  },
  {
    q: "연금계좌 세액공제는 얼마까지 받을 수 있나요?",
    a: "연금저축은 연 600만원, 연금저축과 IRP·DC를 합하면 연 900만원까지 납입액의 15%(총급여 5,500만원 초과는 12%)를 세액공제합니다. 900만원을 채우면 15% 기준 135만원, 12% 기준 108만원의 세금이 줄어듭니다.",
  },
  {
    q: "월세 세액공제 조건은 무엇인가요?",
    a: "총급여 8,000만원(종합소득금액 7,000만원) 이하 무주택 세대주·세대원이 국민주택규모(85㎡) 또는 기준시가 4억원 이하 주택에 월세를 내고, 임대차계약서 주소로 전입신고를 한 경우 연 1,000만원까지 공제됩니다. 공제율은 총급여 5,500만원 이하 17%, 초과 15%입니다.",
  },
  {
    q: "신용카드 25% 기준은 무엇인가요?",
    a: "신용카드·체크카드·현금영수증·전통시장·대중교통 사용액을 모두 합한 금액이 총급여의 25%를 넘어야 하고, 넘는 금액부터 공제됩니다. 최저사용금액은 공제율이 낮은 신용카드 사용분부터 채운 것으로 계산합니다.",
  },
  {
    q: "표준세액공제 13만원과 특별세액공제를 함께 받을 수 있나요?",
    a: "함께 받을 수 없습니다. 보장성보험·의료비·교육비·기부금·월세 세액공제 합계와 표준세액공제 13만원 중 큰 쪽만 적용됩니다. 이 계산기는 두 가지를 자동으로 비교해 유리한 쪽을 반영합니다.",
  },
];

export default function YearEndTaxPage() {
  const posts = getPostsBySlugs(getCalculator("year-end-tax")?.relatedPosts ?? []);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: TITLE,
      url: absoluteUrl("/calc/year-end-tax"),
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
        { "@type": "ListItem", position: 3, name: "연말정산 환급액", item: absoluteUrl("/calc/year-end-tax") },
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
        <span className="text-ink-700">연말정산 환급액</span>
      </nav>

      <header className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brand-600/10 px-2.5 py-1 text-[11px] font-bold text-brand-700">
            세금 · 13월의 월급
          </span>
          <span className="text-[11px] font-medium text-ink-500">기준일 2026.11.29 · 2026년 귀속 반영</span>
          <CopyLinkButton className="ml-auto" />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-3xl">
          연말정산 환급액 계산기
        </h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          총급여와 공제 항목을 넣으면 <strong className="font-semibold text-ink-900">근로소득공제 → 과세표준 → 산출세액 →
          세액공제 → 지방소득세</strong>까지 단계별로 계산해 예상 환급액(또는 추가 납부액)을 보여 드립니다. 2026년
          귀속은 자녀세액공제 나이와 신용카드 한도가 2025년과 다르므로, 귀속연도를 바꿔 함께 비교할 수 있습니다.
        </p>
      </header>

      <div className="mt-6">
        <YearEndTaxCalculator />
      </div>

      <AdSlot label="광고" />

      {/* 2026년 변경 */}
      <section className="mt-6">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">2026년 귀속, 2025년과 달라진 점</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
          2026년 1월 1일 이후 소득·지출분부터 적용되는 개정 사항입니다. 2027년 1~2월 연말정산에서 처음 반영됩니다.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200">
          <table className="w-full text-[13px]">
            <caption className="sr-only">2025년 귀속과 2026년 귀속의 연말정산 차이</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">항목</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">2025년 귀속</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">2026년 귀속</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {[
                ["자녀세액공제 대상", "8세 이상 20세 이하", "9세 이상 20세 이하(2017년생 제외)"],
                ["신용카드 기본한도 (총급여 7천만원 이하)", "300만원", "자녀 1명 350만·2명 이상 400만원"],
                ["신용카드 기본한도 (총급여 7천만원 초과)", "250만원", "자녀 1명 275만·2명 이상 300만원"],
                ["교육비 세액공제", "자녀 소득요건 있음", "자녀 소득요건 폐지"],
                ["초등 저학년 예체능 학원비", "취학 전 아동만", "9세 미만 또는 초등 2학년 이하 포함"],
                ["월세 세액공제", "세대주·세대원", "주말부부 배우자 추가, 3자녀 이상 100㎡"],
                ["고향사랑기부금", "10만원 초과분 15%", "10만~20만원 40%"],
              ].map(([item, before, after]) => (
                <tr key={item}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">{item}</th>
                  <td className="px-4 py-2.5 text-ink-500">{before}</td>
                  <td className="px-4 py-2.5 font-semibold text-brand-700">{after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          자녀세액공제 금액(1명 25만·2명 55만·3명 이상 95만원)과 근로소득세액공제 한도는 두 해가 같습니다. 2027년
          귀속부터는 자녀세액공제 대상이 10세 이상으로 한 살 더 올라갑니다.
        </p>
      </section>

      {/* 계산 순서 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">환급액은 이렇게 계산됩니다</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "① 근로소득금액",
              formula: "총급여 − 근로소득공제",
              body: "총급여 구간별 공제율을 적용하고 한도는 2,000만원입니다.",
            },
            {
              title: "② 과세표준",
              formula: "근로소득금액 − 소득공제",
              body: "인적공제·4대보험료·신용카드·주택자금 등을 뺀 금액입니다.",
            },
            {
              title: "③ 산출세액",
              formula: "과세표준 × 세율 − 누진공제",
              body: "6%~45% 8구간 기본세율을 적용합니다.",
            },
            {
              title: "④ 결정세액·정산",
              formula: "(산출세액 − 세액공제) × 1.1 − 기납부",
              body: "지방소득세 10%를 더한 뒤 기납부세액과 차액을 정산합니다.",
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
      </section>

      {/* 근로소득공제 표 */}
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-ink-900">근로소득공제</h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200">
            <table className="w-full text-[13px]">
              <caption className="sr-only">총급여 구간별 근로소득공제</caption>
              <thead className="bg-ink-50 text-[12px] text-ink-700">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left font-bold">총급여액</th>
                  <th scope="col" className="px-4 py-3 text-left font-bold">공제액</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 bg-white">
                {[
                  ["500만원 이하", "총급여의 70%"],
                  ["500만원 초과 1,500만원 이하", "350만원 + (500만원 초과분 × 40%)"],
                  ["1,500만원 초과 4,500만원 이하", "750만원 + (1,500만원 초과분 × 15%)"],
                  ["4,500만원 초과 1억원 이하", "1,200만원 + (4,500만원 초과분 × 5%)"],
                  ["1억원 초과", "1,475만원 + (1억원 초과분 × 2%)"],
                ].map(([range, amount]) => (
                  <tr key={range}>
                    <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">{range}</th>
                    <td className="px-4 py-2.5 tabular-nums text-ink-700">{amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[12px] text-ink-500">공제한도 2,000만원. 총급여 약 3억 6,250만원에서 한도에 도달합니다.</p>
        </div>

        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-ink-900">종합소득세 기본세율</h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200">
            <table className="w-full text-[13px]">
              <caption className="sr-only">과세표준 구간별 기본세율</caption>
              <thead className="bg-ink-50 text-[12px] text-ink-700">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left font-bold">과세표준</th>
                  <th scope="col" className="px-4 py-3 text-left font-bold">세율</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">누진공제</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 bg-white">
                {[
                  ["1,400만원 이하", "6%", "0원"],
                  ["1,400만~5,000만원", "15%", "126만원"],
                  ["5,000만~8,800만원", "24%", "576만원"],
                  ["8,800만~1억5,000만원", "35%", "1,544만원"],
                  ["1억5,000만~3억원", "38%", "1,994만원"],
                  ["3억~5억원", "40%", "2,594만원"],
                  ["5억~10억원", "42%", "3,594만원"],
                  ["10억원 초과", "45%", "6,594만원"],
                ].map(([range, rate, deduction]) => (
                  <tr key={range}>
                    <th scope="row" className="px-4 py-2 text-left font-semibold text-ink-900">{range}</th>
                    <td className="px-4 py-2 tabular-nums text-ink-700">{rate}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-ink-500">{deduction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[12px] text-ink-500">
            예: 과세표준 2,000만원이면 2,000만원 × 15% − 126만원 = 174만원입니다.
          </p>
        </div>
      </section>

      {/* 신용카드 표 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">신용카드 등 소득공제 한도와 공제율</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200">
          <table className="w-full text-[13px]">
            <caption className="sr-only">결제수단별 공제율과 총급여·자녀 수별 기본한도</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">구분</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">공제율</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">비고</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {[
                ["신용카드", "15%", "최저사용금액(총급여 25%)을 채우는 순서에서 가장 먼저"],
                ["체크카드·현금영수증", "30%", "신용카드보다 2배"],
                ["전통시장", "40%", "추가공제 한도(300만·7천만원 초과 200만원) 대상"],
                ["대중교통", "40%", "추가공제 한도 대상"],
                ["도서·공연·수영장·체력단련장", "30%", "총급여 7천만원 이하만"],
              ].map(([type, rate, note]) => (
                <tr key={type}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">{type}</th>
                  <td className="px-4 py-2.5 tabular-nums font-bold text-brand-700">{rate}</td>
                  <td className="px-4 py-2.5 text-[12px] text-ink-500">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 overflow-hidden rounded-2xl border border-ink-200">
          <table className="w-full text-[13px]">
            <caption className="sr-only">2026년 귀속 신용카드 기본한도</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">총급여</th>
                <th scope="col" className="px-4 py-3 text-right font-bold">자녀 없음</th>
                <th scope="col" className="px-4 py-3 text-right font-bold">자녀 1명</th>
                <th scope="col" className="px-4 py-3 text-right font-bold">자녀 2명 이상</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {[
                ["7,000만원 이하", "300만원", "350만원", "400만원"],
                ["7,000만원 초과", "250만원", "275만원", "300만원"],
              ].map(([income, none, one, two]) => (
                <tr key={income}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">{income}</th>
                  <td className="px-4 py-2.5 text-right tabular-nums text-ink-700">{none}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-ink-700">{one}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-brand-700">{two}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          자녀 가산은 2026년 1월 1일 이후 사용분부터, 2028년 12월 31일까지 적용됩니다. 2025년 귀속은 자녀 수와
          관계없이 7,000만원 이하 300만원·초과 250만원입니다.
        </p>
      </section>

      {/* 세액공제 요약 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">세액공제 한눈에 보기</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200">
          <table className="w-full text-[13px]">
            <caption className="sr-only">주요 세액공제 한도와 공제율</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">항목</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">한도</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">공제율</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {[
                ["근로소득세액공제", "총급여별 74만~20만원", "산출세액 130만원 이하 55%, 초과분 30%"],
                ["자녀세액공제", "자녀 수별", "1명 25만·2명 55만·3명 이상 55만+1명당 40만원"],
                ["연금계좌", "연금저축 600만·합산 900만원", "총급여 5,500만원 이하 15%, 초과 12%"],
                ["보장성보험", "100만원", "12%(장애인전용 15%)"],
                ["의료비", "일반 700만원(본인·고령·장애인 무제한)", "총급여 3% 초과분 15%"],
                ["난임·미숙아 의료비", "한도 없음", "난임 30%, 미숙아·선천성이상아 20%"],
                ["교육비", "본인 전액·초중고 300만·대학 900만원", "15%"],
                ["기부금(특례·일반)", "근로소득금액의 10~30%", "1,000만원 이하 15%, 초과 30%"],
                ["월세", "연 1,000만원", "총급여 5,500만원 이하 17%, 초과 15%"],
                ["표준세액공제", "13만원", "특별세액공제를 받지 않을 때"],
              ].map(([item, limit, rate]) => (
                <tr key={item}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">{item}</th>
                  <td className="px-4 py-2.5 text-[12px] text-ink-700">{limit}</td>
                  <td className="px-4 py-2.5 text-[12px] text-ink-500">{rate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 예시 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">계산 예시 — 총급여 4,500만원 1인 가구</h2>
        <div className="mt-4 rounded-2xl border border-ink-200/80 bg-white p-5">
          <p className="text-[12.5px] leading-relaxed text-ink-500">
            카드 사용액 없이, 4대보험료를 2026년 요율로 자동 추정한 경우입니다.
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
            <table className="w-full text-[13px]">
              <caption className="sr-only">총급여 4,500만원 1인 가구 계산 예시</caption>
              <tbody className="divide-y divide-ink-100">
                {[
                  ["총급여", "4,500만원"],
                  ["근로소득공제", "1,200만원 (750만 + 3,000만 × 15%)"],
                  ["근로소득금액", "3,300만원"],
                  ["인적공제", "150만원"],
                  ["국민연금 (4.75%)", "2,137,500원"],
                  ["건강·장기요양·고용보험 (4.9674%)", "2,235,330원"],
                  ["과세표준", "27,127,170원"],
                  ["산출세액 (15%, 누진공제 126만원)", "2,809,076원"],
                  ["근로소득세액공제 + 표준세액공제", "790,000원 (660,000 + 130,000)"],
                  ["결정세액 (소득세)", "2,019,076원"],
                  ["지방소득세 (10%)", "201,908원"],
                  ["총 납부세액", "2,220,984원"],
                ].map(([label, value], index) => (
                  <tr key={label} className={index === 11 ? "bg-brand-50/60" : ""}>
                    <th scope="row" className="px-4 py-2 text-left text-[12.5px] font-semibold text-ink-700">{label}</th>
                    <td className="px-4 py-2 text-right tabular-nums text-[12.5px] font-bold text-ink-900">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-500">
            여기서 카드 공제나 연금계좌·의료비 세액공제를 추가하면 총 납부세액이 줄어들고, 기납부세액이 그보다 많으면
            차액이 환급됩니다.
          </p>
        </div>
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
          <li>· 국세청 「연말정산 종합 안내」 — 근로소득공제·근로소득세액공제·자녀세액공제·특별세액공제·기본세율</li>
          <li>· 소득세법 제47조·제50조·제51조·제52조·제55조·제59조·제59조의2·제59조의4</li>
          <li>· 조세특례제한법 제126조의2(신용카드 등 사용금액 소득공제) — 2026년 자녀 수별 한도</li>
          <li>· 소득세법 부칙(법률 제21548호, 2026.4.21.) — 2026년 귀속 자녀세액공제 9세 이상, 2017년생 제외</li>
          <li>· 국민연금법 제88조 및 부칙 — 2026년 9.5%(근로자 4.75%)</li>
          <li>· 국민건강보험법 시행령 제44조·노인장기요양보험법 시행령 제4조 — 2026년 7.19%·0.9448%</li>
          <li>· 고용보험법 시행령 제12조 — 실업급여 1.8%(근로자 0.9%)</li>
          <li>· 기준일: 2026년 11월 29일. 제도가 바뀌면 이 페이지와 계산기를 함께 갱신합니다.</li>
        </ul>
        <p className="mt-3 rounded-lg bg-ink-50 px-3 py-2 text-[12px] leading-relaxed text-ink-700">
          이 계산기는 참고용입니다. 실제 환급·추가 납부액은 회사가 처리하는 연말정산, 홈택스 간소화 자료, 세액감면
          적용 여부에 따라 달라질 수 있으며 세무 상담을 대신하지 않습니다.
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
