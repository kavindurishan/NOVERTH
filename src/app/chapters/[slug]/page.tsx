import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import {
  getAllChapters,
  getAllLookbookItems,
  getChapterBySlug,
  getPublicProducts,
} from "@/lib/db";
import { ChapterHeroHeader } from "@/components/ChapterHeroHeader";
import { ProductCard } from "@/components/ProductCard";
import { NewsletterSection } from "@/components/NewsletterSection";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const chapter = await getChapterBySlug(slug);
  if (!chapter) return { title: "Chapter Not Found" };
  return {
    title: chapter.seoTitle || `Chapter ${chapter.number} — ${chapter.name}`,
    description: chapter.seoDescription || chapter.story,
  };
}

export default async function ChapterDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [chapter, allChapters, products, allLookbook] = await Promise.all([
    getChapterBySlug(slug),
    getAllChapters(),
    getPublicProducts({ chapterSlug: slug }),
    getAllLookbookItems(),
  ]);

  if (!chapter) {
    notFound();
  }

  const isReleased = chapter.status === "AVAILABLE";
  const chapterLookbook = allLookbook.filter((item) => item.chapterSlug === slug);
  const currentIdx = allChapters.findIndex((c) => c.slug === slug);
  const prevChapter = currentIdx > 0 ? allChapters[currentIdx - 1] : null;
  const nextChapter =
    currentIdx >= 0 && currentIdx < allChapters.length - 1 ? allChapters[currentIdx + 1] : null;

  return (
    <div className="bg-white text-[#111111]">
      {/* Cinematic Editorial Header with Background & Photo Collection */}
      <ChapterHeroHeader
        chapter={chapter}
        products={products}
        lookbook={chapterLookbook}
      />

      {/* Sub-Designs */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF] bg-white">
        <div className="max-w-[1280px] mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                CHAPTER DESIGN ARCHITECTURE
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.01em] text-[#111111] mt-1">
                SUB-DESIGNS ({chapter.subDesigns.length})
              </h2>
            </div>
            {chapter.releaseDate && (
              <span className="font-code text-xs uppercase tracking-[0.2em] text-[#57534E]">
                TARGET RELEASE: {new Date(chapter.releaseDate).toLocaleDateString()}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {chapter.subDesigns.map((sd) => {
              const subAvailable = isReleased && sd.status === "AVAILABLE";
              return (
                <div
                  key={sd.code}
                  className="p-5 bg-[#F8F7F5] border border-[#E7E4DF] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-code text-xs font-bold tracking-[0.2em] text-[#C8102E]">
                      {sd.code}
                    </span>
                    <span
                      className={`font-code text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 ${
                        subAvailable
                          ? "bg-[#C8102E] text-white"
                          : "bg-white border border-[#E7E4DF] text-[#8C8680]"
                      }`}
                    >
                      {subAvailable ? "DROP 001" : "COMING SOON"}
                    </span>
                  </div>
                  <p className="font-display text-lg font-bold uppercase text-[#111111]">
                    {sd.name}
                  </p>
                  {sd.productType && (
                    <p className="font-code text-[10px] uppercase tracking-[0.16em] text-[#57534E]">
                      {sd.productType.replace("_", " ")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product Grid or Coming Soon */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF]">
        <div className="max-w-[1280px] mx-auto space-y-12">
          {isReleased ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                    AVAILABLE COLLECTION
                  </span>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.01em] text-[#111111] mt-1">
                    CHAPTER {chapter.number} PIECES
                  </h2>
                </div>
                <Link
                  href="/shop"
                  className="font-code text-xs uppercase tracking-[0.2em] text-[#111111] hover:text-[#C8102E]"
                >
                  VIEW ALL SHOP →
                </Link>
              </div>

              {products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {products.map((product, idx) => (
                    <ProductCard key={product.id} product={product} index={idx} />
                  ))}
                </div>
              ) : (
                <div className="p-12 bg-[#F8F7F5] border border-[#E7E4DF] text-center space-y-3">
                  <p className="font-code text-xs uppercase tracking-[0.22em] text-[#111111]">
                    NO PUBLISHED PRODUCTS IN THIS CHAPTER YET
                  </p>
                  <p className="text-sm text-[#57534E]">
                    Products for Chapter {chapter.number} will appear here once published in the
                    Admin Dashboard.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FDF2F4] border border-[#F5C6CE] font-code text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8102E]">
                  <Lock className="w-3.5 h-3.5" />
                  <span>CHAPTER {chapter.number} — COMING SOON</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-[#111111]">
                  UNRELEASED COLLECTION
                </h2>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Chapter {chapter.number} — {chapter.name} is part of the permanent Seven Chapters
                  of NOVERTH and has not been released yet. Purchases will open once this chapter is
                  officially activated.
                </p>
              </div>
              <div className="lg:col-span-6">
                <NewsletterSection
                  compact
                  chapterInterest={chapter.slug}
                  heading={`NOTIFY ME FOR ${chapter.name}`}
                  subheading={`Be the first to receive an official announcement when Chapter ${chapter.number} — ${chapter.name} releases.`}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Lookbook */}
      {chapterLookbook.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF] bg-[#F8F7F5]">
          <div className="max-w-[1280px] mx-auto space-y-10">
            <div>
              <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                EDITORIAL PHOTOGRAPHY
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111] mt-1">
                CHAPTER {chapter.number} LOOKBOOK
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {chapterLookbook.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#E7E4DF] overflow-hidden"
                >
                  <div className="aspect-[3/4] overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="font-code text-[10px] font-semibold uppercase tracking-[0.2em] text-[#111111]">
                      {item.title}
                    </p>
                    {item.caption && (
                      <p className="text-xs text-[#57534E] mt-1">{item.caption}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Prev / Next Chapter */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          {prevChapter ? (
            <Link
              href={`/chapters/${prevChapter.slug}`}
              className="inline-flex items-center gap-3 text-left group"
            >
              <ArrowLeft className="w-4 h-4 text-[#8C8680] group-hover:text-[#C8102E] transition-colors" />
              <div>
                <span className="font-code text-[10px] uppercase tracking-[0.2em] text-[#8C8680] block">
                  PREVIOUS CHAPTER
                </span>
                <span className="font-display text-base font-semibold uppercase tracking-[0.06em] text-[#111111] group-hover:text-[#C8102E] transition-colors">
                  CHAPTER {prevChapter.number} — {prevChapter.name}
                </span>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextChapter ? (
            <Link
              href={`/chapters/${nextChapter.slug}`}
              className="inline-flex items-center gap-3 text-right group"
            >
              <div>
                <span className="font-code text-[10px] uppercase tracking-[0.2em] text-[#8C8680] block">
                  NEXT CHAPTER
                </span>
                <span className="font-display text-base font-semibold uppercase tracking-[0.06em] text-[#111111] group-hover:text-[#C8102E] transition-colors">
                  CHAPTER {nextChapter.number} — {nextChapter.name}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#8C8680] group-hover:text-[#C8102E] transition-colors" />
            </Link>
          ) : (
            <div />
          )}
        </div>
      </section>
    </div>
  );
}
