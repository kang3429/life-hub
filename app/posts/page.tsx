import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import { PostCard } from "@/components/Cards";
import { getAllPosts, getPostsByCategory } from "@/lib/posts";

export const metadata: Metadata = {
  title: "정보글",
  description:
    "정부 혜택·연말정산·연금·생활비 정보를 세금, 연금·노후, 지원금·혜택, 생활비·건강 주제별로 2026년 기준으로 정리합니다.",
  alternates: { canonical: "/posts" },
};

export default function PostsPage() {
  const posts = getAllPosts();
  const groups = getPostsByCategory();

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">정보글</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-700">
        제도가 바뀔 때마다 근거 자료를 확인하고 다시 정리합니다. 글마다 기준일과 출처를 표시하고, 주제별로 묶어 두었으니
        아래 목록에서 찾아보세요.
      </p>

      <nav aria-label="정보글 주제" className="mt-5 flex flex-wrap gap-2">
        {groups.map(({ category, posts: categoryPosts }) => (
          <a
            key={category.key}
            href={`#${category.key}`}
            className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-ink-700 transition hover:border-brand-300 hover:text-brand-700"
          >
            {category.label} {categoryPosts.length}
          </a>
        ))}
      </nav>

      <p className="mt-3 text-[12.5px] text-ink-500">
        전체 {posts.length}편 · 최근 발행순
      </p>

      {groups.length > 0 ? (
        groups.map(({ category, posts: categoryPosts }) => (
          <section key={category.key} id={category.key} className="mt-10 scroll-mt-24">
            <div className="border-b border-ink-200 pb-3">
              <h2 className="text-lg font-extrabold tracking-tight text-ink-900">
                {category.label}
                <span className="ml-2 text-sm font-semibold text-ink-500">{categoryPosts.length}편</span>
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-500">{category.description}</p>
            </div>
            <div className="mt-4 grid gap-3">
              {categoryPosts.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <p className="mt-8 rounded-2xl border border-dashed border-ink-200 p-6 text-sm text-ink-500">
          아직 등록된 글이 없습니다.
        </p>
      )}

      <AdSlot label="광고" />

      <p className="mt-6 text-sm text-ink-500">
        궁금한 주제가 있다면{" "}
        <Link href="/about" className="font-semibold text-brand-700 hover:underline">
          문의
        </Link>
        로 알려 주세요.
      </p>
    </div>
  );
}
