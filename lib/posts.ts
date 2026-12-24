import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  /** 검색결과 <title>·og:title에만 쓰는 짧은 제목(없으면 title 사용). 본문 H1은 title 유지. */
  seoTitle?: string;
  /** 검색결과 meta description에만 쓰는 요약(없으면 description 사용). */
  seoDescription?: string;
  date: string;
  updated?: string;
  tags: string[];
  emoji?: string;
  featured?: boolean;
  /** 본문 FAQ와 같은 질문·답변. 있으면 글 페이지에 FAQPage JSON-LD를 함께 렌더링합니다. */
  faq?: { q: string; a: string }[];
};

export type Post = PostMeta & { contentHtml: string };

function listFiles(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"));
}

function toMeta(slug: string, data: Record<string, unknown>): PostMeta {
  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    seoTitle: data.seoTitle ? String(data.seoTitle) : undefined,
    seoDescription: data.seoDescription ? String(data.seoDescription) : undefined,
    date: String(data.date ?? "1970-01-01"),
    updated: data.updated ? String(data.updated) : undefined,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    emoji: data.emoji ? String(data.emoji) : undefined,
    featured: Boolean(data.featured),
    faq: toFaq(data.faq),
  };
}

function toFaq(value: unknown): { q: string; a: string }[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items = value
    .map((item) => ({ q: String((item as { q?: unknown })?.q ?? "").trim(), a: String((item as { a?: unknown })?.a ?? "").trim() }))
    .filter((item) => item.q && item.a);
  return items.length > 0 ? items : undefined;
}

/** 모든 글의 메타데이터를 최신순으로 반환합니다. */
export function getAllPosts(): PostMeta[] {
  return listFiles()
    .map((file) => {
      const slug = file.replace(/\.mdx?$/, "");
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
      const { data } = matter(raw);
      return toMeta(slug, data);
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getLatestPosts(limit = 5): PostMeta[] {
  return getAllPosts().slice(0, limit);
}

/** slug로 지정한 글들을 지정한 순서대로 반환합니다(없는 slug는 건너뜀). */
export function getPostsBySlugs(slugs: string[]): PostMeta[] {
  const all = new Map(getAllPosts().map((post) => [post.slug, post]));
  return slugs.map((slug) => all.get(slug)).filter((post): post is PostMeta => Boolean(post));
}

export type PostCategory = {
  key: string;
  label: string;
  description: string;
};

/** 정보글 목록·주제 안내가 함께 쓰는 카테고리 정의입니다. */
export const postCategories: PostCategory[] = [
  {
    key: "tax",
    label: "세금·연말정산",
    description: "신용카드·의료비·월세 공제부터 경정청구까지, 1~2월 연말정산에 바로 쓰는 세금 정리",
  },
  {
    key: "pension",
    label: "연금·노후",
    description: "국민연금·기초연금, 연금저축·IRP·ISA, 퇴직금까지 노후 자금과 절세",
  },
  {
    key: "benefit",
    label: "지원금·혜택",
    description: "K-패스·다자녀·근로장려금·실업급여처럼 신청해야 받는 정부 지원과 환급",
  },
  {
    key: "living",
    label: "생활비·건강",
    description: "건강보험료·건강검진처럼 매달·매년 나가는 생활 비용과 건강 관리",
  },
  {
    key: "notice",
    label: "사이트 안내",
    description: "계산허브의 운영 원칙과 새로 추가된 계산기 소식",
  },
];

/** 카테고리가 명시된 글. 새 글이 규칙에 걸리지 않으면 태그로 추정합니다. */
const slugCategory: Record<string, string> = {
  "credit-card-deduction-2026": "tax",
  "dependent-deduction-2026": "tax",
  "donation-tax-credit-2026": "tax",
  "education-expense-tax-credit-2026": "tax",
  "housing-cost-deduction-2026": "tax",
  "medical-expense-tax-credit-2026": "tax",
  "tax-correction-claim-2026": "tax",
  "gift-tax-exemption-2026": "tax",
  "capital-gains-tax-one-home-2026": "tax",
  "inheritance-tax-exemption-2026": "tax",
  "acquisition-tax-first-home-2026": "tax",
  "car-tax-annual-payment-2026": "tax",
  "national-pension-2026": "pension",
  "basic-pension-2026": "pension",
  "pension-savings-irp-tax-credit-2026": "pension",
  "isa-account-guide-2026": "pension",
  "severance-pay-tax-irp-2026": "pension",
  "k-pass-2026-guide": "benefit",
  "multi-child-benefits-2026": "benefit",
  "earned-income-tax-credit-2026": "benefit",
  "hometown-love-donation-2026": "benefit",
  "unemployment-benefit-2026-2027": "benefit",
  "parental-leave-benefit-2026": "benefit",
  "childcare-allowance-parental-benefit-2026": "benefit",
  "maternity-paternity-leave-2026": "benefit",
  "newborn-special-loan-2026": "benefit",
  "housing-benefit-youth-rent-2026": "benefit",
  "medical-out-of-pocket-cap-2026": "benefit",
  "youth-savings-matching-accounts-2026": "benefit",
  "basic-livelihood-security-2026": "benefit",
  "energy-voucher-heating-support-2026": "benefit",
  "health-checkup-2026": "living",
  "health-insurance-premium-2026": "living",
  "minimum-wage-four-insurances-2027": "living",
  "indemnity-health-insurance-2026": "living",
  "jeonse-loan-guarantee-ratio-2027": "living",
  "start-here": "notice",
};

const categoryRules: { key: string; pattern: RegExp }[] = [
  { key: "notice", pattern: /공지|사이트 소개/ },
  { key: "pension", pattern: /연금|IRP|ISA|퇴직/ },
  { key: "tax", pattern: /연말정산|소득공제|세액공제|부양가족|경정청구|기부금|신용카드/ },
  { key: "benefit", pattern: /K-패스|다자녀|근로장려금|자녀장려금|실업급여|지원금|수당/ },
  { key: "living", pattern: /건강보험|건강검진|보험료|요금|공과금/ },
];

/** 글의 카테고리 key를 반환합니다. */
export function categoryKeyOf(post: PostMeta): string {
  const fixed = slugCategory[post.slug];
  if (fixed) return fixed;
  const haystack = [post.title, ...post.tags].join(" ");
  return categoryRules.find((rule) => rule.pattern.test(haystack))?.key ?? "living";
}

/** 카테고리별로 묶인 글 목록(글이 없는 카테고리는 제외). */
export function getPostsByCategory(): { category: PostCategory; posts: PostMeta[] }[] {
  const all = getAllPosts();
  return postCategories
    .map((category) => ({
      category,
      posts: all.filter((post) => categoryKeyOf(post) === category.key),
    }))
    .filter((group) => group.posts.length > 0);
}

/** 한 글의 메타데이터와 렌더링된 HTML을 반환합니다. */
export async function getPost(slug: string): Promise<Post | null> {
  const file = listFiles().find((f) => f.replace(/\.mdx?$/, "") === slug);
  if (!file) return null;
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const processed = await remark().use(remarkGfm).use(remarkHtml).process(content);
  return { ...toMeta(slug, data), contentHtml: processed.toString() };
}

export function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  return `${year}.${month}.${day}`;
}
