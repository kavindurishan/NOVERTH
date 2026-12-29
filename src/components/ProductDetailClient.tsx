"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Ruler,
  ZoomIn,
  X,
  Plus,
  Minus,
  Truck,
  RefreshCw,
  BookOpen,
  Check,
  Sparkles,
} from "lucide-react";
import type { Chapter, PublicProduct, StoreSettings } from "@/types";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: PublicProduct;
  chapter: Chapter | null;
  relatedProducts: PublicProduct[];
  settings: StoreSettings;
  isPurchasable: boolean;
}

export function ProductDetailClient({
  product,
  chapter,
  relatedProducts,
  settings,
  isPurchasable,
}: ProductDetailClientProps) {
  const { addItem } = useCart();
  const { toggleItem, isWishlisted } = useWishlist();

  const images = [
    { label: "FRONT VIEW", url: product.frontImage },
    ...(product.backImage && product.backImage !== product.frontImage
      ? [{ label: "BACK VIEW", url: product.backImage }]
      : []),
    ...(product.galleryImages || []).map((url, idx) => ({
      label: `DETAIL ${idx + 1}`,
      url,
    })),
  ];

  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] || product.sizes[0] || "M");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "Black");
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 10;
  const maxQty = Math.max(1, Math.min(10, product.stock));

  const getSwatchHex = (colorName: string) => {
    const c = colorName.toLowerCase();
    if (c.includes("white") || c.includes("ivory")) return "#FFFFFF";
    if (c.includes("navy") || c.includes("blue")) return "#14243D";
    if (c.includes("red") || c.includes("crimson") || c.includes("burgundy")) return "#C8102E";
    if (c.includes("grey") || c.includes("gray") || c.includes("charcoal")) return "#57534E";
    return "#111111";
  };

  const handleAddToCart = () => {
    if (!isPurchasable || outOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      designCode: product.designCode,
      chapterName: product.chapterName,
      price: product.price,
      image: product.frontImage,
      size: selectedSize,
      color: selectedColor,
      quantity,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="bg-white text-[#111111]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 pb-4 border-b border-[#E7E4DF]">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 font-code text-xs uppercase tracking-[0.2em] text-[#57534E] hover:text-[#C8102E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO SHOP</span>
          </Link>
          {chapter && (
            <Link
              href={`/chapters/${chapter.slug}`}
              className="font-code text-xs uppercase tracking-[0.2em] text-[#C8102E] hover:underline"
            >
              CHAPTER {chapter.number} — {chapter.name}
            </Link>
          )}
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left: Gallery & Zoom */}
          <div className="lg:col-span-7 space-y-4">
            <div
              onClick={() => setZoomOpen(true)}
              className="group relative aspect-[4/5] bg-[#F4F2EF] border border-[#E7E4DF] overflow-hidden cursor-zoom-in"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={images[activeIdx]?.url}
                  src={images[activeIdx]?.url}
                  alt={`${product.name} — ${images[activeIdx]?.label}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </AnimatePresence>
              <button
                type="button"
                aria-label="Zoom image"
                className="absolute bottom-4 right-4 px-3 py-2 bg-white/95 border border-[#E7E4DF] text-[#111111] flex items-center gap-1.5 font-code text-[10px] uppercase tracking-widest cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5 text-[#C8102E]" />
                <span>ZOOM</span>
              </button>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.label + idx}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`border p-1.5 bg-[#F8F7F5] text-left transition-colors cursor-pointer ${
                      activeIdx === idx
                        ? "border-[#C8102E]"
                        : "border-[#E7E4DF] hover:border-[#111111]"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.label}
                      className="w-full aspect-[4/5] object-cover mb-1.5"
                    />
                    <span className="block font-code text-[9px] uppercase tracking-widest text-[#57534E] truncate">
                      {img.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details */}
          <div className="lg:col-span-5 space-y-7">
            <div className="border-b border-[#E7E4DF] pb-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2 font-code text-[10px] uppercase tracking-[0.22em]">
                {product.designCode && (
                  <span className="px-2 py-0.5 bg-[#FDF2F4] border border-[#F5C6CE] text-[#C8102E] font-semibold">
                    {product.designCode}
                  </span>
                )}
                <span className="text-[#8C8680]">
                  {product.chapterName || "CHAPTER 01 — THE ORIGIN"}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.01em] text-[#111111]">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 pt-1 font-code">
                <span className="text-2xl font-bold text-[#111111]">
                  LKR {product.price.toLocaleString()}.00
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-sm text-[#8C8680] line-through">
                    LKR {product.compareAtPrice.toLocaleString()}.00
                  </span>
                )}
              </div>

              <div className="pt-1 flex items-center gap-2 font-code text-[11px] uppercase tracking-[0.18em]">
                {!isPurchasable ? (
                  <span className="text-[#57534E]">COMING SOON</span>
                ) : outOfStock ? (
                  <span className="text-[#C8102E] font-semibold">SOLD OUT • VAULTED</span>
                ) : isLowStock ? (
                  <span className="text-[#C8102E] font-semibold">LOW STOCK — LIMITED RUN</span>
                ) : (
                  <span className="text-[#111111]">IN STOCK — LIMITED EDITION</span>
                )}
              </div>
            </div>

            {product.meaning && (
              <div className="p-4 bg-[#FDF2F4] border-l-2 border-[#C8102E] space-y-1">
                <span className="font-code text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8102E]">
                  DESIGN MEANING
                </span>
                <p className="text-sm text-[#111111] leading-relaxed">{product.meaning}</p>
              </div>
            )}

            <p className="text-sm text-[#57534E] leading-relaxed">{product.description}</p>

            {product.includesStoryCard && (
              <div className="flex items-center gap-3 p-3.5 bg-[#F8F7F5] border border-[#E7E4DF]">
                <Sparkles className="w-4 h-4 text-[#C8102E] shrink-0" />
                <span className="font-code text-xs tracking-wider text-[#111111]">
                  Includes an exclusive Chapter 01 Story Card.
                </span>
              </div>
            )}

            {/* Color Selector */}
            <div className="space-y-2.5">
              <span className="block font-code text-[11px] uppercase tracking-[0.2em] text-[#57534E]">
                COLOR: <span className="text-[#111111] font-semibold">{selectedColor}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`inline-flex items-center gap-2 px-4 py-2 font-code text-xs uppercase border transition-all cursor-pointer ${
                      selectedColor === c
                        ? "bg-[#FDF2F4] text-[#C8102E] border-[#C8102E] font-semibold"
                        : "bg-white border-[#E7E4DF] text-[#57534E] hover:border-[#111111]"
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-[#D4CFC8]"
                      style={{ backgroundColor: getSwatchHex(c) }}
                    />
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-code text-[11px] uppercase tracking-[0.2em] text-[#57534E]">
                  SIZE: <span className="text-[#111111] font-semibold">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 font-code text-[11px] uppercase tracking-wider text-[#57534E] hover:text-[#C8102E] underline underline-offset-4 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>SIZE GUIDE</span>
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`py-2.5 font-code text-xs uppercase border transition-all cursor-pointer ${
                      selectedSize === s
                        ? "bg-[#C8102E] text-white border-[#C8102E] font-semibold"
                        : "bg-white border-[#E7E4DF] text-[#111111] hover:border-[#111111]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="space-y-3 pt-2">
              {isPurchasable && !outOfStock && (
                <div className="flex items-center gap-4">
                  <span className="font-code text-[11px] uppercase tracking-[0.2em] text-[#57534E]">
                    QUANTITY
                  </span>
                  <div className="inline-flex items-center border border-[#E7E4DF] bg-[#F8F7F5]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="p-2.5 text-[#57534E] hover:text-[#111111] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 font-code text-xs font-semibold text-[#111111]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      aria-label="Increase quantity"
                      className="p-2.5 text-[#57534E] hover:text-[#111111] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={!isPurchasable || outOfStock}
                  onClick={handleAddToCart}
                  className="flex-1 py-4 bg-[#C8102E] hover:bg-[#9E0B22] disabled:bg-[#E7E4DF] disabled:text-[#8C8680] text-white font-subheading text-xs font-semibold uppercase tracking-[0.22em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>ADDED TO BAG</span>
                    </>
                  ) : !isPurchasable ? (
                    <span>COMING SOON</span>
                  ) : outOfStock ? (
                    <span>SOLD OUT • VAULTED</span>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>ADD TO BAG</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleItem({
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      designCode: product.designCode,
                      chapterName: product.chapterName,
                      price: product.price,
                      image: product.frontImage,
                    })
                  }
                  aria-label="Toggle Wishlist"
                  className={`px-4 border flex items-center justify-center transition-colors cursor-pointer ${
                    wishlisted
                      ? "border-[#C8102E] bg-[#FDF2F4] text-[#C8102E]"
                      : "border-[#E7E4DF] text-[#57534E] hover:border-[#C8102E] hover:text-[#C8102E]"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
                </button>
              </div>
            </div>

            {/* Specs */}
            <div className="border-t border-[#E7E4DF] pt-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 bg-[#F8F7F5] border border-[#E7E4DF]">
                  <span className="font-code text-[10px] uppercase tracking-widest text-[#8C8680] block mb-1">
                    FABRIC
                  </span>
                  <span className="text-[#111111] font-medium">{product.fabric}</span>
                </div>
                <div className="p-3.5 bg-[#F8F7F5] border border-[#E7E4DF]">
                  <span className="font-code text-[10px] uppercase tracking-widest text-[#8C8680] block mb-1">
                    WEIGHT / GSM
                  </span>
                  <span className="text-[#111111] font-medium">
                    {product.gsm
                      ? product.gsm
                      : product.productType === "HOODIE"
                        ? "330 GSM"
                        : "220 GSM"}
                  </span>
                </div>
              </div>

              {product.fit && (
                <div className="p-3.5 bg-[#F8F7F5] border border-[#E7E4DF]">
                  <span className="font-code text-[10px] uppercase tracking-widest text-[#8C8680] block mb-1">
                    FIT INFORMATION
                  </span>
                  <span className="text-[#111111]">{product.fit}</span>
                </div>
              )}

              {product.careInstructions && product.careInstructions.length > 0 && (
                <div className="p-4 bg-[#F8F7F5] border border-[#E7E4DF] space-y-2">
                  <span className="font-code text-[10px] uppercase tracking-widest text-[#8C8680] block">
                    GARMENT CARE
                  </span>
                  <ul className="space-y-1 text-[#57534E] list-disc list-inside">
                    {product.careInstructions.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-2.5 pt-2 text-[#57534E]">
                <div className="flex items-start gap-2.5">
                  <Truck className="w-4 h-4 shrink-0 mt-0.5 text-[#C8102E]" />
                  <span>
                    {settings.deliveryEstimate || "Islandwide delivery across Sri Lanka."}
                    {settings.shippingFee > 0 &&
                      ` Standard delivery: LKR ${settings.shippingFee.toLocaleString()}.`}
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <RefreshCw className="w-4 h-4 shrink-0 mt-0.5 text-[#C8102E]" />
                  <span>
                    Size exchanges &amp; returns available per our{" "}
                    <Link href="/policies/returns" className="underline text-[#111111]">
                      Returns Policy
                    </Link>
                    .
                  </span>
                </div>
              </div>
            </div>

            {chapter && (
              <div className="p-5 bg-[#F8F7F5] border border-[#E7E4DF] space-y-2">
                <div className="flex items-center gap-2 font-code text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8102E]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>
                    CHAPTER {chapter.number} — {chapter.name}
                  </span>
                </div>
                <p className="text-xs text-[#57534E] leading-relaxed">{chapter.story}</p>
                <Link
                  href={`/chapters/${chapter.slug}`}
                  className="inline-block pt-1 font-code text-[10px] uppercase tracking-[0.2em] text-[#111111] hover:text-[#C8102E] underline underline-offset-4"
                >
                  EXPLORE FULL CHAPTER →
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#E7E4DF] space-y-10">
            <div>
              <span className="font-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8102E]">
                COMPLETE THE SILHOUETTE
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.01em] mt-1">
                RELATED PIECES
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {relatedProducts.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[80] bg-white/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close Zoom"
            className="absolute top-6 right-6 p-2.5 bg-white border border-[#E7E4DF] text-[#111111] hover:border-[#C8102E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={images[activeIdx]?.url}
            alt={product.name}
            className="max-h-[90vh] max-w-[92vw] object-contain shadow-xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-[80] bg-[#111111]/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white border border-[#E7E4DF] p-6 sm:p-8 space-y-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E7E4DF] pb-4">
              <div>
                <span className="font-code text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8102E]">
                  NOVERTH FIT REFERENCE
                </span>
                <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
                  SIZE GUIDE (INCHES)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="p-1.5 text-[#57534E] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-code text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E7E4DF] text-[#8C8680]">
                    <th className="py-2.5 pr-4">SIZE</th>
                    <th className="py-2.5 pr-4">CHEST</th>
                    <th className="py-2.5 pr-4">LENGTH</th>
                    <th className="py-2.5">FIT NOTE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F2EF] text-[#111111]">
                  {[
                    ["S", '20" – 21"', '27.5"', "Standard / Relaxed"],
                    ["M", '21.5" – 22.5"', '28.5"', "True to Streetwear Fit"],
                    ["L", '23" – 24"', '29.5"', "Relaxed Drape"],
                    ["XL", '24.5" – 25.5"', '30.5"', "Boxy Streetwear"],
                    ["2XL", '26" – 27"', '31.5"', "Generous Oversized"],
                  ].map(([s, c, l, n]) => (
                    <tr key={s}>
                      <td className="py-2.5 pr-4 font-bold text-[#C8102E]">{s}</td>
                      <td className="py-2.5 pr-4">{c}</td>
                      <td className="py-2.5 pr-4">{l}</td>
                      <td className="py-2.5 text-[#57534E]">{n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] font-code text-[#8C8680]">
              Note: Reference garment measurements (±0.5&quot; tolerance). Final production specs may
              vary slightly by silhouette.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
