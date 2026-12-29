"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag,
  Menu,
  X,
  Search,
  User,
  Heart,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  Truck,
} from "lucide-react";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";
import { BrandLogo } from "./BrandLogo";
import type { StoreSettings } from "@/types";

const SHOP_DROPDOWN_LINKS = [
  { href: "/shop", label: "All Pieces", tag: "FULL ARCHIVE" },
  { href: "/shop?type=REGULAR_TSHIRT", label: "Regular T-Shirts", tag: "BEGIN" },
  { href: "/shop?type=OVERSIZED_TSHIRT", label: "Oversized T-Shirts", tag: "BECOME" },
  { href: "/shop?type=HOODIE", label: "Hoodies", tag: "EVOLVE" },
  { href: "/shop?filter=new", label: "New Arrivals", tag: "DROP 001" },
  { href: "/shop?filter=limited", label: "Limited Editions", tag: "NUMBERED" },
];

const NAV_LINKS = [
  { href: "/", label: "HOME" },
  { href: "/shop", label: "SHOP", hasDropdown: true },
  { href: "/chapters", label: "CHAPTERS" },
  { href: "/our-story", label: "OUR STORY" },
  { href: "/lookbook", label: "LOOKBOOK" },
  { href: "/contact", label: "CONTACT" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems: cartCount, setIsOpen: setCartOpen } = useCart();
  const { totalItems: wishlistCount } = useWishlist();

  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (isAdmin) return;
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => {});
  }, [isAdmin]);

  // Lock body scroll when mobile drawer or search overlay is open
  useEffect(() => {
    if (mobileMenuOpen || searchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen, searchOpen]);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setShopDropdownOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  if (isAdmin) return null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setSearchQuery("");
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/shop") return pathname?.startsWith("/shop") || pathname?.startsWith("/products");
    return pathname?.startsWith(href);
  };

  const announcementText =
    settings?.announcementEnabled === false
      ? null
      : settings?.announcementText || "DROP 001 — THE ORIGIN LIVE NOW • STRICTLY LIMITED STOCK";

  return (
    <>
      {/* FIXED TOP WRAPPER (ANNOUNCEMENT BAR + MAIN NAVBAR) */}
      <div className="fixed top-0 inset-x-0 z-50">
        {/* TOP CRIMSON ANNOUNCEMENT & UTILITY BAR (collapses smoothly on scroll) */}
        <div
          className={`bg-[#C8102E] text-white overflow-hidden transition-all duration-300 ${
            scrolled ? "max-h-0 opacity-0" : "max-h-10 opacity-100"
          }`}
        >
          <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
            <div className="hidden lg:flex items-center gap-2 font-code text-[10px] uppercase tracking-[0.2em] text-white/85">
              <Truck className="w-3.5 h-3.5" />
              <span>ISLANDWIDE DELIVERY LK</span>
            </div>

            <div className="flex-1 text-center truncate">
              {announcementText &&
                (settings?.announcementLink ? (
                  <Link
                    href={settings.announcementLink}
                    className="font-code text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] sm:tracking-[0.24em] text-white hover:opacity-85 transition-opacity"
                  >
                    {announcementText}
                  </Link>
                ) : (
                  <span className="font-code text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] sm:tracking-[0.24em] text-white">
                    {announcementText}
                  </span>
                ))}
            </div>

            <div className="hidden lg:flex items-center gap-5 font-code text-[10px] uppercase tracking-[0.2em] text-white/90">
              <Link href="/track-order" className="hover:text-white transition-colors">
                TRACK ORDER
              </Link>
              <span className="text-white/35">|</span>
              <Link href="/contact" className="hover:text-white transition-colors">
                CONCIERGE
              </Link>
            </div>
          </div>
        </div>

        {/* MAIN ARCHITECTURAL NAVBAR */}
        <header
          className={`bg-white/98 backdrop-blur-md border-b transition-all duration-300 ${
            scrolled
              ? "border-[#E7E4DF] shadow-[0_8px_30px_rgba(17,17,17,0.08)]"
              : "border-[#E7E4DF]"
          }`}
        >
          <div
            className={`mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 grid grid-cols-12 items-center transition-all duration-300 ${
              scrolled ? "h-16" : "h-[72px] sm:h-20"
            }`}
          >
          {/* Left Zone: Mobile Menu Trigger + Brand Logo */}
          <div className="col-span-6 lg:col-span-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Navigation Menu"
              className="lg:hidden p-2 -ml-2 text-[#111111] hover:text-[#C8102E] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <BrandLogo variant="nav" tone="dark" scrolled={scrolled} />
          </div>

          {/* Center Zone: Symmetrical Desktop Navigation */}
          <nav
            aria-label="Main Navigation"
            className="hidden lg:flex lg:col-span-6 items-center justify-center gap-7 xl:gap-9"
          >
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setShopDropdownOpen(true)}
                    onMouseLeave={() => setShopDropdownOpen(false)}
                  >
                    <Link
                      href={item.href}
                      prefetch={true}
                      className={`relative inline-flex items-center gap-1 font-subheading text-[11px] tracking-[0.2em] uppercase whitespace-nowrap py-2.5 transition-colors ${
                        active
                          ? "text-[#C8102E] font-bold"
                          : "text-[#111111] hover:text-[#C8102E] font-medium"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          shopDropdownOpen ? "rotate-180 text-[#C8102E]" : "text-[#8C8680]"
                        }`}
                      />
                      {active && (
                        <motion.span
                          layoutId="noverth-nav-underline"
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C8102E]"
                          transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        />
                      )}
                    </Link>

                    {/* Editorial 2-Column Shop Dropdown */}
                    <AnimatePresence>
                      {shopDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[520px] z-50"
                        >
                          <div className="bg-white border border-[#E7E4DF] shadow-[0_24px_60px_rgba(17,17,17,0.12)] grid grid-cols-12 overflow-hidden">
                            {/* Left: Links */}
                            <div className="col-span-7 p-4 space-y-0.5">
                              <div className="px-3 pb-2.5 mb-1.5 border-b border-[#F4F2EF] flex items-center justify-between">
                                <span className="font-code text-[9px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
                                  SHOP ARCHIVE
                                </span>
                                <span className="font-code text-[9px] uppercase tracking-[0.18em] text-[#8C8680]">
                                  DROP 001
                                </span>
                              </div>
                              {SHOP_DROPDOWN_LINKS.map((sub) => (
                                <Link
                                  key={sub.href}
                                  href={sub.href}
                                  prefetch={true}
                                  onClick={() => setShopDropdownOpen(false)}
                                  className="group flex items-center justify-between px-3 py-2.5 text-xs font-subheading tracking-[0.1em] uppercase text-[#111111] hover:text-[#C8102E] hover:bg-[#FDF2F4]/80 transition-colors"
                                >
                                  <span className="font-medium">{sub.label}</span>
                                  <span className="font-code text-[9px] tracking-[0.18em] text-[#8C8680] group-hover:text-[#C8102E]">
                                    {sub.tag}
                                  </span>
                                </Link>
                              ))}
                            </div>

                            {/* Right: Featured Look Preview */}
                            <Link
                              href="/chapters/the-origin"
                              onClick={() => setShopDropdownOpen(false)}
                              className="col-span-5 relative group overflow-hidden bg-[#F4F2EF] border-l border-[#E7E4DF] block"
                            >
                              <img
                                src="/images/products/begin-regular-tee-red-front.jpg"
                                alt="Chapter 01 — The Origin"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/85 via-[#111111]/20 to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                                <span className="font-code text-[9px] uppercase tracking-[0.22em] text-white/80 block">
                                  CHAPTER 01
                                </span>
                                <span className="font-display text-sm font-bold uppercase tracking-wide block mt-0.5">
                                  THE ORIGIN
                                </span>
                                <span className="inline-flex items-center gap-1 font-code text-[9px] uppercase tracking-[0.2em] text-white mt-2 group-hover:underline">
                                  <span>EXPLORE</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </span>
                              </div>
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`relative font-subheading text-[11px] tracking-[0.2em] uppercase whitespace-nowrap py-2.5 transition-colors ${
                    active
                      ? "text-[#C8102E] font-bold"
                      : "text-[#111111] hover:text-[#C8102E] font-medium"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="noverth-nav-underline"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C8102E]"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Zone: Clean Utilities */}
          <div className="col-span-6 lg:col-span-3 flex items-center justify-end gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search Products"
              className="w-9 h-9 flex items-center justify-center text-[#111111] hover:text-[#C8102E] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <Link
              href="/account"
              aria-label="Customer Account"
              className="hidden sm:flex w-9 h-9 items-center justify-center text-[#111111] hover:text-[#C8102E] transition-colors"
            >
              <User className="w-[18px] h-[18px]" />
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="hidden sm:flex relative w-9 h-9 items-center justify-center text-[#111111] hover:text-[#C8102E] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 bg-[#C8102E] text-white font-code text-[9px] font-bold flex items-center justify-center rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Shopping Bag"
              className={`ml-1 inline-flex items-center gap-2 px-3.5 py-2 border transition-all cursor-pointer ${
                cartCount > 0
                  ? "bg-[#C8102E] border-[#C8102E] text-white hover:bg-[#9E0B22]"
                  : "bg-white border-[#111111] text-[#111111] hover:bg-[#C8102E] hover:border-[#C8102E] hover:text-white"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="font-code text-[11px] font-semibold tracking-[0.16em]">
                BAG ({cartCount})
              </span>
            </button>
          </div>
        </div>
        </header>
      </div>

      {/* Layout Spacer for Fixed Header */}
      <div className="h-[108px] sm:h-[116px]" aria-hidden="true" />

      {/* SLIDE-OVER MOBILE NAVIGATION DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#111111]/45 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-[85%] max-w-sm bg-white h-full flex flex-col shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="px-6 h-16 border-b border-[#E7E4DF] flex items-center justify-between">
                <BrandLogo variant="nav" tone="dark" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Menu"
                  className="p-2 -mr-2 text-[#111111] hover:text-[#C8102E] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Links */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-1">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block py-3.5 font-display text-lg font-bold uppercase tracking-[0.06em] border-b border-[#F4F2EF] ${
                    isActive("/") ? "text-[#C8102E]" : "text-[#111111]"
                  }`}
                >
                  Home
                </Link>

                <div className="border-b border-[#F4F2EF]">
                  <button
                    type="button"
                    onClick={() => setMobileShopOpen((p) => !p)}
                    className={`w-full py-3.5 flex items-center justify-between font-display text-lg font-bold uppercase tracking-[0.06em] cursor-pointer ${
                      isActive("/shop") ? "text-[#C8102E]" : "text-[#111111]"
                    }`}
                  >
                    <span>Shop</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        mobileShopOpen ? "rotate-180 text-[#C8102E]" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {mobileShopOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden pb-3 pl-3 space-y-2"
                      >
                        {SHOP_DROPDOWN_LINKS.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center justify-between py-1.5 text-sm text-[#57534E] hover:text-[#C8102E]"
                          >
                            <span>{item.label}</span>
                            <span className="font-code text-[9px] text-[#8C8680]">{item.tag}</span>
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {[
                  { href: "/chapters", label: "The Chapters" },
                  { href: "/our-story", label: "Our Story" },
                  { href: "/lookbook", label: "Lookbook" },
                  { href: "/contact", label: "Contact" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-3.5 font-display text-lg font-bold uppercase tracking-[0.06em] border-b border-[#F4F2EF] ${
                      isActive(link.href) ? "text-[#C8102E]" : "text-[#111111]"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              {/* Drawer Footer Utilities */}
              <div className="p-6 bg-[#F8F7F5] border-t border-[#E7E4DF] space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-3 bg-white border border-[#E7E4DF] text-center font-code text-[10px] uppercase tracking-[0.18em] text-[#111111]"
                  >
                    ACCOUNT
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-3 bg-white border border-[#E7E4DF] text-center font-code text-[10px] uppercase tracking-[0.18em] text-[#111111]"
                  >
                    WISHLIST ({wishlistCount})
                  </Link>
                </div>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-3 bg-[#C8102E] text-white text-center font-code text-[11px] font-semibold uppercase tracking-[0.2em]"
                >
                  TRACK YOUR ORDER
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SEARCH OVERLAY */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[90] bg-white/95 backdrop-blur-xl flex items-start justify-center pt-28 px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-code text-xs uppercase tracking-[0.25em] text-[#C8102E] font-bold">
                  SEARCH NOVERTH ARCHIVE
                </span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close Search"
                  className="p-2 text-[#57534E] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by piece name, chapter, or code (e.g. OR-01, Oversized)..."
                  className="flex-1 bg-[#F8F7F5] border border-[#E7E4DF] px-5 py-4 text-sm text-[#111111] placeholder:text-[#8C8680] focus:outline-none focus:border-[#C8102E]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-subheading text-xs font-semibold uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  <span>SEARCH</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
