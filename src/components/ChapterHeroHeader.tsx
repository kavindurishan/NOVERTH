"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { Chapter, LookbookItem, PublicProduct } from "@/types";
import { ChapterSymbol } from "./ChapterSymbol";

interface ChapterHeroHeaderProps {
  chapter: Chapter;
  products: PublicProduct[];
  lookbook: LookbookItem[];
}

const CHAPTER_FEATURED_HERO: Record<string, string> = {
  "the-origin": "/images/editorial/chapter-origin-hero.jpg",
};

const CHAPTER_BACKDROP_FALLBACKS: Record<string, string[]> = {
  "the-origin": ["/images/editorial/chapter-origin-hero.jpg"],
  "the-vision": [
    "/images/editorial/hero-chapters.jpg",
    "/images/products/begin-regular-tee-black-back.jpg",
  ],
  "silent-ambition": [
    "/images/editorial/hero-lookbook.jpg",
    "/images/products/begin-regular-tee-white-back.jpg",
  ],
  "the-struggle": [
    "/images/products/evolve-hoodie-black-back.jpg",
    "/images/editorial/hero-story.jpg",
  ],
  "the-rise": [
    "/images/products/evolve-hoodie-white-back.jpg",
    "/images/editorial/hero-shop.jpg",
  ],
  limitless: [
    "/images/products/become-oversized-tee-white-back.jpg",
    "/images/editorial/hero-chapters.jpg",
  ],
  "the-legacy": [
    "/images/products/evolve-hoodie-black-front.jpg",
    "/images/editorial/hero-lookbook.jpg",
  ],
};

export function ChapterHeroHeader({
  chapter,
  products,
  lookbook,
}: ChapterHeroHeaderProps) {
  const [bgIdx, setBgIdx] = useState(0);
  const isReleased = chapter.status === "AVAILABLE";

  const dedicatedHero = CHAPTER_FEATURED_HERO[chapter.slug];

  // Collect background images: dedicated campaign hero takes priority; otherwise chapter cover, products, lookbook, or fallbacks
  const backdrops = useMemo<string[]>(() => {
    if (dedicatedHero) {
      return [dedicatedHero];
    }

    const list: string[] = [];
    const seen = new Set<string>();

    const add = (src?: string) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      list.push(src);
    };

    add(chapter.coverImage);
    for (const p of products) {
      add(p.backImage);
      add(p.frontImage);
    }
    for (const item of lookbook) {
      add(item.imageUrl);
    }

    if (list.length === 0) {
      const fallbacks =
        CHAPTER_BACKDROP_FALLBACKS[chapter.slug] || CHAPTER_BACKDROP_FALLBACKS["the-origin"];
      for (const fb of fallbacks) add(fb);
    }

    return list.slice(0, 5);
  }, [dedicatedHero, chapter.coverImage, chapter.slug, products, lookbook]);

  const activeBg = backdrops[bgIdx % backdrops.length];

  // Gently crossfade background imagery
  useEffect(() => {
    if (backdrops.length <= 1) return;
    const timer = setInterval(() => {
      setBgIdx((prev) => (prev + 1) % backdrops.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [backdrops.length]);

  return (
    <section className="relative overflow-hidden border-b border-[#111111] bg-[#111111] text-white">
      {/* Cinematic Full-Bleed Animated Background Image */}
      <div className="absolute inset-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={activeBg}
            src={activeBg}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0, scale: 1.07 }}
            animate={{ opacity: dedicatedHero ? 0.92 : 0.42, scale: 1.01 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className={`w-full h-full object-cover ${
              dedicatedHero ? "object-[60%_20%] animate-ken-burns" : "object-center"
            }`}
          />
        </AnimatePresence>

        {/* Editorial gradient overlays for crisp text contrast */}
        <div
          aria-hidden="true"
          className={
            dedicatedHero
              ? "absolute inset-0 bg-gradient-to-r from-[#0B0B0B]/90 via-[#0B0B0B]/35 to-[#0B0B0B]/50"
              : "absolute inset-0 bg-gradient-to-r from-[#111111]/92 via-[#111111]/75 to-[#111111]/60"
          }
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/85 via-transparent to-[#0B0B0B]/35"
        />
        {/* Subtle signature crimson atmospheric glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#C8102E]/18 blur-[120px]"
        />
      </div>

      {/* Top Crimson Accent Line */}
      <div className="relative z-10 h-[3px] w-full bg-[#C8102E]" />

      {/* Main Editorial Header Content */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-8">
        <Link
          href="/chapters"
          className="inline-flex items-center gap-2 font-code text-xs uppercase tracking-[0.22em] text-white/70 hover:text-[#C8102E] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ALL SEVEN CHAPTERS</span>
        </Link>

        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-code text-xs font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                CHAPTER {chapter.number}
              </span>
              <span className="text-white/30">/</span>
              <span
                className={`px-3 py-0.5 font-code text-[10px] uppercase tracking-[0.2em] ${
                  isReleased
                    ? "bg-[#C8102E] text-white font-semibold"
                    : "bg-white/10 text-white/85 border border-white/20"
                }`}
              >
                {isReleased ? chapter.releaseLabel || "AVAILABLE NOW" : "COMING SOON"}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-[-0.02em] text-white">
              {chapter.name}
            </h1>

            <p className="font-editorial italic text-xl sm:text-2xl text-white/85">
              {chapter.slogan}
            </p>

            <p className="text-base text-white/75 leading-relaxed max-w-2xl pt-1">
              {chapter.story}
            </p>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="p-7 bg-[#111111]/75 backdrop-blur-md border border-white/15 w-full max-w-xs space-y-5">
              <ChapterSymbol symbolKey={chapter.symbolKey} className="w-12 h-12 text-[#C8102E]" />
              <div className="space-y-1.5 border-t border-white/15 pt-4">
                <p className="font-code text-[10px] uppercase tracking-[0.22em] text-white/55">
                  MEANING
                </p>
                <p className="text-sm text-white font-medium">{chapter.meaning}</p>
              </div>
              <div className="space-y-1.5 border-t border-white/15 pt-4">
                <p className="font-code text-[10px] uppercase tracking-[0.22em] text-white/55">
                  SYMBOLISM
                </p>
                <p className="text-xs text-white/75">{chapter.symbolConcept}</p>
              </div>
              <div className="space-y-1.5 border-t border-white/15 pt-4">
                <p className="font-code text-[10px] uppercase tracking-[0.22em] text-white/55">
                  COLOR DIRECTION
                </p>
                <div className="flex items-center gap-2 pt-1">
                  {chapter.colorPalette.map((swatch) => (
                    <span
                      key={swatch.name}
                      title={swatch.name}
                      className="w-4 h-4 rounded-full border border-white/30"
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
                <p className="text-xs text-white/75">{chapter.colorDirection}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
