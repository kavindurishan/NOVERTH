"use client";

import React from "react";
import { motion } from "framer-motion";

interface PageHeroBannerProps {
  image: string;
  imageAlt: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  description?: string;
  align?: "left" | "center";
  compact?: boolean;
  children?: React.ReactNode;
}

export function PageHeroBanner({
  image,
  imageAlt,
  eyebrow,
  title,
  subtitle,
  description,
  align = "left",
  compact = false,
  children,
}: PageHeroBannerProps) {
  const isCentered = align === "center";

  return (
    <section
      className={`relative overflow-hidden border-b border-[#E7E4DF] bg-[#F8F7F5] ${
        compact ? "py-12 sm:py-16" : "py-16 sm:py-24"
      } px-4 sm:px-6 lg:px-8`}
    >
      {/* Soft architectural image whisper */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={image}
          alt={imageAlt}
          className="w-full h-full object-cover object-center opacity-[0.09] grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F8F7F5] via-[#F8F7F5]/90 to-[#F8F7F5]/60" />
      </div>

      <div
        className={`relative z-10 max-w-[1380px] mx-auto ${
          isCentered ? "text-center flex flex-col items-center" : ""
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4 max-w-3xl"
        >
          <div
            className={`inline-flex items-center gap-2.5 ${
              isCentered ? "justify-center" : ""
            }`}
          >
            <span className="w-6 h-[2px] bg-[#C8102E]" />
            <span className="font-code text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
              {eyebrow}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-[-0.02em] leading-[1.02] text-[#111111]">
            {title}
          </h1>

          {subtitle && (
            <p className="font-editorial italic text-lg sm:text-2xl text-[#57534E]">
              {subtitle}
            </p>
          )}

          {description && (
            <p
              className={`text-sm sm:text-base text-[#57534E] leading-relaxed pt-1 ${
                isCentered ? "max-w-2xl mx-auto" : "max-w-xl"
              }`}
            >
              {description}
            </p>
          )}

          {children && <div className="pt-3">{children}</div>}
        </motion.div>
      </div>
    </section>
  );
}
