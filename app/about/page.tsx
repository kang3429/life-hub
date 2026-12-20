import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "사이트 소개",
  description: "계산허브 운영자 소개와 1차 출처 대조·계산식 독립 검산 등 작성·검수 기준, 광고와 제휴 운영 원칙을 안내합니다.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">사이트 소개</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-700">
        {site.name}는 정부 혜택·환급·보험·세금처럼 <strong className="font-semibold text-ink-900">돈과 직결되는 생활 정보</strong>를
        숫자로 확인할 수 있게 만든 사이트입니다. 기사나 블로그를 읽고 계산기를 따로 찾아 헤매지 않도록, 정보와 계산을 한
        페이지에 두는 것을 원칙으로 합니다.
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold text-ink-900">운영자 소개</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-700">
          {site.name}는 제조·자동화 설계 분야에서 일하는 40대 직장인이 개인적으로 운영합니다. 정부 혜택과 세금·보험
          제도를 직접 확인하다가 헷갈리는 부분을 숫자로 따져 보려고 계산기를 만들기 시작했습니다. 관계 법령·고시·공식 안내
          원문을 먼저 읽고, 계산식과 예시는 파이썬 검산과 단위 테스트로 다시 확인해 올립니다. 작성과 검수 방식은 아래{" "}
          <a href="#verification" className="font-semibold text-brand-700 hover:underline">
            작성·검수 기준
          </a>
          에 정리해 두었습니다.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold text-ink-900">이렇게 만듭니다</h2>
        <ol className="mt-3 space-y-3 text-[14px] leading-relaxed text-ink-700">
          <li>
            <strong className="font-bold text-ink-900">1. 공식 자료를 먼저 봅니다.</strong> 소관 부처·공공기관의 안내와
            법령·공고를 기준으로 정리하고, 글과 계산기 하단에 출처와 기준일을 적습니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">2. 계산식은 공개합니다.</strong> 어떤 값을 어떻게 계산했는지
            페이지에 그대로 적어, 결과를 스스로 검산할 수 있게 합니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">3. 바뀌면 다시 봅니다.</strong> 제도가 개편되면 관련 글과 계산기를
            함께 갱신하고, 수정 날짜를 표시합니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">4. 입력값은 저장하지 않습니다.</strong> 계산은 브라우저 안에서만
            이뤄지고 서버로 전송되지 않습니다.
          </li>
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold text-ink-900">사이트 구성</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-700">
          계산기와 정보글로 이루어져 있습니다. 계산기에서 내 숫자를 넣어 결과를 보고, 그 결과에 걸리는 조건과 예외는
          같은 주제의 정보글에서 확인하는 순서를 권합니다.
        </p>
        <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-ink-700">
          <li>
            ·{" "}
            <Link href="/calc" className="font-semibold text-brand-700 hover:underline">
              계산기 4종
            </Link>
            : K-패스 환급액, 실업급여, 연말정산 환급액, 연금저축·IRP 세액공제
          </li>
          <li>
            ·{" "}
            <Link href="/posts" className="font-semibold text-brand-700 hover:underline">
              정보글
            </Link>
            : 세금·연말정산, 연금·노후, 지원금·혜택, 생활비·건강 네 주제로 나누어 정리
          </li>
          <li>· 회원가입과 댓글 기능을 두지 않고, 계산에 입력한 값은 서버에 저장하지 않습니다.</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold text-ink-900">광고와 제휴</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-700">
          {site.name}는 Google AdSense를 통해 광고를 게재합니다. 광고 수익은 서버 운영과 자료 갱신에 사용됩니다. 일부
          링크는 제휴 링크일 수 있으며, 이 경우 글 안에 표시합니다. 광고와 제휴 여부는 콘텐츠의 결론에 영향을 주지
          않습니다.
        </p>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-700">
          계산 결과와 정보는 참고용이며, 금융·보험·세무 자문이 아닙니다. 실제 지급·부과 금액은 소관 기관과 계약 조건에
          따라 달라집니다.
        </p>
      </section>

      <section id="verification" className="mt-8 scroll-mt-24">
        <h2 className="text-lg font-extrabold text-ink-900">작성·검수 기준</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-700">
          모든 글과 계산기는 아래 네 가지 기준으로 확인해 올립니다.
        </p>
        <ol className="mt-3 space-y-3 text-[14px] leading-relaxed text-ink-700">
          <li>
            <strong className="font-bold text-ink-900">1. 1차 출처 원문 대조.</strong> 국가법령정보센터의 법령·시행령·고시
            원문과 국세청·고용노동부·국토교통부 등 소관 부처의 보도자료·공식 안내, 공공기관 누리집을 기준으로 확인합니다.
            언론 보도는 1차 자료가 없을 때 보조 자료로만 쓰고, 그 경우 본문에 보도 기준임을 밝힙니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">2. 계산식·시나리오 독립 검산.</strong> 계산기에 구현한 식은
            조문의 산식을 그대로 옮기고, 별도의 파이썬 스크립트로 같은 입력을 다시 계산해 결과를 교차 검산합니다. 대표
            시나리오는 단위 테스트로 자동 검증합니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">3. 확정과 미확정 구분.</strong> 시행 중인 법령과 입법예고·국회
            심의 중인 개정안, 보도로만 알려진 내용을 구분해 표시합니다. 확정된 기준과 가정을 함께 보여 드리고, 미확정
            수치는 그렇다고 명시합니다.
          </li>
          <li>
            <strong className="font-bold text-ink-900">4. 오류 제보와 수정 이력 반영.</strong> 잘못된 내용이나 바뀐 제도는{" "}
            <a href={`mailto:${site.contactEmail}`} className="font-semibold text-brand-700 hover:underline">
              {site.contactEmail}
            </a>
            로 알려 주시면 1차 출처를 다시 확인한 뒤 글·계산기에 반영하고 최종 수정일에 남깁니다.
          </li>
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold text-ink-900">문의</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-700">
          잘못된 정보 제보, 추가되었으면 하는 계산기 제안은{" "}
          <a href={`mailto:${site.contactEmail}`} className="font-semibold text-brand-700 hover:underline">
            {site.contactEmail}
          </a>
          로 보내 주세요. 확인 후 반영하겠습니다.
        </p>
      </section>

      <p className="mt-8 text-[13px] text-ink-500">
        개인정보 처리에 관한 내용은{" "}
        <Link href="/privacy" className="font-semibold text-brand-700 hover:underline">
          개인정보처리방침
        </Link>
        에서 확인하실 수 있습니다. 페이지 기준일: 2026년 12월 20일.
      </p>
    </div>
  );
}
