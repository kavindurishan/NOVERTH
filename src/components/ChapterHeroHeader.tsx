"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { Chapter, LookbookItem, PublicProduct } from "@/types";
import { ChapterSymbol } from "./ChapterSymbol";

interface ChapterHeroHeaderProps {
  chapter: Chapter;
  products: PublicProduct[];
  lookbook: LookbookItem[];
}

interface HeroFrame {
  id: string;
  src: string;
  label: string;
  sublabel?: string;
  href?: string;
}

const CHAPTER_FALLBACK_GALLERY: Record<string, HeroFrame[]> = {
  "the-origin": [
    {
      id: "origin-1",
      src: "/images/products/become-oversized-tee-white-back.jpg",
      label: "BECOME // OVERSIZED",
      sublabel: "Drop 001 — Signature Back Graphic",
    },
    {
      id: "origin-2",
      src: "/images/products/begin-regular-tee-red-front.jpg",
      label: "BEGIN // CRIMSON",
      sublabel: "Signature NOVERTH Red Edition",
    },
    {
      id: "origin-3",
      src: "/images/products/evolve-hoodie-black-back.jpg",
      label: "EVOLVE // HEAVYWEIGHT",
      sublabel: "Structured Studio Fleece",
    },
    {
      id: "origin-4",
      src: "/images/products/begin-regular-tee-black-back.jpg",
      label: "BEGIN // NOIR",
      sublabel: "Heavyweight Everyday Silhouette",
    },
  ],
  "the-vision": [
    {
      id: "vision-1",
      src: "/images/editorial/hero-chapters.jpg",
      label: "CHAPTER 02 // VISION",
      sublabel: "Editorial Preview",
    },
    {
      id: "vision-2",
      src: "/images/products/begin-regular-tee-black-back.jpg",
      label: "STUDY 01",
      sublabel: "Clarity in Monochrome",
    },
    {
      id: "vision-3",
      src: "/images/products/evolve-hoodie-white-back.jpg",
      label: "STUDY 02",
      sublabel: "Architectural Drape",
    },
  ],
  "silent-ambition": [
    {
      id: "ambition-1",
      src: "/images/editorial/hero-lookbook.jpg",
      label: "CHAPTER 03 // SILENT AMBITION",
      sublabel: "Editorial Preview",
    },
    {
      id: "ambition-2",
      src: "/images/products/begin-regular-tee-white-back.jpg",
      label: "STUDY 01",
      sublabel: "Restrained Precision",
    },
    {
      id: "ambition-3",
      src: "/images/products/become-oversized-tee-black-back.jpg",
      label: "STUDY 02",
      sublabel: "Shadow Silhouette",
    },
  ],
  "the-struggle": [
    {
      id: "struggle-1",
      src: "/images/products/evolve-hoodie-black-back.jpg",
      label: "CHAPTER 04 // THE STRUGGLE",
      sublabel: "Heavyweight Resolve",
    },
    {
      id: "struggle-2",
      src: "/images/editorial/hero-story.jpg",
      label: "EDITORIAL ARCHIVE",
      sublabel: "Built Through Friction",
    },
  ],
  "the-rise": [
    {
      id: "rise-1",
      src: "/images/products/evolve-hoodie-white-back.jpg",
      label: "CHAPTER 05 // THE RISE",
      sublabel: "Elevated Form",
    },
    {
      id: "rise-2",
      src: "/images/editorial/hero-shop.jpg",
      label: "EDITORIAL ARCHIVE",
      sublabel: "Upward Momentum",
    },
  ],
  limitless: [
    {
      id: "limitless-1",
      src: "/images/products/become-oversized-tee-white-back.jpg",
      label: "CHAPTER 06 // LIMITLESS",
      sublabel: "Unbound Proportions",
    },
    {
      id: "limitless-2",
      src: "/images/editorial/hero-chapters.jpg",
      label: "EDITORIAL ARCHIVE",
      sublabel: "Beyond Standard",
    },
  ],
  "the-legacy": [
    {
      id: "legacy-1",
      src: "/images/products/evolve-hoodie-black-front.jpg",
      label: "CHAPTER 07 // THE LEGACY",
      sublabel: "Permanent Archive",
    },
    {
      id: "legacy-2",
      src: "/images/editorial/hero-lookbook.jpg",
      label: "EDITORIAL ARCHIVE",
      sublabel: "Timeless Statement",
    },
  ],
};

export function ChapterHeroHeader({
  chapter,
  products,
  lookbook,
}: ChapterHeroHeaderProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const isReleased = chapter.status === "AVAILABLE";

  // Build rich dynamic photo collection from chapter's live products + lookbook + coverImage
  const frames = useMemo<HeroFrame[]>(() => {
    const list: HeroFrame[] = [];
    const seen = new Set<string>();

    const addFrame = (frame: HeroFrame) => {
      if (!frame.src || seen.has(frame.src)) return;
      seen.add(frame.src);
      list.push(frame);
    };

    if (chapter.coverImage) {
      addFrame({
        id: `cover-${chapter.slug}`,
        src: chapter.coverImage,
        label: `CHAPTER ${chapter.number} // ${chapter.name}`,
        sublabel: chapter.slogan,
      });
    }

    // Add live products in this chapter (back print first, then front)
    for (const p of products) {
      if (p.backImage) {
        addFrame({
          id: `prod-back-${p.id}`,
          src: p.backImage,
          label: p.name,
          sublabel: p.meaning || p.designCode || "Chapter Piece",
          href: `/products/${p.slug}`,
        });
      }
      if (p.frontImage && list.length < 6) {
        addFrame({
          id: `prod-front-${p.id}`,
          src: p.frontImage,
          label: `${p.name} — Front`,
          sublabel: p.fit || p.fabric || "Detail View",
          href: `/products/${p.slug}`,
        });
      }
    }

    // Add chapter lookbook items
    for (const item of lookbook) {
      if (item.imageUrl) {
        addFrame({
          id: `lb-${item.id}`,
          src: item.imageUrl,
          label: item.title || `LOOKBOOK // ${chapter.name}`,
          sublabel: item.caption || "Editorial Look",
        });
      }
    }

    // Ensure a rich collection even for unreleased chapters
    const fallbacks =
      CHAPTER_FALLBACK_GALLERY[chapter.slug] || CHAPTER_FALLBACK_GALLERY["the-origin"];
    if (list.length === 0) {
      for (const fb of fallbacks) {
        addFrame(fb);
      }
    }

    return list.slice(0, 6);
  }, [chapter, products, lookbook]);

  const safeIdx = activeIdx % frames.length;
  const activeFrame = frames[safeIdx];

  // Auto-cycle campaign photo collection
  useEffect(() => {
    if (frames.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % frames.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [frames.length]);

  const stepFrame = (delta: number) => {
    setActiveIdx((prev) => (prev + delta + frames.length) % frames.length);
  };

  return (
    <section className="relative overflow-hidden border-b border-[#111111] bg-[#111111] text-white">
      {/* Cinematic Animated Background Backdrop synced to active frame */}
      <div className="absolute inset-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={`bg-${activeFrame.id}`}
            src={activeFrame.src}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 0.34, scale: 1.04 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="w-full h-full object-cover object-center blur-[3px]"
          />
        </AnimatePresence>

        {/* Rich editorial gradient scrim for razor-sharp text legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#111111]/95 via-[#111111]/82 to-[#111111]/55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-transparent to-[#111111]/45"
        />
        {/* Subtle signature crimson atmospheric glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#C8102E]/18 blur-[120px]"
        />
      </div>

      {/* Top Crimson Accent Line */}
      <div className="relative z-10 h-[3px] w-full bg-[#C8102E]" />

      {/* Main Content */}
      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 space-y-8">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/chapters"
            className="inline-flex items-center gap-2 font-code text-xs uppercase tracking-[0.22em] text-white/70 hover:text-[#C8102E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ALL SEVEN CHAPTERS</span>
          </Link>

          <span className="inline-flex items-center gap-2 font-code text-[10px] uppercase tracking-[0.24em] text-white/60">
            <Sparkles className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>NOVERTH ARCHIVE // {frames.length} VISUALS</span>
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT: Editorial Story & Chapter Dossier */}
          <div className="lg:col-span-7 space-y-6">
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

            <div className="space-y-3">
              <h1 className="font-display text-4xl sm:text-6xl xl:text-7xl font-bold uppercase tracking-[-0.025em] leading-[0.95] text-white">
                {chapter.name}
              </h1>

              <p className="font-editorial italic text-xl sm:text-2xl text-white/85">
                {chapter.slogan}
              </p>

              <p className="text-sm sm:text-base text-white/70 leading-relaxed max-w-xl pt-1">
                {chapter.story}
              </p>
            </div>

            {/* Frosted Architectural Chapter Dossier Strip (Symbol + Meaning + Palette) */}
            <div className="grid sm:grid-cols-3 gap-4 pt-5 border-t border-white/15">
              <div className="p-4 bg-white/[0.05] backdrop-blur-md border border-white/10 space-y-2">
                <div className="flex items-center gap-2">
                  <ChapterSymbol
                    symbolKey={chapter.symbolKey}
                    className="w-6 h-6 text-[#C8102E] shrink-0"
                  />
                  <span className="font-code text-[9px] uppercase tracking-[0.22em] text-white/55">
                    MEANING
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-white font-medium leading-snug">
                  {chapter.meaning}
                </p>
              </div>

              <div className="p-4 bg-white/[0.05] backdrop-blur-md border border-white/10 space-y-1.5">
                <p className="font-code text-[9px] uppercase tracking-[0.22em] text-white/55">
                  SYMBOLISM
                </p>
                <p className="text-xs text-white/80 leading-relaxed">{chapter.symbolConcept}</p>
              </div>

              <div className="p-4 bg-white/[0.05] backdrop-blur-md border border-white/10 space-y-2">
                <p className="font-code text-[9px] uppercase tracking-[0.22em] text-white/55">
                  COLOR DIRECTION
                </p>
                <div className="flex items-center gap-2">
                  {chapter.colorPalette.map((swatch) => (
                    <span
                      key={swatch.name}
                      title={swatch.name}
                      className="w-4 h-4 rounded-full border border-white/30"
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-white/75">{chapter.colorDirection}</p>
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Editorial Photo Collection Showcase */}
          <div className="lg:col-span-5 space-y-3">
            {/* Featured Frame */}
            <div className="relative aspect-[4/5] max-h-[500px] w-full overflow-hidden bg-[#1A1A1A] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeFrame.id}
                  src={activeFrame.src}
                  alt={activeFrame.label}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>

              {/* Top Overlay: Frame Counter & Controls */}
              <div className="absolute top-3.5 inset-x-3.5 z-10 flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 bg-[#111111]/85 backdrop-blur-md border border-white/15 font-code text-[10px] font-semibold uppercase tracking-[0.22em] text-white">
                  CH.{chapter.number} // {String(safeIdx + 1).padStart(2, "0")}/
                  {String(frames.length).padStart(2, "0")}
                </span>

                {frames.length > 1 && (
                  <div className="flex items-center gap-1 bg-[#111111]/85 backdrop-blur-md border border-white/15 p-0.5">
                    <button
                      type="button"
                      onClick={() => stepFrame(-1)}
                      aria-label="Previous visual"
                      className="w-7 h-7 flex items-center justify-center text-white/80 hover:text-white hover:bg-[#C8102E] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepFrame(1)}
                      aria-label="Next visual"
                      className="w-7 h-7 flex items-center justify-center text-white/80 hover:text-white hover:bg-[#C8102E] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Caption Card */}
              <div className="absolute inset-x-3.5 bottom-3.5 z-10 bg-[#111111]/85 backdrop-blur-md border border-white/15 px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-sm sm:text-base font-bold uppercase tracking-[0.03em] text-white truncate">
                    {activeFrame.label}
                  </p>
                  {activeFrame.sublabel && (
                    <p className="font-code text-[10px] uppercase tracking-[0.16em] text-white/65 truncate mt-0.5">
                      {activeFrame.sublabel}
                    </p>
                  )}
                </div>
                {activeFrame.href && (
                  <Link
                    href={activeFrame.href}
                    aria-label={`View ${activeFrame.label}`}
                    className="w-9 h-9 bg-[#C8102E] hover:bg-[#9E0B22] text-white flex items-center justify-center shrink-0 transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>

            {/* Clickable Photo Collection Strip */}
            {frames.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {frames.map((frame, idx) => {
                  const isCurrent = idx === safeIdx;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`Show ${frame.label}`}
                      className={`relative aspect-square overflow-hidden border transition-all duration-300 cursor-pointer ${
                        isCurrent
                          ? "border-[#C8102E] ring-1 ring-[#C8102E] opacity-100"
                          : "border-white/15 opacity-55 hover:opacity-95"
                      }`}
                    >
                      <img
                        src={frame.src}
                        alt={frame.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
