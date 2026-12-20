import type { Metadata } from "next";
import Link from "next/link";
import { CalculatorCard } from "@/components/Cards";
import AdSlot from "@/components/AdSlot";
import { calculators } from "@/lib/calculators";

export const metadata: Metadata = {
  title: "계산기 · 웹툴 전체 보기",
  description:
    "K-패스 환급액, 실업급여(구직급여), 연말정산 환급액, 연금저축·IRP 세액공제까지 2026년 기준으로 바로 계산하는 계산기 4종을 한곳에서 확인하세요.",
  alternates: { canonical: "/calc" },
};

export default function CalcIndexPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">계산기 · 웹툴</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-700">
        숫자만 넣으면 바로 결과가 나오는 계산기 {calculators.length}종입니다. 회원가입 없이, 입력값 저장 없이
        동작하고, 모든 계산식과 출처는 각 계산기 페이지에 그대로 적어 두었습니다.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {calculators.map((calc) => (
          <CalculatorCard key={calc.slug} calc={calc} />
        ))}
      </div>
      <AdSlot label="광고" />
      <p className="mt-6 text-sm leading-relaxed text-ink-500">
        계산 결과를 해석하는 데 도움이 되는 배경 설명은{" "}
        <Link href="/posts" className="font-semibold text-brand-700 hover:underline">
          정보글
        </Link>
        에 정리해 두었습니다. 필요한 계산기가 있다면{" "}
        <Link href="/about" className="font-semibold text-brand-700 hover:underline">
          문의
        </Link>
        로 알려 주세요.
      </p>
    </div>
  );
}
