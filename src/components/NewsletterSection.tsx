"use client";

import React, { useState } from "react";
import { CheckCircle2, ArrowRight, Lock } from "lucide-react";

interface NewsletterSectionProps {
  heading?: string;
  subheading?: string;
  chapterInterest?: string;
  compact?: boolean;
}

export function NewsletterSection({
  heading = "GET FIRST ACCESS BEFORE IT SELLS OUT.",
  subheading = "Every NOVERTH drop is crafted in strictly limited numbers with zero restocks. Join the Inner Circle for private chapter releases.",
  chapterInterest = "ALL",
  compact = false,
}: NewsletterSectionProps) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!consent) {
      setError("Please confirm your consent to receive updates from NOVERTH.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent, chapterInterest }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Subscription failed");
      }
      setSuccess(true);
      setEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (compact) {
    return (
      <div className="p-6 sm:p-8 bg-[#FDF2F4] border border-[#F5C6CE] space-y-4">
        <span className="inline-flex items-center gap-2 font-code text-[10px] uppercase tracking-[0.26em] text-[#C8102E] font-semibold">
          <Lock className="w-3 h-3" />
          <span>RELEASE NOTIFICATION</span>
        </span>
        <h2 className="font-display text-2xl font-bold uppercase tracking-[0.04em] text-[#111111]">
          {heading}
        </h2>
        <p className="text-sm text-[#57534E] leading-relaxed">{subheading}</p>

        {success ? (
          <div className="inline-flex items-center gap-2.5 px-4 py-3 bg-white border border-[#C8102E]/30 text-xs font-code uppercase tracking-wider text-[#C8102E]">
            <CheckCircle2 className="w-4 h-4" />
            <span>You are on the priority release list.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="flex-1 bg-white border border-[#E7E4DF] px-4 py-3 text-sm text-[#111111] placeholder:text-[#8C8680] focus:outline-none focus:border-[#C8102E]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#C8102E] hover:bg-[#9E0B22] disabled:opacity-50 text-white font-subheading text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
              >
                <span>{submitting ? "SAVING..." : "NOTIFY ME"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <label className="flex items-start gap-2.5 text-xs text-[#57534E] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#C8102E] cursor-pointer"
              />
              <span>I consent to receive release announcements and updates from NOVERTH.</span>
            </label>
            {error && <p className="text-xs font-code text-[#C8102E]">{error}</p>}
          </form>
        )}
      </div>
    );
  }

  return (
    <section className="relative overflow-hidden py-24 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#C8102E] text-white">
      <div className="relative z-10 max-w-2xl mx-auto text-center space-y-6">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 font-code text-[10px] uppercase tracking-[0.28em] text-white">
          <Lock className="w-3 h-3" />
          <span>NOVERTH INNER CIRCLE</span>
        </span>
        <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-[-0.01em] leading-[1.04]">
          {heading}
        </h2>
        <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl mx-auto">
          {subheading}
        </p>

        {success ? (
          <div className="inline-flex items-center gap-2.5 px-6 py-4 bg-white text-[#111111] text-xs font-code font-semibold uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4 text-[#C8102E]" />
            <span>Welcome to the NOVERTH Inner Circle.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="flex-1 bg-white/10 border border-white/35 px-5 py-4 text-sm text-white placeholder:text-white/65 focus:outline-none focus:bg-white/15 focus:border-white transition-colors"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-white hover:bg-[#F8F7F5] disabled:opacity-60 text-[#C8102E] font-subheading text-xs font-bold uppercase tracking-[0.22em] transition-colors cursor-pointer"
              >
                <span>{submitting ? "SUBMITTING..." : "JOIN INNER CIRCLE"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <label className="flex items-start justify-center gap-2.5 text-xs text-white/80 cursor-pointer text-left max-w-lg mx-auto">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-white cursor-pointer"
              />
              <span>
                I consent to receive collection announcements, drop notifications, and brand updates
                from NOVERTH. Unsubscribe anytime.
              </span>
            </label>

            <p className="font-code text-[10px] uppercase tracking-[0.24em] text-white/65 pt-1">
              PRIVATE ACCESS • ZERO RESTOCKS • ARCHIVED DROPS
            </p>

            {error && <p className="text-xs font-code text-white underline">{error}</p>}
          </form>
        )}
      </div>
    </section>
  );
}
