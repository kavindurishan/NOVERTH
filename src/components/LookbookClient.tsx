"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, ZoomIn } from "lucide-react";
import type { Chapter, LookbookItem } from "@/types";
import { PageHeroBanner } from "./PageHeroBanner";

interface LookbookClientProps {
  items: LookbookItem[];
  chapters: Chapter[];
}

export function LookbookClient({ items, chapters }: LookbookClientProps) {
  const [selectedChapter, setSelectedChapter] = useState("ALL");
  const [activePhoto, setActivePhoto] = useState<LookbookItem | null>(null);

  const filtered =
    selectedChapter === "ALL"
      ? items
      : items.filter((i) => i.chapterSlug === selectedChapter);

  return (
    <div className="bg-white text-[#111111]">
      <PageHeroBanner
        image="/images/editorial/hero-lookbook.jpg"
        imageAlt="NOVERTH Editorial Lookbook Campaign"
        eyebrow="EDITORIAL PHOTOGRAPHY"
        title="LOOKBOOK"
        description="Visual studies from the NOVERTH archive. Wear your journey."
      >
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={() => setSelectedChapter("ALL")}
            className={`px-4 py-2 font-code text-[11px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
              selectedChapter === "ALL"
                ? "bg-[#C8102E] text-white border-[#C8102E] font-semibold"
                : "bg-white border-[#E7E4DF] text-[#57534E] hover:border-[#C8102E] hover:text-[#111111]"
            }`}
          >
            ALL CHAPTERS
          </button>
          {chapters.map((ch) => (
            <button
              key={ch.slug}
              type="button"
              onClick={() => setSelectedChapter(ch.slug)}
              className={`px-4 py-2 font-code text-[11px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
                selectedChapter === ch.slug
                  ? "bg-[#C8102E] text-white border-[#C8102E] font-semibold"
                  : "bg-white border-[#E7E4DF] text-[#57534E] hover:border-[#C8102E] hover:text-[#111111]"
              }`}
            >
              {ch.number} — {ch.name}
            </button>
          ))}
        </div>
      </PageHeroBanner>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1380px] mx-auto">
          {filtered.length === 0 ? (
            <div className="p-16 bg-[#F8F7F5] border border-[#E7E4DF] text-center space-y-4">
              <p className="font-code text-xs uppercase tracking-[0.22em] text-[#111111]">
                EDITORIAL PHOTOGRAPHY COMING SOON
              </p>
              <p className="text-sm text-[#57534E] max-w-md mx-auto">
                Campaign photography for this chapter has not been published yet.
              </p>
              <Link
                href="/chapters"
                className="inline-block mt-2 px-6 py-3 border border-[#111111] hover:bg-[#C8102E] hover:border-[#C8102E] hover:text-white font-code text-xs uppercase tracking-[0.2em] transition-colors"
              >
                EXPLORE THE CHAPTERS
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filtered.map((item) => (
                <figure
                  key={item.id}
                  onClick={() => setActivePhoto(item)}
                  className="bg-white border border-[#E7E4DF] hover:border-[#C8102E] overflow-hidden group cursor-pointer transition-colors"
                >
                  <div className="aspect-[4/5] overflow-hidden relative bg-[#F4F2EF]">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-[#111111]/0 group-hover:bg-[#111111]/20 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-[#C8102E]">
                        <ZoomIn className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                  <figcaption className="p-5 space-y-1">
                    <p className="font-code text-[10px] uppercase tracking-[0.22em] text-[#C8102E]">
                      {item.chapterSlug.replace("-", " ")}
                    </p>
                    <h2 className="font-display text-base font-semibold uppercase tracking-[0.04em] text-[#111111]">
                      {item.title}
                    </h2>
                    {item.caption && (
                      <p className="text-xs text-[#57534E] leading-relaxed">{item.caption}</p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-white/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white border border-[#E7E4DF] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-white border border-[#E7E4DF] hover:border-[#C8102E] flex items-center justify-center text-[#111111] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="max-h-[75vh] overflow-hidden bg-[#F4F2EF] flex items-center justify-center">
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="w-full max-h-[75vh] object-contain"
              />
            </div>
            <div className="p-6 border-t border-[#E7E4DF] space-y-1">
              <p className="font-code text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8102E]">
                {activePhoto.chapterSlug.replace("-", " ")}
              </p>
              <h3 className="font-display text-lg font-bold uppercase text-[#111111]">
                {activePhoto.title}
              </h3>
              {activePhoto.caption && (
                <p className="text-xs text-[#57534E] leading-relaxed">{activePhoto.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
