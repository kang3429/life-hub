import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import CopyLinkButton from "@/components/CopyLinkButton";
import PensionCreditCalculator from "@/components/PensionCreditCalculator";
import { absoluteUrl, site } from "@/lib/site";
import { getPostsBySlugs } from "@/lib/posts";
import { getCalculator } from "@/lib/calculators";
import { PostCard } from "@/components/Cards";

const TITLE = "연금저축·IRP 세액공제 계산기";
const DESCRIPTION =
  "2026년 귀속 연금저축·IRP 세액공제를 계산합니다. 총급여(또는 종합소득금액)와 납입액을 넣으면 연금저축 600만원·합산 900만원 한도, 공제율 15%·12%, 지방소득세를 포함한 환급액과 남은 한도, 결정세액에 걸려 잘리는 금액까지 보여 드립니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/calc/pension-credit" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: absoluteUrl("/calc/pension-credit"), type: "website" },
};

const faqs = [
  {
    q: "연금저축에 900만원을 넣으면 900만원 모두 공제되나요?",
    a: "아니요. 연금저축은 연 600만원까지만 공제 대상입니다. 900만원을 다 공제받으려면 나머지 300만원을 IRP나 DC형 추가납입으로 넣어야 합니다. 연금저축에 900만원을 넣으면 600만원만 인정되고 300만원은 공제에서 빠집니다.",
  },
  {
    q: "총급여가 정확히 5,500만원이면 15%인가요?",
    a: "네. 기준선은 '이하'입니다. 총급여 5,500만원까지는 15%(지방소득세 포함 16.5%)이고, 5,501만원부터는 12%(13.2%)입니다. 사업소득 등 다른 소득이 있으면 총급여가 아니라 종합소득금액 4,500만원을 기준으로 봅니다.",
  },
  {
    q: "IRP에 들어 있는 퇴직금도 공제 대상인가요?",
    a: "아닙니다. 퇴직금을 IRP로 받아 과세가 이연된 금액, 다른 연금계좌에서 옮겨 온 금액, 회사가 DC형에 넣어 준 부담금은 공제 대상이 아닙니다. 같은 계좌에 본인이 새로 넣은 추가납입액만 900만원 한도 안에서 공제됩니다.",
  },
  {
    q: "12월에 한꺼번에 넣어도 매달 나눠 넣은 것과 같나요?",
    a: "같습니다. 2026년 1월 1일부터 12월 31일까지 들어간 금액의 합계로 계산합니다. 다만 연말에는 이체와 매수 주문이 몰리고 12월 31일은 증시가 쉬기 때문에, 펀드·ETF는 12월 30일까지, 가급적 12월 29일까지 입금과 매수를 끝내는 편이 안전합니다.",
  },
  {
    q: "결정세액이 0원이면 넣어도 소용없나요?",
    a: "그해 돌려받는 세금은 늘지 않습니다. 다만 세액공제를 받지 못한 납입액은 공제받지 않은 것으로 보아(소득세법 제61조 제3항) 나중에 세금 없이 꺼낼 수 있는 과세제외금액이 됩니다. 올해 환급이 목적이라면 결정세액을 먼저 확인하세요.",
  },
  {
    q: "55세 전에 해지하면 정말 손해인가요?",
    a: "세액공제받은 납입액과 운용수익을 연금 외 방식으로 찾으면 기타소득세 16.5%(지방소득세 포함)가 붙습니다. 15% 구간은 받은 공제를 그대로 토해내는 셈이고, 12% 구간은 900만원 기준으로 받은 118만 8천원보다 해지 세금 148만 5천원이 커서 원금에서 29만 7천원이 모자랍니다.",
  },
  {
    q: "2027년부터 청년은 IRP 공제율이 15%가 되나요?",
    a: "2026년 12월 2일 국회 본회의를 통과한 개정안에 청년(만 15~34세)의 퇴직연금계좌 납입액 공제율을 15%로 올리는 내용이 있습니다. 2027년 1월 1일 이후 납입분부터 적용되고, 공포 전이라 세부 기준은 시행령에서 정해집니다. 2026년 귀속 계산에는 현행 15%·12%만 적용합니다.",
  },
];

export default function PensionCreditPage() {
  const posts = getPostsBySlugs(getCalculator("pension-credit")?.relatedPosts ?? []);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: TITLE,
      url: absoluteUrl("/calc/pension-credit"),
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
        { "@type": "ListItem", position: 3, name: "연금저축·IRP 세액공제", item: absoluteUrl("/calc/pension-credit") },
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
        <span className="text-ink-700">연금저축·IRP 세액공제</span>
      </nav>

      <header className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brand-600/10 px-2.5 py-1 text-[11px] font-bold text-brand-700">
            연말정산 · 12월 31일 마감
          </span>
          <span className="text-[11px] font-medium text-ink-500">기준일 2026.12.4 · 2026년 귀속 반영</span>
          <CopyLinkButton className="ml-auto" />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-3xl">
          연금저축·IRP 세액공제 계산기
        </h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          총급여와 올해 넣은 금액을 넣으면 <strong className="font-semibold text-ink-900">공제 대상(연금저축 600만원·합산
          900만원)</strong>, 적용 공제율(15%·12%), 지방소득세까지 포함한 환급액, 연말까지 남은 한도를 계산합니다.
          결정세액을 넣으면 그 세금을 넘겨 받지 못하는 금액까지 보여 드립니다.
        </p>
      </header>

      <div className="mt-6">
        <PensionCreditCalculator />
      </div>

      <AdSlot label="광고" />

      {/* 기준 요약 */}
      <section className="mt-4">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">2026년 귀속 기준 한눈에</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200">
          <table className="w-full text-[13px]">
            <caption className="sr-only">2026년 귀속 연금계좌 세액공제 기준</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">항목</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">기준</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">근거</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {[
                ["연금저축 한도", "연 600만원", "소득세법 §59조의3①"],
                ["합산 한도", "연 900만원", "같은 항 단서"],
                ["공제율", "15% 또는 12%", "소득 기준선"],
                ["지방세 포함", "16.5% 또는 13.2%", "소득세의 10%"],
                ["900만원 환급액", "148만 5천 / 118만 8천원", "지방세 포함"],
                ["ISA 전환 추가", "전환액 10%, 최대 300만원", "같은 조 ④항"],
                ["납입 마감", "2026년 12월 31일", "소득세법 §5조"],
                ["펀드·ETF 매수", "2026년 12월 30일", "연말 휴장"],
              ].map(([item, criteria, note]) => (
                <tr key={item}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">{item}</th>
                  <td className="px-4 py-2.5 font-semibold tabular-nums text-brand-700">{criteria}</td>
                  <td className="px-4 py-2.5 text-[12px] text-ink-500">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          2022년 12월 31일 개정 이후 2026년 귀속까지 한도와 공제율은 그대로입니다. 검색에 보이는 &ldquo;연금저축 400만원,
          합계 700만원&rdquo;은 2022년 이전 숫자입니다.
        </p>
      </section>

      {/* 600/900 구조 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">600만원과 900만원은 더하는 숫자가 아닙니다</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
          연금저축을 600만원에서 먼저 자르고, 자른 금액에 IRP를 더해 다시 900만원에서 자릅니다. 같은 900만원이라도 어디에
          넣었는지에 따라 공제 대상이 달라집니다.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200">
          <table className="w-full text-[13px]">
            <caption className="sr-only">납입 조합별 공제 대상</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">연금저축</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">IRP·DC</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">공제 대상</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">빠지는 돈</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {[
                ["900만원", "0원", "600만원", "300만원"],
                ["600만원", "300만원", "900만원", "없음"],
                ["600만원", "600만원", "900만원", "300만원"],
                ["400만원", "500만원", "900만원", "없음"],
                ["0원", "900만원", "900만원", "없음"],
              ].map(([savings, irp, base, excluded]) => (
                <tr key={`${savings}-${irp}`}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold tabular-nums text-ink-900">{savings}</th>
                  <td className="px-4 py-2.5 tabular-nums text-ink-700">{irp}</td>
                  <td className="px-4 py-2.5 font-semibold tabular-nums text-brand-700">{base}</td>
                  <td className="px-4 py-2.5 tabular-nums text-ink-500">{excluded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          IRP는 혼자서 900만원을 채울 수 있지만 연금저축은 600만원에서 멈춥니다. 빼고 남은 금액이 사라지는 것은 아니고,
          세액공제를 받지 않은 과세제외금액으로 남아 나중에 세금 없이 인출됩니다.
        </p>
      </section>

      {/* 공제율 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">15%와 12%를 가르는 선</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-200">
          <table className="w-full text-[13px]">
            <caption className="sr-only">소득 기준별 공제율과 900만원 환급액</caption>
            <thead className="bg-ink-50 text-[12px] text-ink-700">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-bold">소득 기준</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">공제율</th>
                <th scope="col" className="px-4 py-3 text-left font-bold">900만원 환급액</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white">
              {[
                ["총급여 5,500만원 이하", "15% (16.5%)", "148만 5천원"],
                ["종합소득금액 4,500만원 이하", "15% (16.5%)", "148만 5천원"],
                ["기준선을 1원이라도 초과", "12% (13.2%)", "118만 8천원"],
              ].map(([income, rate, refund]) => (
                <tr key={income}>
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink-900">{income}</th>
                  <td className="px-4 py-2.5 font-semibold tabular-nums text-brand-700">{rate}</td>
                  <td className="px-4 py-2.5 tabular-nums text-ink-700">{refund}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          괄호는 지방소득세를 더한 체감 공제율입니다. 총급여는 연봉이 아니라 비과세 소득을 뺀 금액이라, 원천징수영수증의
          &ldquo;총급여&rdquo; 칸으로 확인해야 합니다. 900만원을 채웠을 때 두 구간의 차이는 29만 7천원입니다.
        </p>
      </section>

      {/* 결정세액 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">결정세액이 모자라면 공제도 잘립니다</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
          세액공제는 과세표준을 줄이는 소득공제와 달리 산출세액에서 직접 빼기 때문에, 낼 세금이 있어야 효과가 납니다. 그해
          산출세액에서 다른 공제를 빼고 남은 세금이 한도이고, 넘는 금액은 &ldquo;공제받지 아니한 것으로&rdquo; 봅니다(소득세법
          제61조). 총급여가 낮거나 자녀·의료비·월세 공제가 많으면 900만원을 다 넣어도 환급은 그보다 적습니다.
        </p>
        <div className="mt-3 rounded-xl bg-ink-50 px-4 py-3 text-[12.5px] leading-relaxed text-ink-700">
          내 결정세액이 얼마인지 모르겠다면{" "}
          <Link href="/calc/year-end-tax" className="font-bold text-brand-700 underline underline-offset-2">
            연말정산 환급액 계산기
          </Link>
          에서 총급여와 공제 항목을 넣어 추정해 보세요. 이 계산기의 &ldquo;결정세액 입력&rdquo;에 그 값을 넣으면 실제로 줄어드는
          세금과 더 넣어도 소용없는 금액을 구분해 드립니다.
        </div>
      </section>

      {/* ISA */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">ISA 만기 자금이 있다면 300만원을 더</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
          ISA 계약기간이 끝나고 잔액을 연금계좌로 옮기면, 옮긴 금액의 10%와 300만원 중 적은 금액만큼 한도가 늘어납니다.
          추가 한도는 옮긴 해에만 적용되고, 900만원 한도와 별도로 계산합니다. 300만원을 모두 늘리려면 3,000만원 이상을
          옮겨야 합니다.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            { title: "옮기는 기한", value: "만기 후 60일", body: "계약기간이 끝난 날부터 60일 안에 연금계좌로 납입" },
            { title: "추가 한도", value: "전환액의 10%", body: "최대 300만원. 두 해에 나눠도 합계 300만원" },
            { title: "공제 효과", value: "최대 49만 5천원", body: "300만원 × 16.5%(12% 구간은 39만 6천원)" },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl border border-ink-200/80 bg-white p-5">
              <h3 className="text-[13px] font-extrabold text-ink-900">{card.title}</h3>
              <p className="mt-1.5 text-lg font-extrabold tabular-nums text-brand-700">{card.value}</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ink-500">{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2027 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">2027년 납입분부터 달라지는 것</h2>
        <div className="mt-3 overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
          <p className="text-[12.5px] leading-relaxed text-amber-900">
            <strong className="font-bold">2026년 귀속은 위 기준 그대로입니다.</strong> 2026년 12월 2일 국회 본회의를 통과한
            개정안(공포 전)에 청년(나이는 시행령)의 퇴직연금계좌 납입액에 한해 소득과 관계없이 15%를 적용하는 내용과,
            생산적금융 ISA 만기 전환금을 추가 한도에 넣는 내용이 있습니다. 둘 다{" "}
            <strong className="font-bold">2027년 1월 1일 이후 납입분</strong>부터 적용되므로, 올해 연말 판단에는 현행
            600만원·900만원, 15%·12%만 쓰세요.
          </p>
        </div>
      </section>

      {/* 계산 예시 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">계산 예시 — 납입 조합과 소득 구간별 환급액</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-700">
          결정세액이 충분하고 ISA 만기 전환금이 없다고 본 경우이며, 지방소득세 10%를 포함한 금액입니다.
        </p>

        <div className="mt-4 space-y-4">
          <div className="rounded-2xl border border-ink-200/80 bg-white p-5">
            <h3 className="text-[14px] font-extrabold text-ink-900">
              ① 총급여 5,500만원 이하 · 연금저축 600만원 + IRP 300만원
            </h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full text-[12.5px] sm:text-[13px]">
                <caption className="sr-only">총급여 5,500만원 이하 연금저축 600만원·IRP 300만원 세액공제 예시</caption>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ["총급여", "5,500만원 (공제율 15%, 지방세 포함 16.5%)"],
                    ["연금저축 납입", "600만원 → 600만원 인정"],
                    ["IRP 납입", "300만원 → 300만원 인정"],
                    ["공제 대상 합계", "900만원"],
                    ["소득세 세액공제 (15%)", "1,350,000원"],
                    ["지방소득세 (10%)", "135,000원"],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row" className="px-2.5 py-2 text-left font-semibold text-ink-700 sm:px-4">
                        {label}
                      </th>
                      <td className="px-2.5 py-2 text-right tabular-nums font-bold text-ink-900 sm:px-4">{value}</td>
                    </tr>
                  ))}
                  <tr className="bg-brand-50/60">
                    <th scope="row" className="px-2.5 py-2 text-left font-bold text-ink-900 sm:px-4">
                      최종 환급액 (지방세 포함)
                    </th>
                    <td className="px-2.5 py-2 text-right tabular-nums font-extrabold text-brand-700 sm:px-4">
                      1,485,000원
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-200/80 bg-white p-5">
            <h3 className="text-[14px] font-extrabold text-ink-900">
              ② 총급여 5,500만원 초과 · 연금저축 700만원 + IRP 200만원(실수 시나리오)
            </h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full text-[12.5px] sm:text-[13px]">
                <caption className="sr-only">총급여 5,500만원 초과 연금저축 700만원·IRP 200만원 세액공제 예시</caption>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ["총급여", "6,000만원 (공제율 12%, 지방세 포함 13.2%)"],
                    ["연금저축 납입", "700만원 중 600만원만 인정, 100만원 제외"],
                    ["IRP 납입", "200만원 → 200만원 인정"],
                    ["공제 대상 합계", "800만원"],
                    ["소득세 세액공제 (12%)", "960,000원"],
                    ["지방소득세 (10%)", "96,000원"],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row" className="px-2.5 py-2 text-left font-semibold text-ink-700 sm:px-4">
                        {label}
                      </th>
                      <td className="px-2.5 py-2 text-right tabular-nums font-bold text-ink-900 sm:px-4">{value}</td>
                    </tr>
                  ))}
                  <tr className="bg-brand-50/60">
                    <th scope="row" className="px-2.5 py-2 text-left font-bold text-ink-900 sm:px-4">
                      최종 환급액 (지방세 포함)
                    </th>
                    <td className="px-2.5 py-2 text-right tabular-nums font-extrabold text-brand-700 sm:px-4">
                      1,056,000원
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
              같은 900만원을 연금저축 600만원 + IRP 300만원으로 넣었다면 900만원 모두 인정되어 1,188,000원(소득세
              1,080,000원 + 지방소득세 108,000원)을 돌려받습니다. 연금저축 600만원 한도를 100만원 넘긴 탓에 132,000원을
              놓친 셈입니다.
            </p>
          </div>

          <div className="rounded-2xl border border-ink-200/80 bg-white p-5">
            <h3 className="text-[14px] font-extrabold text-ink-900">
              ③ 결정세액이 환급 예상액보다 작은 경우 — 결정세액 100만원
            </h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-ink-100">
              <table className="w-full text-[12.5px] sm:text-[13px]">
                <caption className="sr-only">결정세액 100만원일 때 연금저축·IRP 900만원 세액공제 예시</caption>
                <tbody className="divide-y divide-ink-100">
                  {[
                    ["총급여 · 납입", "5,500만원 이하 · 연금저축 600만원 + IRP 300만원"],
                    ["이론 환급액 (지방세 포함)", "1,485,000원"],
                    ["결정세액 (소득세)", "1,000,000원"],
                    ["쓰지 못한 세액공제 (소득세)", "350,000원"],
                    ["공제받지 못한 것으로 보는 납입액", "2,333,333원"],
                    ["결정세액으로 효과가 남는 납입액", "6,666,666원 (100만 ÷ 15%)"],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row" className="px-2.5 py-2 text-left font-semibold text-ink-700 sm:px-4">
                        {label}
                      </th>
                      <td className="px-2.5 py-2 text-right tabular-nums font-bold text-ink-900 sm:px-4">{value}</td>
                    </tr>
                  ))}
                  <tr className="bg-brand-50/60">
                    <th scope="row" className="px-2.5 py-2 text-left font-bold text-ink-900 sm:px-4">
                      실제 환급액 (지방세 포함)
                    </th>
                    <td className="px-2.5 py-2 text-right tabular-nums font-extrabold text-brand-700 sm:px-4">
                      1,100,000원
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
              결정세액(소득세) 100만원이 한도라서 900만원을 넣어도 소득세 100만원과 지방소득세 100,000원, 합계
              1,100,000원만 돌려받습니다. 쓰지 못한 350,000원에 해당하는 2,333,333원은 소득세법 제61조 제3항에 따라
              공제받지 않은 것으로 보아 나중에 세금 없이 꺼낼 수 있는 과세제외금액으로 남습니다. 결정세액이 0원이면 올해
              환급은 0원이고 900만원 전액이 과세제외금액이 됩니다.
            </p>
          </div>
        </div>
      </section>

      {/* 헷갈리기 쉬운 포인트 */}
      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight text-ink-900">헷갈리기 쉬운 포인트</h2>
        <ul className="mt-4 space-y-3 rounded-2xl border border-ink-200/80 bg-white p-5 text-[13px] leading-relaxed text-ink-700">
          <li>
            <strong className="font-bold text-ink-900">600 + 900 = 1,500만원이 아닙니다.</strong> 연금저축은 600만원,
            연금저축과 IRP·DC를 합해 900만원까지입니다. 연금저축에 900만원을 넣으면 600만원만 인정되어 15% 구간 환급액이
            1,485,000원이 아니라 990,000원(495,000원 차이)이 됩니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">55세 전 중도해지는 16.5% 기타소득세로 역전됩니다.</strong> 12% 구간에서
            900만원을 넣으면 환급은 1,188,000원이지만, 55세 전에 해지하면 세액공제받은 900만원에 기타소득세 16.5%인
            1,485,000원이 붙어 원금에서 297,000원이 모자랍니다. 15% 구간은 환급 1,485,000원과 해지 세금 1,485,000원으로 받은
            공제를 그대로 토해내는 셈입니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">
              2027년 청년 퇴직연금 15% 개정안은 공포 전이고 이 계산기에 반영되지 않았습니다.
            </strong>{" "}
            2026년 12월 2일 국회 본회의를 통과해 2027년 1월 1일 이후 납입분부터 적용될 예정이지만, 2026년 귀속은 현행
            15%·12%만 씁니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">결정세액이 모자라 잘린 금액도 사라지지 않습니다.</strong> 공제받지 않은
            것으로 보아 과세제외금액으로 남지만, 올해 환급이 목적이라면 결정세액을 먼저 확인하는 편이 좋습니다. 지방소득세
            10%는 소득세액에 별도로 붙습니다.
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
          <li>· 소득세법(법률 제21221호) 제21조·제59조의3·제61조·제129조, 같은 법 시행령 제40조의2</li>
          <li>· 지방세법 제103조의13(지방소득세 10%)</li>
          <li>· 국세청 「연금계좌 세액공제」 안내 및 연말정산 종합 안내</li>
          <li>· 금융감독원 통합연금포털 — 연금저축·퇴직연금 세제</li>
          <li>· 2026년 세제개편안(2026.12.2 국회 본회의 의결, 공포 전) 청년 퇴직연금 공제율 상향</li>
          <li>· 한국거래소 업무규정상 12월 31일 휴장</li>
        </ul>
        <p className="mt-3 rounded-lg bg-ink-50 px-3 py-2 text-[12px] leading-relaxed text-ink-700">
          이 계산기는 2026년 귀속 현행 법령 기준의 참고용 추정치입니다. 실제 공제액은 회사에 제출한 서류, 홈택스 간소화
          자료, 다른 소득·공제·감면에 따라 달라질 수 있습니다.
        </p>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          작성: {site.author} · 검수: 1차 출처 대조·파이썬 검산·단위 테스트 ·{" "}
          <Link href="/about#verification" className="font-semibold text-brand-700 hover:underline">
            작성·검수 기준
          </Link>
        </p>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-500">
          한도와 마감일, 해지 구조를 더 자세히 정리한 글:{" "}
          <Link
            href="/posts/pension-savings-irp-tax-credit-2026"
            className="font-bold text-brand-700 underline underline-offset-2"
          >
            연금저축·IRP 세액공제 총정리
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
