export type CalculatorMeta = {
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  description: string;
  emoji: string;
  tags: string[];
  updated: string;
  /** 계산기와 직접 이어지는 정보글 slug(계산기 페이지 하단 '함께 읽으면 좋은 글'). */
  relatedPosts: string[];
};

/**
 * 실제로 동작하는 계산기만 이 목록에 둡니다.
 * 만들어지지 않은 계산기를 '준비 중'으로 노출하지 않는 것이 원칙입니다.
 */
export const calculators: CalculatorMeta[] = [
  {
    slug: "k-pass",
    href: "/calc/k-pass",
    title: "K-패스(모두의 카드) 월 환급액 계산기",
    shortTitle: "K-패스 환급액",
    description:
      "일반 20% · 청년·2자녀·어르신 30% · 3자녀 50% · 저소득 53.3%, 시차 출퇴근 추가 환급과 정액형(일반형·플러스형)까지 한 번에 비교합니다.",
    emoji: "🚌",
    tags: ["교통비", "환급", "2026"],
    updated: "2026-11-27",
    relatedPosts: ["k-pass-2026-guide", "multi-child-benefits-2026"],
  },
  {
    slug: "unemployment",
    href: "/calc/unemployment",
    title: "실업급여(구직급여) 계산기",
    shortTitle: "실업급여",
    description:
      "2026~2027년 이직일 기준. 이직일·나이·1일 소정근로시간·피보험기간·퇴직 전 3개월 임금을 넣으면 하한·상한과 소정급여일수(120~270일), 총 수급액, 조기재취업수당까지 계산합니다. 2027년 상한은 시행령 개정(대통령령 제37052호)으로 1일 70,568원 확정입니다.",
    emoji: "💼",
    tags: ["실업급여", "구직급여", "2027"],
    updated: "2027-01-01",
    relatedPosts: ["unemployment-benefit-2026-2027", "minimum-wage-four-insurances-2027", "severance-pay-tax-irp-2026"],
  },
  {
    slug: "year-end-tax",
    href: "/calc/year-end-tax",
    title: "연말정산 환급액 계산기",
    shortTitle: "연말정산 환급액",
    description:
      "2026년 귀속 기준. 근로소득공제부터 신용카드·연금계좌·의료비·월세 공제까지 넣으면 예상 환급액과 추가 납부액을 단계별로 계산합니다.",
    emoji: "🧾",
    tags: ["세금", "13월의 월급", "2026"],
    updated: "2026-11-29",
    relatedPosts: ["credit-card-deduction-2026", "medical-expense-tax-credit-2026", "housing-cost-deduction-2026"],
  },
  {
    slug: "pension-credit",
    href: "/calc/pension-credit",
    title: "연금저축·IRP 세액공제 계산기",
    shortTitle: "연금저축·IRP 세액공제",
    description:
      "2026년 귀속 기준. 총급여와 납입액을 넣으면 연금저축 600만원·합산 900만원 한도, 공제율 15%·12%, 지방소득세까지 포함한 환급액과 연말까지 남은 한도를 계산합니다.",
    emoji: "🏦",
    tags: ["연금저축", "IRP", "세액공제"],
    updated: "2026-12-04",
    relatedPosts: [
      "pension-savings-irp-tax-credit-2026",
      "isa-account-guide-2026",
      "severance-pay-tax-irp-2026",
    ],
  },
];

export function getCalculator(slug: string): CalculatorMeta | undefined {
  return calculators.find((c) => c.slug === slug);
}
