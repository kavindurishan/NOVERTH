"use client";

import React from "react";
import Link from "next/link";
import { NoverthAnimatedLogo } from "./NoverthAnimatedLogo";

interface BrandLogoProps {
  variant?: "nav" | "footer";
  tone?: "dark" | "light";
  scrolled?: boolean;
}

export function BrandLogo({
  variant = "nav",
  tone = "dark",
  scrolled = false,
}: BrandLogoProps) {
  const isFooter = variant === "footer";

  const sizeClass = isFooter
    ? "h-10 sm:h-12"
    : scrolled
      ? "h-7 sm:h-8"
      : "h-8 sm:h-9";

  return (
    <Link
      href="/"
      aria-label="NOVERTH Home"
      className="group relative inline-flex flex-col items-start shrink-0 focus:outline-none py-1"
    >
      <NoverthAnimatedLogo
        imgClassName={`transition-[height] duration-300 ease-out ${sizeClass}`}
        tone={tone}
        mode="brand"
        interactive={true}
      />

      {/* Precision crimson underline reveal on hover */}
      <span
        aria-hidden="true"
        className="mt-0.5 h-[1.5px] w-full origin-left scale-x-0 bg-[#C8102E] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />
    </Link>
  );
}
