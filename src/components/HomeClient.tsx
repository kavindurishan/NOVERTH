"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Lock,
  Layers,
  Sparkles,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { Chapter, LookbookItem, PublicProduct, StoreSettings } from "@/types";
import { ProductCard } from "./ProductCard";
import { ChapterSymbol } from "./ChapterSymbol";
import { NewsletterSection } from "./NewsletterSection";

interface HomeClientProps {
  products: PublicProduct[];
  chapters: Chapter[];
  lookbook: LookbookItem[];
  settings: StoreSettings;
}

const MARQUEE_ITEMS = [
  "DROP 001 — THE ORIGIN LIVE NOW",
  "BE YOUR OWN STANDARD",
  "SEVEN CHAPTERS • ONE JOURNEY",
  "STRICTLY LIMITED STOCK • ZERO RESTOCKS",
  "HEAVYWEIGHT CONTEMPORARY STREETWEAR",
  "ISLANDWIDE DELIVERY ACROSS SRI LANKA",
];

const CHAPTER_CARD_BACKDROPS: Record<string, string> = {
  "the-origin": "/images/products/become-oversized-tee-black-back.jpg",
  "the-vision": "/images/products/begin-regular-tee-black-back.jpg",
  "silent-ambition": "/images/products/begin-regular-tee-white-back.jpg",
  "the-struggle": "/images/products/evolve-hoodie-black-back.jpg",
  "the-rise": "/images/products/evolve-hoodie-white-back.jpg",
  limitless: "/images/products/become-oversized-tee-white-back.jpg",
  "the-legacy": "/images/products/evolve-hoodie-black-front.jpg",
};

const HERO_CATEGORY_CONFIG = [
  {
    code: "01",
    key: "BEGIN",
    tag: "BEGIN // REGULAR FIT",
    fallbackTitle: "Crimson Origin Tee",
    fallbackSubtitle: "Tailored heavyweight cotton in signature NOVERTH red.",
    fallbackImage: "/images/products/begin-regular-tee-red-front.jpg",
    shopHref: "/shop?type=REGULAR_TSHIRT",
    matches: (p: PublicProduct) =>
      p.productType === "REGULAR_TSHIRT" || (!p.productType && p.category === "T-SHIRTS"),
  },
  {
    code: "02",
    key: "BECOME",
    tag: "BECOME // OVERSIZED",
    fallbackTitle: "Become Oversized",
    fallbackSubtitle: "Architectural drop-shoulder drape in crisp ivory white.",
    fallbackImage: "/images/products/become-oversized-tee-white-back.jpg",
    shopHref: "/shop?type=OVERSIZED_TSHIRT",
    matches: (p: PublicProduct) =>
      p.productType === "OVERSIZED_TSHIRT" || (!p.productType && p.category === "OVERSIZED"),
  },
  {
    code: "03",
    key: "EVOLVE",
    tag: "EVOLVE // HEAVYWEIGHT",
    fallbackTitle: "Evolve Studio Hoodie",
    fallbackSubtitle: "Structured heavyweight fleece engineered for permanence.",
    fallbackImage: "/images/products/evolve-hoodie-black-back.jpg",
    shopHref: "/shop?type=HOODIE",
    matches: (p: PublicProduct) =>
      p.productType === "HOODIE" || (!p.productType && p.category === "HOODIES"),
  },
] as const;

const ATELIER_STANDARDS = [
  {
    icon: Layers,
    num: "01",
    title: "HEAVYWEIGHT DRAPE",
    desc: "Structured premium cotton silhouettes engineered for shape retention and effortless all-day movement.",
  },
  {
    icon: Sparkles,
    num: "02",
    title: "TAILORED DETAIL",
    desc: "Restrained front insignia paired with bold chapter typography and custom woven neck labels.",
  },
  {
    icon: ShieldCheck,
    num: "03",
    title: "LIMITED EDITIONS",
    desc: "Small numbered batches per chapter with zero restocks. Once a piece sells out, it is permanently archived.",
  },
  {
    icon: Truck,
    num: "04",
    title: "ISLANDWIDE DISPATCH",
    desc: "Tracked domestic courier delivery across all 25 districts of Sri Lanka with clear order verification.",
  },
];

export function HomeClient({ products, chapters, lookbook, settings }: HomeClientProps) {
  const [heroCategoryIdx, setHeroCategoryIdx] = useState(0);
  const [patternIdx, setPatternIdx] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hrs: number;
    min: number;
    sec: number;
  } | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], ["0%", "10%"]);

  const availableProducts = useMemo(
    () => products.filter((p) => p.status === "AVAILABLE" || !p.status),
    [products]
  );

  // Dynamically build BEGIN / BECOME / EVOLVE hero groups from live store products
  const heroCategoryGroups = useMemo(() => {
    return HERO_CATEGORY_CONFIG.map((cfg) => {
      const matched = availableProducts.filter(cfg.matches);
      const patterns =
        matched.length > 0
          ? matched.map((p) => ({
              id: p.id,
              title: p.name,
              subtitle: p.meaning || p.description || cfg.fallbackSubtitle,
              image: p.backImage || p.frontImage || cfg.fallbackImage,
              href: `/products/${p.slug}`,
              designCode: p.designCode,
            }))
          : [
              {
                id: `fallback-${cfg.code}`,
                title: cfg.fallbackTitle,
                subtitle: cfg.fallbackSubtitle,
                image: cfg.fallbackImage,
                href: cfg.shopHref,
                designCode: undefined,
              },
            ];

      return {
        ...cfg,
        count: matched.length,
        patterns,
      };
    });
  }, [availableProducts]);

  const activeCategoryGroup = heroCategoryGroups[heroCategoryIdx] || heroCategoryGroups[0];
  const safePatternIdx = patternIdx % activeCategoryGroup.patterns.length;
  const activePattern = activeCategoryGroup.patterns[safePatternIdx];

  const handleSelectHeroCategory = (idx: number) => {
    setHeroCategoryIdx(idx);
    setPatternIdx(0);
  };

  const handleStepPattern = (delta: number) => {
    const total = activeCategoryGroup.patterns.length;
    if (total <= 1) {
      setHeroCategoryIdx((prev) => (prev + (delta > 0 ? 1 : -1) + heroCategoryGroups.length) % heroCategoryGroups.length);
      setPatternIdx(0);
      return;
    }
    setPatternIdx((prev) => (prev + delta + total) % total);
  };

  // Auto-cycle through every pattern inside BEGIN, then BECOME, then EVOLVE
  useEffect(() => {
    const currentPatternsCount = activeCategoryGroup.patterns.length;
    const timer = setTimeout(() => {
      if (safePatternIdx + 1 < currentPatternsCount) {
        setPatternIdx(safePatternIdx + 1);
      } else {
        setHeroCategoryIdx((prev) => (prev + 1) % heroCategoryGroups.length);
        setPatternIdx(0);
      }
    }, 4500);
    return () => clearTimeout(timer);
  }, [heroCategoryIdx, safePatternIdx, activeCategoryGroup.patterns.length, heroCategoryGroups.length]);

  // Countdown timer
  useEffect(() => {
    if (!settings.dropEndDate) return;
    const update = () => {
      const diff = Math.max(0, new Date(settings.dropEndDate).getTime() - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hrs: Math.floor((diff / (1000 * 60 * 60)) % 24),
        min: Math.floor((diff / (1000 * 60)) % 60),
        sec: Math.floor((diff / 1000) % 60),
      });
    };
    const initTimer = setTimeout(update, 0);
    const interval = setInterval(update, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, [settings.dropEndDate]);

  const originProducts = availableProducts
    .filter((p) => !p.chapterSlug || p.chapterSlug === "the-origin")
    .slice(0, 3);
  const featuredProducts = availableProducts.slice(0, 6);

  const categories = [
    {
      title: "Regular T-Shirts",
      subtitle: "BEGIN — Clean tailored everyday silhouette",
      href: "/shop?type=REGULAR_TSHIRT",
      image: heroCategoryGroups[0].patterns[0].image,
      count: heroCategoryGroups[0].count,
      tag: "01 // BEGIN",
    },
    {
      title: "Oversized T-Shirts",
      subtitle: "BECOME — Drop-shoulder heavyweight drape",
      href: "/shop?type=OVERSIZED_TSHIRT",
      image: heroCategoryGroups[1].patterns[0].image,
      count: heroCategoryGroups[1].count,
      tag: "02 // BECOME",
    },
    {
      title: "Hoodies",
      subtitle: "EVOLVE — Structured heavyweight studio fleece",
      href: "/shop?type=HOODIE",
      image: heroCategoryGroups[2].patterns[0].image,
      count: heroCategoryGroups[2].count,
      tag: "03 // EVOLVE",
    },
  ];

  const activeChapter = chapters[activeChapterIdx] || chapters[0];

  const countdownUnits = [
    { label: "DAYS", value: timeLeft?.days ?? null },
    { label: "HRS", value: timeLeft?.hrs ?? null },
    { label: "MIN", value: timeLeft?.min ?? null },
    { label: "SEC", value: timeLeft?.sec ?? null, highlight: true },
  ];

  return (
    <div className="bg-white text-[#111111]">
      {/* SECTION 1: EDITORIAL SPLIT-SCREEN HERO (WHITE + SIGNATURE CRIMSON) */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-[#E7E4DF] bg-white"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Editorial Copy & Controls */}
            <div className="lg:col-span-6 space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-3"
              >
                <span className="w-8 h-[2px] bg-[#C8102E]" />
                <span className="font-code text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                  {settings.dropTitle || "DROP 001 — THE ORIGIN"}
                </span>
              </motion.div>

              <div className="space-y-2">
                <div className="overflow-hidden">
                  <motion.h1
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="font-display text-[44px] sm:text-6xl xl:text-[82px] font-bold uppercase tracking-[-0.03em] leading-[0.94] text-[#111111]"
                  >
                    BE YOUR OWN
                  </motion.h1>
                </div>
                <div className="overflow-hidden">
                  <motion.span
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="block font-display text-[44px] sm:text-6xl xl:text-[82px] font-bold uppercase tracking-[-0.03em] leading-[0.94] text-[#C8102E]"
                  >
                    STANDARD.
                  </motion.span>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16, ease: "easeOut" }}
                className="space-y-3 max-w-lg"
              >
                <p className="font-editorial italic text-xl sm:text-2xl text-[#111111]/85 leading-snug">
                  Define yourself. Create your own path. Become who you choose to be.
                </p>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Contemporary Sri Lankan streetwear crafted across Seven Chapters. Clean silhouettes,
                  heavyweight fabrics, strictly limited editions.
                </p>
              </motion.div>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: "easeOut" }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1"
              >
                <Link
                  href="/shop"
                  className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-all duration-300"
                >
                  <span>SHOP COLLECTION</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  href="/chapters"
                  className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-white border border-[#111111] hover:bg-[#111111] text-[#111111] hover:text-white font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-all duration-300"
                >
                  <span>7 CHAPTERS</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </motion.div>

              {/* Minimalist Drop Countdown Strip */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.34 }}
                className="pt-5 border-t border-[#E7E4DF] flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <span className="font-code text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8102E] block">
                    LIMITED DROP WINDOW
                  </span>
                  <span className="font-code text-[11px] text-[#57534E]">
                    No restocks once vaulted
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {countdownUnits.map((unit) => (
                    <div
                      key={unit.label}
                      className="w-14 py-2 bg-[#F8F7F5] border border-[#E7E4DF] text-center"
                    >
                      <span
                        className={`font-display text-lg font-bold tabular-nums block leading-none ${
                          unit.highlight ? "text-[#C8102E]" : "text-[#111111]"
                        }`}
                      >
                        {unit.value !== null ? String(unit.value).padStart(2, "0") : "--"}
                      </span>
                      <span className="font-code text-[8px] uppercase tracking-[0.18em] text-[#8C8680] mt-1 block">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right: Interactive Editorial Lookbook Switcher */}
            <div className="lg:col-span-6">
              <div className="relative">
                {/* Main Runway Frame */}
                <div className="relative aspect-[4/5] sm:aspect-[5/6] max-h-[640px] w-full overflow-hidden bg-[#F4F2EF] border border-[#E7E4DF]">
                  <motion.div style={{ y: heroImageY }} className="w-full h-full">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={`${activeCategoryGroup.code}-${activePattern.id}`}
                        src={activePattern.image}
                        alt={activePattern.title}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="w-full h-full object-cover"
                      />
                    </AnimatePresence>
                  </motion.div>

                  {/* Top-Left Editorial Tag & Top-Right Pattern Controls */}
                  <div className="absolute top-4 inset-x-4 z-10 flex items-center justify-between gap-2">
                    <span className="px-3 py-1.5 bg-white/95 backdrop-blur-sm border border-[#E7E4DF] font-code text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8102E]">
                      {activeCategoryGroup.tag}
                    </span>

                    {activeCategoryGroup.patterns.length > 1 && (
                      <div className="flex items-center gap-1 bg-white/95 backdrop-blur-sm border border-[#E7E4DF] p-0.5">
                        <button
                          type="button"
                          onClick={() => handleStepPattern(-1)}
                          aria-label="Previous pattern"
                          className="w-7 h-7 flex items-center justify-center text-[#111111] hover:text-[#C8102E] hover:bg-[#FDF2F4] transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-code text-[9px] font-semibold tabular-nums tracking-[0.16em] text-[#57534E] px-1.5">
                          {String(safePatternIdx + 1).padStart(2, "0")}/
                          {String(activeCategoryGroup.patterns.length).padStart(2, "0")}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStepPattern(1)}
                          aria-label="Next pattern"
                          className="w-7 h-7 flex items-center justify-center text-[#111111] hover:text-[#C8102E] hover:bg-[#FDF2F4] transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Floating Bottom Look Card */}
                  <div className="absolute inset-x-4 bottom-4 z-10 bg-white/95 backdrop-blur-md border border-[#E7E4DF] p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-code text-[10px] uppercase tracking-[0.22em] text-[#8C8680]">
                          {activeCategoryGroup.key} — PATTERN{" "}
                          {String(safePatternIdx + 1).padStart(2, "0")} /{" "}
                          {String(activeCategoryGroup.patterns.length).padStart(2, "0")}
                        </p>
                        <h2 className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.02em] text-[#111111] truncate">
                          {activePattern.title}
                        </h2>
                        <p className="text-xs text-[#57534E] truncate">{activePattern.subtitle}</p>
                      </div>
                      <Link
                        href={activePattern.href}
                        className="w-10 h-10 bg-[#C8102E] hover:bg-[#9E0B22] text-white flex items-center justify-center shrink-0 transition-colors"
                        aria-label={`Explore ${activePattern.title}`}
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>

                    {/* Pattern Selector Pills inside the active category */}
                    {activeCategoryGroup.patterns.length > 1 && (
                      <div className="flex items-center gap-1.5 pt-2 border-t border-[#E7E4DF]">
                        {activeCategoryGroup.patterns.map((pat, pIdx) => {
                          const isPatActive = pIdx === safePatternIdx;
                          return (
                            <button
                              key={pat.id}
                              type="button"
                              onClick={() => setPatternIdx(pIdx)}
                              aria-label={`Show ${pat.title}`}
                              title={pat.title}
                              className={`h-1.5 transition-all duration-300 cursor-pointer ${
                                isPatActive
                                  ? "flex-[2] bg-[#C8102E]"
                                  : "flex-1 bg-[#E7E4DF] hover:bg-[#111111]/40"
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Category Switcher Tabs (BEGIN / BECOME / EVOLVE) */}
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {heroCategoryGroups.map((group, idx) => {
                    const isCurrent = idx === heroCategoryIdx;
                    const displayTitle = isCurrent
                      ? activePattern.title
                      : group.patterns[0].title;
                    return (
                      <button
                        key={group.code}
                        type="button"
                        onClick={() => handleSelectHeroCategory(idx)}
                        className={`relative text-left px-3 py-2.5 border transition-colors cursor-pointer ${
                          isCurrent
                            ? "bg-[#FDF2F4] border-[#C8102E]"
                            : "bg-[#F8F7F5] border-[#E7E4DF] hover:border-[#111111]/40"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`font-code text-[9px] uppercase tracking-[0.2em] block ${
                              isCurrent ? "text-[#C8102E] font-semibold" : "text-[#8C8680]"
                            }`}
                          >
                            {group.code} // {group.key}
                          </span>
                          <span
                            className={`font-code text-[8px] tabular-nums uppercase tracking-wider px-1 py-0.5 ${
                              isCurrent
                                ? "bg-[#C8102E] text-white"
                                : "bg-[#E7E4DF]/70 text-[#57534E]"
                            }`}
                          >
                            {group.patterns.length}
                          </span>
                        </div>
                        <span className="font-display text-xs font-semibold uppercase text-[#111111] truncate block mt-0.5">
                          {displayTitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SIGNATURE CRIMSON MARQUEE */}
      <div className="bg-[#C8102E] text-white py-3.5 overflow-hidden">
        <div className="animate-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <div key={`${text}-${idx}`} className="flex items-center gap-8 pr-8 shrink-0">
              <span className="font-code text-[11px] font-medium uppercase tracking-[0.28em]">
                {text}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: CHAPTER 01 — THE ORIGIN COLLECTION */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF] bg-white">
        <div className="max-w-[1380px] mx-auto space-y-12">
          <div className="grid lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2.5">
                <div className="w-8 h-8 flex items-center justify-center bg-[#FDF2F4] border border-[#F5C6CE] text-[#C8102E]">
                  <ChapterSymbol symbolKey="origin" className="w-4 h-4" />
                </div>
                <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                  FEATURED COLLECTION // DROP 001
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.02em] text-[#111111]">
                CHAPTER 01 — THE ORIGIN
              </h2>
              <p className="font-editorial italic text-xl sm:text-2xl text-[#57534E]">
                Everything Begins Somewhere.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm text-[#57534E] leading-relaxed">
                THE ORIGIN represents the courage to start, the freedom to redefine yourself, and
                the first step towards becoming who you are meant to be.
              </p>
              <Link
                href="/chapters/the-origin"
                className="inline-flex items-center gap-2 font-subheading text-xs font-semibold uppercase tracking-[0.22em] text-[#C8102E] border-b border-[#C8102E] pb-1 hover:text-[#111111] hover:border-[#111111] transition-colors"
              >
                <span>EXPLORE THE ORIGIN</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {originProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {originProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          ) : (
            <div className="p-10 bg-[#F8F7F5] border border-[#E7E4DF] text-center">
              <p className="font-code text-xs uppercase tracking-[0.2em] text-[#57534E]">
                Chapter 01 pieces are being prepared. Publish verified products in the Admin Dashboard.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: SHOP BY SILHOUETTE (WARM CHALK SURFACE) */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF] bg-[#F8F7F5]">
        <div className="max-w-[1380px] mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                SILHOUETTES
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.01em] text-[#111111] mt-1.5">
                SHOP BY CATEGORY
              </h2>
            </div>
            <Link
              href="/shop"
              className="font-code text-xs uppercase tracking-[0.2em] text-[#111111] hover:text-[#C8102E] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>VIEW ALL PIECES</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((cat, idx) => (
              <motion.div
                key={cat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
              >
                <Link
                  href={cat.href}
                  className="group relative aspect-[4/5] overflow-hidden bg-white border border-[#E7E4DF] hover:border-[#C8102E] transition-colors duration-300 block"
                >
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/80 via-[#111111]/15 to-transparent" />

                  <div className="absolute top-4 left-4">
                    <span className="px-2.5 py-1 bg-white/95 font-code text-[9px] font-semibold uppercase tracking-[0.22em] text-[#C8102E]">
                      {cat.tag}
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4 text-white">
                    <div>
                      <p className="font-code text-[10px] uppercase tracking-[0.22em] text-white/75">
                        {cat.count > 0 ? `${cat.count} AVAILABLE` : "UPCOMING"}
                      </p>
                      <h3 className="font-display text-2xl font-bold uppercase tracking-[0.02em] mt-1">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-white/80 mt-1">{cat.subtitle}</p>
                    </div>
                    <span className="w-10 h-10 bg-white text-[#111111] group-hover:bg-[#C8102E] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: INTERACTIVE SEVEN CHAPTERS EDITORIAL INDEX */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF] bg-white">
        <div className="max-w-[1380px] mx-auto space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                THE NOVERTH ARCHIVE
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.02em] text-[#111111]">
                THE SEVEN CHAPTERS
              </h2>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Seven Chapters. One Journey. Your Legacy. Hover or select any chapter to preview its
                story, symbolism, and palette.
              </p>
            </div>
            <Link
              href="/chapters"
              className="inline-flex items-center gap-2 font-subheading text-xs font-semibold uppercase tracking-[0.22em] text-[#111111] border border-[#111111] hover:bg-[#C8102E] hover:border-[#C8102E] hover:text-white px-6 py-3.5 transition-colors self-start lg:self-auto"
            >
              <span>ALL 7 CHAPTERS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left: Interactive Chapter List */}
            <div className="lg:col-span-7 divide-y divide-[#E7E4DF] border-y border-[#E7E4DF]">
              {chapters.map((chapter, idx) => {
                const isSelected = idx === activeChapterIdx;
                const released = chapter.status === "AVAILABLE";
                return (
                  <Link
                    key={chapter.slug}
                    href={`/chapters/${chapter.slug}`}
                    onMouseEnter={() => setActiveChapterIdx(idx)}
                    onFocus={() => setActiveChapterIdx(idx)}
                    className={`group relative flex items-center justify-between gap-4 py-5 px-4 transition-colors ${
                      isSelected ? "bg-[#FDF2F4]/70" : "hover:bg-[#F8F7F5]"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="chapter-active-bar"
                        className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#C8102E]"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      />
                    )}

                    <div className="flex items-center gap-5 min-w-0">
                      <span
                        className={`font-code text-xs font-semibold tracking-[0.2em] ${
                          isSelected ? "text-[#C8102E]" : "text-[#8C8680]"
                        }`}
                      >
                        {chapter.number}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.03em] text-[#111111] group-hover:text-[#C8102E] transition-colors truncate">
                          {chapter.name}
                        </h3>
                        <p className="text-xs text-[#57534E] truncate">{chapter.meaning}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`px-2.5 py-0.5 font-code text-[9px] uppercase tracking-[0.18em] ${
                          released
                            ? "bg-[#C8102E] text-white font-semibold"
                            : "bg-[#F4F2EF] text-[#57534E] border border-[#E7E4DF]"
                        }`}
                      >
                        {released ? "LIVE NOW" : "UPCOMING"}
                      </span>
                      {released ? (
                        <ArrowUpRight className="w-4 h-4 text-[#C8102E]" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#8C8680]" />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Right: Sticky Live Chapter Preview Card */}
            {activeChapter && (
              <div className="lg:col-span-5 lg:sticky lg:top-28">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeChapter.slug}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="bg-[#F8F7F5] border border-[#E7E4DF] overflow-hidden"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#F4F2EF]">
                      <img
                        src={
                          activeChapter.coverImage ||
                          CHAPTER_CARD_BACKDROPS[activeChapter.slug] ||
                          "/images/editorial/hero-chapters.jpg"
                        }
                        alt={activeChapter.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-4 left-4 w-11 h-11 bg-white/95 border border-[#E7E4DF] flex items-center justify-center text-[#C8102E]">
                        <ChapterSymbol symbolKey={activeChapter.symbolKey} className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="font-code text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8102E]">
                          CHAPTER {activeChapter.number}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {activeChapter.colorPalette.map((sw) => (
                            <span
                              key={sw.name}
                              title={sw.name}
                              className="w-3.5 h-3.5 rounded-full border border-[#D4CFC8]"
                              style={{ backgroundColor: sw.hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-display text-2xl font-bold uppercase text-[#111111]">
                          {activeChapter.name}
                        </h3>
                        <p className="font-editorial italic text-base text-[#57534E] mt-0.5">
                          {activeChapter.slogan}
                        </p>
                      </div>

                      <p className="text-xs text-[#57534E] leading-relaxed line-clamp-3">
                        {activeChapter.story}
                      </p>

                      <Link
                        href={`/chapters/${activeChapter.slug}`}
                        className="inline-flex items-center gap-2 font-subheading text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C8102E] hover:text-[#111111] transition-colors pt-1"
                      >
                        <span>
                          {activeChapter.status === "AVAILABLE"
                            ? "SHOP THIS CHAPTER"
                            : "READ CHAPTER STORY"}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 7: SIGNATURE CRIMSON BRAND PHILOSOPHY BANNER */}
      <section className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#C8102E] text-white">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/images/editorial/hero-story.jpg"
            alt="NOVERTH Philosophy"
            loading="lazy"
            className="w-full h-full object-cover opacity-15 mix-blend-multiply grayscale"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-4xl mx-auto text-center space-y-6"
        >
          <span className="inline-block font-code text-[11px] uppercase tracking-[0.3em] text-white/80">
            BRAND PHILOSOPHY
          </span>
          <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-[-0.02em] leading-[0.98]">
            MORE THAN CLOTHING.
          </h2>
          <p className="font-editorial italic text-2xl sm:text-3xl text-white/95 max-w-2xl mx-auto leading-snug">
            Every piece carries a meaning. Every chapter tells a story. Every journey leaves a mark.
          </p>
          <div className="pt-4">
            <Link
              href="/our-story"
              className="inline-flex items-center gap-3 px-8 py-4 bg-white hover:bg-[#F8F7F5] text-[#C8102E] font-subheading text-xs font-bold uppercase tracking-[0.22em] transition-colors"
            >
              <span>READ OUR STORY</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* SECTION 8: FEATURED PIECES */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF] bg-white">
        <div className="max-w-[1380px] mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                VERIFIED RELEASES
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.01em] text-[#111111] mt-1.5">
                FEATURED PIECES
              </h2>
            </div>
            <Link
              href="/shop"
              className="font-code text-xs uppercase tracking-[0.2em] text-[#111111] hover:text-[#C8102E] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>SHOP FULL CATALOG</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: ATELIER STANDARDS */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF] bg-[#F8F7F5]">
        <div className="max-w-[1380px] mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                THE NOVERTH STANDARD
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.01em] text-[#111111] mt-1.5">
                CRAFTED WITH INTENT
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ATELIER_STANDARDS.map((spec) => {
              const Icon = spec.icon;
              return (
                <div
                  key={spec.title}
                  className="p-6 bg-white border border-[#E7E4DF] hover:border-[#C8102E] transition-colors space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-code text-xs font-bold tracking-[0.2em] text-[#C8102E]">
                      {spec.num}
                    </span>
                    <Icon className="w-4 h-4 text-[#111111]" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-bold uppercase tracking-[0.04em] text-[#111111]">
                      {spec.title}
                    </h3>
                    <p className="text-xs text-[#57534E] leading-relaxed">{spec.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 10: EDITORIAL LOOKBOOK */}
      {lookbook.length > 0 && (
        <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-[1380px] mx-auto space-y-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                  EDITORIAL ARCHIVE
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.01em] text-[#111111] mt-1.5">
                  LOOKBOOK
                </h2>
              </div>
              <Link
                href="/lookbook"
                className="font-code text-xs uppercase tracking-[0.2em] text-[#111111] hover:text-[#C8102E] inline-flex items-center gap-1.5 transition-colors"
              >
                <span>VIEW FULL LOOKBOOK</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {lookbook.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href="/lookbook"
                  className="group relative aspect-[3/4] overflow-hidden bg-[#F4F2EF] border border-[#E7E4DF] block"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="font-code text-[10px] uppercase tracking-[0.22em] text-white">
                      {item.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 11: CRIMSON INNER CIRCLE NEWSLETTER */}
      <NewsletterSection />
    </div>
  );
}
