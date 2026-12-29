"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandLogo";
import type { StoreSettings } from "@/types";
import { Mail, MapPin, Phone, ShieldCheck, ArrowUpRight } from "lucide-react";

function WhatsAppIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.002 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 28.9l6.67-1.75a12.75 12.75 0 0 0 6.23 1.62h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.002 3.2zm0 23.41h-.01a10.58 10.58 0 0 1-5.4-1.48l-.39-.23-3.96 1.04 1.06-3.86-.25-.4a10.57 10.57 0 0 1-1.62-5.67c0-5.84 4.75-10.59 10.6-10.59 2.83 0 5.49 1.1 7.49 3.1a10.52 10.52 0 0 1 3.1 7.49c0 5.85-4.76 10.6-10.62 10.6zm5.81-7.93c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.14 3.08 1.3 3.3.16.21 2.25 3.43 5.45 4.81.76.33 1.36.53 1.82.67.76.24 1.46.21 2.01.13.61-.09 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
    </svg>
  );
}

function TikTokIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .593.047.87.14V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
    </svg>
  );
}

export function Footer() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<StoreSettings | null>(null);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    if (settings) return;
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => {});
  }, [pathname, settings]);

  if (pathname?.startsWith("/admin")) return null;

  const rawWhatsapp = settings?.whatsappNumber || settings?.contactPhone || "";
  const whatsappDigits = rawWhatsapp.replace(/[^\d]/g, "");
  const whatsappHref = whatsappDigits ? `https://wa.me/${whatsappDigits}` : "/contact";
  const phoneDisplay = settings?.contactPhone || settings?.whatsappNumber || "Contact via Studio";
  const whatsappDisplay = settings?.whatsappNumber || settings?.contactPhone || "Chat on WhatsApp";
  const emailDisplay = settings?.contactEmail || "krmgroup.sl@gmail.com";

  return (
    <footer className="bg-[#F8F7F5] border-t border-[#E7E4DF] text-[#57534E]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-18 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E7E4DF]">
          {/* Col 1: Brand */}
          <div className="lg:col-span-3 space-y-5">
            <div className="space-y-3">
              <BrandLogo variant="footer" tone="dark" />
              <div className="h-[2px] w-14 bg-[#C8102E]" />
              <p className="font-code text-[10px] uppercase tracking-[0.22em] text-[#C8102E] font-semibold">
                CONTEMPORARY STREETWEAR HOUSE
              </p>
            </div>

            <p className="text-[13px] text-[#57534E] leading-relaxed">
              Sri Lankan lifestyle &amp; streetwear house built around ambition, individuality, and
              personal evolution. Seven permanent chapters crafted in limited editions.
            </p>

            <div className="p-3.5 bg-white border border-[#E7E4DF] flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#C8102E] shrink-0" />
              <div className="leading-tight">
                <p className="font-code text-[10px] font-semibold uppercase tracking-[0.16em] text-[#111111]">
                  STRICTLY LIMITED RUNS
                </p>
                <p className="font-code text-[9px] uppercase tracking-[0.14em] text-[#57534E] mt-0.5">
                  ZERO RESTOCKS • ARCHIVED DROPS
                </p>
              </div>
            </div>
          </div>

          {/* Col 2: The Chapters */}
          <div className="lg:col-span-2">
            <h3 className="font-subheading text-[11px] font-bold uppercase tracking-[0.2em] text-[#111111] mb-5">
              THE CHAPTERS
            </h3>
            <ul className="space-y-2.5 text-[13px]">
              {[
                { href: "/chapters/the-origin", label: "01 — The Origin" },
                { href: "/chapters/the-vision", label: "02 — The Vision" },
                { href: "/chapters/silent-ambition", label: "03 — Silent Ambition" },
                { href: "/chapters/the-struggle", label: "04 — The Struggle" },
                { href: "/chapters/the-rise", label: "05 — The Rise" },
                { href: "/chapters/limitless", label: "06 — Limitless" },
                { href: "/chapters/the-legacy", label: "07 — The Legacy" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#C8102E] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-subheading text-[11px] font-bold uppercase tracking-[0.2em] text-[#111111] mb-5">
              NAVIGATION
            </h3>
            <ul className="space-y-2.5 text-[13px]">
              {[
                { href: "/", label: "Home" },
                { href: "/shop", label: "Shop Collection" },
                { href: "/our-story", label: "Our Story" },
                { href: "/lookbook", label: "Editorial Lookbook" },
                { href: "/track-order", label: "Track Your Order" },
                { href: "/policies/delivery", label: "Delivery Info" },
                { href: "/policies/returns", label: "Returns & Exchanges" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#C8102E] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Connect */}
          <div className="lg:col-span-2 space-y-5">
            <h3 className="font-subheading text-[11px] font-bold uppercase tracking-[0.2em] text-[#111111]">
              FOLLOW US
            </h3>
            <p className="text-[13px] text-[#57534E] leading-relaxed">
              Official NOVERTH channels for drop alerts, chapter releases &amp; editorial campaigns.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a
                href={settings?.instagramUrl || "/contact"}
                target={settings?.instagramUrl ? "_blank" : undefined}
                rel={settings?.instagramUrl ? "noopener noreferrer" : undefined}
                aria-label="NOVERTH Instagram"
                className="w-9 h-9 bg-white border border-[#E7E4DF] text-[#111111] hover:border-[#C8102E] hover:bg-[#C8102E] hover:text-white flex items-center justify-center transition-all"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={settings?.facebookUrl || "/contact"}
                target={settings?.facebookUrl ? "_blank" : undefined}
                rel={settings?.facebookUrl ? "noopener noreferrer" : undefined}
                aria-label="NOVERTH Facebook"
                className="w-9 h-9 bg-white border border-[#E7E4DF] text-[#111111] hover:border-[#C8102E] hover:bg-[#C8102E] hover:text-white flex items-center justify-center transition-all"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a
                href={settings?.tiktokUrl || "/contact"}
                target={settings?.tiktokUrl ? "_blank" : undefined}
                rel={settings?.tiktokUrl ? "noopener noreferrer" : undefined}
                aria-label="NOVERTH TikTok"
                className="w-9 h-9 bg-white border border-[#E7E4DF] text-[#111111] hover:border-[#C8102E] hover:bg-[#C8102E] hover:text-white flex items-center justify-center transition-all"
              >
                <TikTokIcon className="w-4 h-4" />
              </a>
              <a
                href={whatsappHref}
                target={whatsappDigits ? "_blank" : undefined}
                rel={whatsappDigits ? "noopener noreferrer" : undefined}
                aria-label="NOVERTH WhatsApp"
                className="w-9 h-9 bg-white border border-[#E7E4DF] text-[#111111] hover:border-[#C8102E] hover:bg-[#C8102E] hover:text-white flex items-center justify-center transition-all"
              >
                <WhatsAppIcon className="w-[18px] h-[18px]" />
              </a>
            </div>
            <div className="pt-2 space-y-1.5 text-xs">
              <Link href="/policies/privacy" className="block hover:text-[#C8102E] transition-colors">
                Privacy Policy
              </Link>
              <Link href="/policies/terms" className="block hover:text-[#C8102E] transition-colors">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>

          {/* Col 5: Studio Concierge */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-subheading text-[11px] font-bold uppercase tracking-[0.2em] text-[#111111]">
              STUDIO CONCIERGE
            </h3>

            <div className="space-y-2.5">
              <a
                href={settings?.contactPhone ? `tel:${settings.contactPhone}` : "/contact"}
                className="group flex items-center gap-3.5 px-4 py-3 bg-white border border-[#E7E4DF] hover:border-[#C8102E] transition-colors"
              >
                <span className="w-8 h-8 rounded-full bg-[#FDF2F4] flex items-center justify-center text-[#C8102E] shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-code text-[9px] uppercase tracking-[0.16em] text-[#8C8680] block">
                    HOTLINE
                  </span>
                  <span className="font-code text-xs font-semibold text-[#111111] group-hover:text-[#C8102E] truncate block transition-colors">
                    {phoneDisplay}
                  </span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#8C8680] group-hover:text-[#C8102E] shrink-0" />
              </a>

              <a
                href={whatsappHref}
                target={whatsappDigits ? "_blank" : undefined}
                rel={whatsappDigits ? "noopener noreferrer" : undefined}
                className="group flex items-center gap-3.5 px-4 py-3 bg-white border border-[#E7E4DF] hover:border-[#C8102E] transition-colors"
              >
                <span className="w-8 h-8 rounded-full bg-[#C8102E] flex items-center justify-center text-white shrink-0">
                  <WhatsAppIcon className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-code text-[9px] uppercase tracking-[0.16em] text-[#8C8680] block">
                    WHATSAPP ORDER DESK
                  </span>
                  <span className="font-code text-xs font-semibold text-[#111111] group-hover:text-[#C8102E] truncate block transition-colors">
                    {whatsappDisplay}
                  </span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#8C8680] group-hover:text-[#C8102E] shrink-0" />
              </a>

              <a
                href={`mailto:${emailDisplay}`}
                className="group flex items-center gap-3.5 px-4 py-3 bg-white border border-[#E7E4DF] hover:border-[#C8102E] transition-colors"
              >
                <span className="w-8 h-8 rounded-full bg-[#F8F7F5] border border-[#E7E4DF] flex items-center justify-center text-[#111111] shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-code text-[9px] uppercase tracking-[0.16em] text-[#8C8680] block">
                    STUDIO EMAIL
                  </span>
                  <span className="font-code text-xs text-[#111111] truncate block">
                    {emailDisplay}
                  </span>
                </div>
              </a>

              <div className="flex items-center gap-3.5 px-4 py-3 bg-white border border-[#E7E4DF]">
                <span className="w-8 h-8 rounded-full bg-[#F8F7F5] border border-[#E7E4DF] flex items-center justify-center text-[#111111] shrink-0">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <span className="font-code text-[9px] uppercase tracking-[0.16em] text-[#8C8680] block">
                    STUDIO LOCATION
                  </span>
                  <span className="text-xs text-[#111111] block">
                    {settings?.studioLocation || "KRM Group, Nugegoda, Sri Lanka"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-8 grid grid-cols-1 md:grid-cols-3 items-center gap-5 text-xs text-[#8C8680]">
          <div className="flex items-center justify-center md:justify-start gap-4">
            <p>© {new Date().getFullYear()} NOVERTH. All Rights Reserved.</p>
            <Link
              href="/admin"
              className="font-code text-[10px] uppercase tracking-widest text-[#8C8680] hover:text-[#C8102E] transition-colors"
            >
              Admin
            </Link>
          </div>

          <p className="text-center font-code text-[11px] uppercase tracking-[0.2em] text-[#57534E]">
            NOVERTH — <span className="text-[#C8102E] font-semibold">BE YOUR OWN STANDARD.</span>
          </p>

          <div className="flex justify-center md:justify-end">
            <a
              href="https://krm-group.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 sm:whitespace-nowrap text-[10px] sm:text-[11px] text-[#57534E] hover:text-[#111111] transition-colors text-center"
            >
              <img
                src="/images/brand/krm-technologies-logo.png"
                alt="KRM Technologies"
                className="h-4 w-auto shrink-0 object-contain mix-blend-multiply"
              />
              <span>
                Engineered by{" "}
                <span className="font-semibold text-[#0066FF] group-hover:text-[#0052CC] transition-colors">
                  KRM Technologies
                </span>
                <span className="mx-1 text-[#8C8680]">·</span>A{" "}
                <span className="font-semibold text-[#111111]">KRM Group</span> Company
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
