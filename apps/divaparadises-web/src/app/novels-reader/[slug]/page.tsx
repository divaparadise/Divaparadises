import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";

import { Navbar } from "@/components/layout/navbar";
import { BookmarkButton } from "@/components/novels/BookmarkButton";
import { CommentSection } from "@/components/novels/CommentSection";
import { FollowButton } from "@/components/novels/FollowButton";
import { getLibrarySnapshot } from "@/lib/novels/library";
import { ChapterSummary, getNovelBySlug } from "../../../lib/novels/queries";
import { getComments, getFollowStatus } from "@/lib/novels/social";
import { getCurrentUser } from "@/lib/supabase/session";
import { Suspense } from "react";

type NovelDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: NovelDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const novel = await getNovelBySlug(slug);

  if (!novel) return { title: "ไม่พบนิยาย — DIVAPARADISES" };

  return {
    title: `${novel.title} — DIVAPARADISES`,
    description: novel.synopsis ?? "อ่านนิยายบน Divaparadises",
  };
}

export default function NovelDetailPage({ params }: NovelDetailPageProps) {
  return (
    <Suspense fallback={<NovelFallback />}>
      <NovelDetailContent params={params} />
    </Suspense>
  );
}

async function NovelDetailContent({ params }: NovelDetailPageProps) {
  const { slug } = await params;
  const novel = await getNovelBySlug(slug);

  if (!novel) notFound();

  const firstChapter = novel.chapters[0];

  const user = await getCurrentUser();
  const snapshot = user ? await getLibrarySnapshot(user.id, novel.id) : null;
  const resumeChapter =
    snapshot?.lastReadSlug
      ? novel.chapters.find((c) => c.slug === snapshot.lastReadSlug) ?? null
      : null;

  const comments = await getComments(novel.id);
  const isFollowing =
    user && novel.author_name ? await getFollowStatus(user.id, novel.author_name) : false;

  return (
    <div className="flex flex-1 flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12 sm:px-8">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <Link href="/novels" className="transition hover:text-paper">
            Novels
          </Link>
          <span aria-hidden> / </span>
          <span className="text-paper">{novel.title}</span>
        </nav>

        <div className="mt-6 grid gap-6 sm:grid-cols-[200px_minmax(0,1fr)]">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-brand/30 via-accent/20 to-ink">
            {novel.cover_url ? (
              <Image
                src={novel.cover_url}
                alt={`ปกนิยาย ${novel.title}`}
                fill
                priority
                sizes="200px"
                className="object-cover"
              />
            ) : (
              <span className="grid size-full place-items-center text-3xl font-semibold text-gold/80">
                {novel.title.slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>

          <div>
            <h1 className="text-xl font-semibold text-paper sm:text-2xl">{novel.title}</h1>
            <p className="mt-1 text-[11px] uppercase tracking-[0.28em] text-muted">
              {novel.status}
              {novel.category ? ` · ${novel.category}` : ""} · {novel.chapters.length} ตอน
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              {novel.author_name ? (
                <>
                  <span className="text-sm text-muted">
                    นักเขียน: <strong className="text-paper">{novel.author_name}</strong>
                  </span>
                  <FollowButton authorName={novel.author_name} initialFollowing={isFollowing} />
                </>
              ) : null}
              <span className="inline-flex items-center gap-1 text-sm text-gold">
                <Star size={14} fill="currentColor" />
                {novel.rating_count > 0
                  ? (novel.rating_sum / novel.rating_count).toFixed(1)
                  : "0.0"}{" "}
                ({novel.rating_count} รีวิว)
              </span>
            </div>

            {novel.synopsis ? (
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted">
                {novel.synopsis}
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {firstChapter ? (
                <Link
                  href={`/novels/${novel.slug}/${(resumeChapter ?? firstChapter).slug}`}
                  className="inline-flex rounded-full bg-paper px-5 py-2 text-sm font-medium text-ink transition hover:bg-gold"
                >
                  {resumeChapter ? "อ่านต่อจากตอนล่าสุด" : "เริ่มอ่าน"}
                </Link>
              ) : (
                <span className="text-sm text-muted">ยังไม่มีตอนที่เผยแพร่</span>
              )}
              <BookmarkButton novelId={novel.id} initialBookmarked={snapshot?.bookmarked ?? false} />
            </div>
          </div>
        </div>

        <section
          aria-labelledby="toc-heading"
          className="mt-10 rounded-3xl border border-white/10 bg-surface/40 p-6"
        >
          <h2 id="toc-heading" className="text-sm font-semibold text-paper">
            สารบัญ
          </h2>

          {novel.chapters.length === 0 ? (
            <p className="mt-4 text-sm text-muted">ยังไม่มีตอนที่เผยแพร่</p>
          ) : (
            <ol className="mt-4 divide-y divide-white/5">
              {novel.chapters.map((chapter: ChapterSummary, index) => (
                <li key={chapter.slug}>
                  <Link
                    href={`/novels/${novel.slug}/${chapter.slug}`}
                    className="flex items-center justify-between gap-3 py-3 text-sm text-paper transition hover:text-gold"
                  >
                    <span className="min-w-0 truncate">
                      <span className="mr-2 font-mono text-xs text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {chapter.title}
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-xs">
                      {snapshot?.lastReadSlug === chapter.slug ? (
                        <span className="rounded bg-gold/20 px-1.5 py-0.5 text-[10px] font-semibold text-gold">
                          อ่านล่าสุด
                        </span>
                      ) : null}
                      <span className={chapter.pricing_type === "free" ? "text-emerald-300/90" : "text-gold"}>
                        {chapter.pricing_type === "free"
                          ? "ฟรี"
                          : chapter.pricing_type === "coins"
                            ? `${chapter.price_amount} เหรียญ`
                            : `฿${chapter.price_amount}`}
                      </span>
                      <span className="text-muted">อ่าน</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        <div className="mt-10">
          <CommentSection novelId={novel.id} initialComments={comments} />
        </div>
      </main>
    </div>
  );
}

function NovelFallback() {
  return (
    <main className="flex flex-1 items-center justify-center px-5">
      <p className="text-sm text-muted">กำลังโหลดนิยาย…</p>
    </main>
  );
}
