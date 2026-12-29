import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { getAllChapters } from "@/lib/db";
import { ChapterSymbol } from "@/components/ChapterSymbol";
import { PageHeroBanner } from "@/components/PageHeroBanner";

const CHAPTER_VISUALS: Record<string, string> = {
  "the-origin": "/images/products/become-oversized-tee-black-back.jpg",
  "the-vision": "/images/products/begin-regular-tee-black-back.jpg",
  "silent-ambition": "/images/products/begin-regular-tee-white-back.jpg",
  "the-struggle": "/images/products/evolve-hoodie-black-back.jpg",
  "the-rise": "/images/products/evolve-hoodie-white-back.jpg",
  limitless: "/images/products/become-oversized-tee-white-back.jpg",
  "the-legacy": "/images/products/evolve-hoodie-black-front.jpg",
};

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Chapters — Seven Chapters. One Journey. Your Legacy.",
  description:
    "Explore the Seven Chapters of NOVERTH: The Origin, The Vision, Silent Ambition, The Struggle, The Rise, Limitless, and The Legacy.",
};

export default async function ChaptersPage() {
  const chapters = await getAllChapters();

  return (
    <div className="bg-white text-[#111111]">
      <PageHeroBanner
        image="/images/editorial/hero-chapters.jpg"
        imageAlt="The Seven Chapters of NOVERTH"
        eyebrow="SEVEN CHAPTERS. ONE JOURNEY. YOUR LEGACY."
        title="THE CHAPTERS"
        description="The Seven Chapters of NOVERTH represent the stages of personal evolution. Each collection tells a different story through distinctive silhouettes and meaningful symbolism."
        align="center"
      />

      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1280px] mx-auto space-y-6">
          {chapters.map((chapter) => {
            const released = chapter.status === "AVAILABLE";
            const visual =
              chapter.coverImage || CHAPTER_VISUALS[chapter.slug] || "/images/editorial/hero-chapters.jpg";
            return (
              <div
                key={chapter.slug}
                className="group relative overflow-hidden bg-white border border-[#E7E4DF] hover:border-[#C8102E] transition-colors duration-300"
              >
                <div className="grid lg:grid-cols-12 items-stretch">
                  {/* Visual */}
                  <div className="lg:col-span-3 relative min-h-[220px] overflow-hidden bg-[#F4F2EF] border-b lg:border-b-0 lg:border-r border-[#E7E4DF]">
                    <img
                      src={visual}
                      alt={`Chapter ${chapter.number} — ${chapter.name}`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute top-4 left-4 w-11 h-11 flex items-center justify-center border border-[#E7E4DF] bg-white/95 text-[#C8102E]">
                      <ChapterSymbol symbolKey={chapter.symbolKey} className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Narrative */}
                  <div className="lg:col-span-6 p-7 sm:p-9 space-y-3 flex flex-col justify-center">
                    <div className="flex items-center gap-3">
                      <span className="font-code text-xs font-semibold uppercase tracking-[0.24em] text-[#C8102E]">
                        CHAPTER {chapter.number}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 font-code text-[9px] uppercase tracking-[0.18em] ${
                          released
                            ? "bg-[#C8102E] text-white font-semibold"
                            : "bg-[#F4F2EF] text-[#57534E] border border-[#E7E4DF]"
                        }`}
                      >
                        {released ? "LIVE NOW" : "COMING SOON"}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-[-0.01em] text-[#111111]">
                      {chapter.name}
                    </h2>
                    <p className="font-editorial italic text-lg text-[#57534E]">
                      {chapter.slogan} — {chapter.meaning}
                    </p>
                    <p className="text-sm text-[#57534E] leading-relaxed pt-1">{chapter.story}</p>

                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      {chapter.colorPalette.map((swatch) => (
                        <span
                          key={swatch.name}
                          title={swatch.name}
                          className="w-4 h-4 rounded-full border border-[#D4CFC8]"
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                      <span className="font-code text-[11px] text-[#8C8680] ml-1">
                        {chapter.colorDirection}
                      </span>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="lg:col-span-3 p-7 sm:p-9 pt-0 lg:pt-9 flex lg:items-center lg:justify-end">
                    <Link
                      href={`/chapters/${chapter.slug}`}
                      className={`inline-flex items-center gap-2.5 px-6 py-3.5 font-subheading text-xs font-semibold uppercase tracking-[0.2em] transition-colors ${
                        released
                          ? "bg-[#C8102E] text-white hover:bg-[#9E0B22]"
                          : "border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white"
                      }`}
                    >
                      <span>{released ? "EXPLORE CHAPTER" : "VIEW CHAPTER"}</span>
                      {released ? <ArrowRight className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
