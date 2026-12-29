import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass, Flame, ShieldCheck } from "lucide-react";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export const metadata: Metadata = {
  title: "Our Story — BE YOUR OWN STANDARD.",
  description:
    "NOVERTH was born from the belief that you do not need to live by someone else's standards. Discover our mission, vision, and core values.",
};

const CORE_VALUES = [
  { name: "Ambition", desc: "Pursuing meaningful growth with relentless clarity." },
  { name: "Discipline", desc: "Showing up through consistent effort, seen or unseen." },
  { name: "Individuality", desc: "Defining your own path instead of imitating others." },
  { name: "Resilience", desc: "Turning adversity and pressure into lasting strength." },
  { name: "Evolution", desc: "Never settling; continuously becoming more." },
  { name: "Authenticity", desc: "Honest craftsmanship and true self-expression." },
  { name: "Quality", desc: "Uncompromising attention to fabric, fit, and detail." },
];

export default function OurStoryPage() {
  return (
    <div className="bg-white text-[#111111]">
      <PageHeroBanner
        image="/images/editorial/hero-story.jpg"
        imageAlt="NOVERTH Our Story Editorial"
        eyebrow="OUR STORY // THE MANIFESTO"
        title="BE YOUR OWN STANDARD."
        subtitle="Seven Chapters. One Journey. Your Legacy."
        align="center"
      />

      {/* Manifesto & Editorial Photo Collage */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF] bg-white">
        <div className="max-w-[1380px] mx-auto grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Narrative */}
          <div className="lg:col-span-6 space-y-10">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                <span className="w-6 h-[2px] bg-[#C8102E]" />
                <span>THE NOVERTH PHILOSOPHY</span>
              </span>
              <blockquote className="pl-5 border-l-2 border-[#C8102E] font-display text-2xl sm:text-4xl font-bold uppercase tracking-[-0.01em] leading-[1.15] text-[#111111]">
                NOVERTH was born from the belief that you do not need to live by someone else&apos;s
                standards.
              </blockquote>
              <p className="text-base text-[#57534E] leading-relaxed pt-1">
                True individuality comes from defining your own path, embracing your challenges, and
                continuously evolving into who you choose to become.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-6 bg-[#F8F7F5] border border-[#E7E4DF] space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center bg-[#FDF2F4] border border-[#F5C6CE] text-[#C8102E]">
                    <Compass className="w-4 h-4" />
                  </div>
                  <span className="font-code text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8102E]">
                    01 // MORE THAN CLOTHING
                  </span>
                </div>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  We believe clothing can represent more than appearance. It can reflect ambition,
                  individuality, resilience, and the determination to become something greater.
                </p>
              </div>

              <div className="p-6 bg-[#F8F7F5] border border-[#E7E4DF] space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center bg-[#FDF2F4] border border-[#F5C6CE] text-[#C8102E]">
                    <Flame className="w-4 h-4" />
                  </div>
                  <span className="font-code text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8102E]">
                    02 // SEVEN MEANINGFUL CHAPTERS
                  </span>
                </div>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Through seven permanent chapters, we transform the stages of beginning, dreaming,
                  working, struggling, rising, evolving, and creating a legacy into distinctive
                  garments.
                </p>
              </div>

              <div className="p-6 bg-[#F8F7F5] border border-[#E7E4DF] space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center bg-[#FDF2F4] border border-[#F5C6CE] text-[#C8102E]">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <span className="font-code text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8102E]">
                    03 // STRICTLY LIMITED LEGACY
                  </span>
                </div>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Every NOVERTH release is produced in strictly limited stock with zero restocks —
                  once a piece is claimed, it becomes part of the permanent archive.
                </p>
              </div>
            </div>

            {/* Closing Crimson Card */}
            <div className="p-7 bg-[#C8102E] text-white space-y-4">
              <p className="font-editorial italic text-xl text-white/90">
                Your journey is yours alone. Wear it with confidence.
              </p>
              <p className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.01em]">
                Don&apos;t follow the standard. Be your own.
              </p>
              <div className="pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display text-xs font-semibold uppercase tracking-[0.22em]">
                    NOVERTH — BE YOUR OWN STANDARD.
                  </p>
                  <p className="font-code text-[10px] uppercase tracking-[0.2em] text-white/75">
                    Seven Chapters. One Journey. Your Legacy.
                  </p>
                </div>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-[#F8F7F5] text-[#C8102E] font-code text-[10px] font-bold uppercase tracking-[0.2em] transition-colors"
                >
                  <span>SHOP DROP 001</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Editorial Collage */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 items-start">
              <div className="space-y-4">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#F4F2EF] border border-[#E7E4DF]">
                  <img
                    src="/images/products/begin-regular-tee-red-front.jpg"
                    alt="NOVERTH Crimson Silhouette"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 bg-[#FDF2F4] border border-[#F5C6CE] space-y-2">
                  <p className="font-editorial italic text-xl text-[#111111] leading-snug">
                    &ldquo;Crafted for those who choose their own path.&rdquo;
                  </p>
                  <div className="w-10 h-[2px] bg-[#C8102E]" />
                  <p className="font-code text-[9px] uppercase tracking-[0.22em] text-[#C8102E]">
                    NOVERTH ATELIER // SRI LANKA
                  </p>
                </div>
              </div>

              <div className="space-y-4 sm:pt-10">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#F4F2EF] border border-[#E7E4DF]">
                  <img
                    src="/images/products/become-oversized-tee-white-back.jpg"
                    alt="NOVERTH White Oversized"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="relative aspect-[3/4] overflow-hidden bg-[#F4F2EF] border border-[#E7E4DF]">
                  <img
                    src="/images/products/evolve-hoodie-black-back.jpg"
                    alt="NOVERTH Structured Fleece"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E7E4DF] bg-[#F8F7F5]">
        <div className="max-w-[1200px] mx-auto grid md:grid-cols-2 gap-8">
          <div className="p-8 sm:p-10 bg-white border border-[#E7E4DF] border-t-2 border-t-[#C8102E] space-y-3">
            <span className="font-code text-xs font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
              01 // MISSION
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111]">
              OUR MISSION
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              To create meaningful, distinctive clothing that inspires confidence, celebrates
              individuality, and represents the journey of becoming more.
            </p>
          </div>

          <div className="p-8 sm:p-10 bg-white border border-[#E7E4DF] border-t-2 border-t-[#111111] space-y-3">
            <span className="font-code text-xs font-semibold uppercase tracking-[0.26em] text-[#111111]">
              02 // VISION
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#111111]">
              OUR VISION
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              To become a globally recognized lifestyle and streetwear brand connecting fashion with
              personal growth, ambition, and authentic self-expression.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-[1200px] mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="font-code text-xs font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
              WHAT WE STAND FOR
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase text-[#111111]">
              CORE VALUES
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CORE_VALUES.map((val, idx) => (
              <div
                key={val.name}
                className="p-6 bg-[#F8F7F5] border border-[#E7E4DF] hover:border-[#C8102E] transition-colors space-y-2.5"
              >
                <span className="font-code text-xs font-bold text-[#C8102E]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-lg font-bold uppercase text-[#111111]">
                  {val.name}
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-6 text-center">
            <Link
              href="/chapters"
              className="inline-flex items-center gap-3 px-8 py-4 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-colors"
            >
              <span>EXPLORE THE SEVEN CHAPTERS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
