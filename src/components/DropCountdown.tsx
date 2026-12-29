"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface DropCountdownProps {
  targetDate: string;
  title: string;
}

export function DropCountdown({ targetDate, title }: DropCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hrs: number;
    min: number;
    sec: number;
  } | null>(null);

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(targetDate).getTime() - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hrs: Math.floor((diff / (1000 * 60 * 60)) % 24),
        min: Math.floor((diff / (1000 * 60)) % 60),
        sec: Math.floor((diff / 1000) % 60),
      });
    };
    const initTimer = setTimeout(update, 0);
    const timer = setInterval(update, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, [targetDate]);

  const units = [
    { label: "DAYS", value: timeLeft?.days ?? null },
    { label: "HRS", value: timeLeft?.hrs ?? null },
    { label: "MIN", value: timeLeft?.min ?? null },
    { label: "SEC", value: timeLeft?.sec ?? null },
  ];

  return (
    <section className="border-y border-[#E7E4DF] bg-[#F8F7F5] py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1380px] mx-auto bg-white border border-[#E7E4DF] p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="space-y-2 text-center lg:text-left max-w-xl">
          <span className="font-code text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
            LIMITED ARCHIVE DROP
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.01em] text-[#111111]">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            Crafted in small numbered runs in Sri Lanka. Once this chapter window closes, remaining
            pieces are permanently vaulted.
          </p>
        </div>

        <div className="flex flex-col items-center lg:items-end gap-5 w-full lg:w-auto">
          <div className="grid grid-cols-4 gap-2.5 w-full sm:w-auto">
            {units.map((u) => (
              <div
                key={u.label}
                className="flex flex-col items-center justify-center sm:w-20 py-3.5 px-3 bg-[#F8F7F5] border border-[#E7E4DF]"
              >
                <div className="font-display text-3xl font-bold text-[#111111] leading-none tabular-nums">
                  {u.value !== null ? String(u.value).padStart(2, "0") : "--"}
                </div>
                <div className="text-[9px] font-code tracking-[0.22em] text-[#C8102E] mt-1.5">
                  {u.label}
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8102E] hover:bg-[#9E0B22] text-white text-[11px] font-subheading font-semibold uppercase tracking-[0.2em] transition-colors"
          >
            <span>SHOP THE DROP</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
