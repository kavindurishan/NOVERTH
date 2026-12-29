"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Check, Plus } from "lucide-react";
import type { PublicProduct } from "@/types";
import { useWishlist } from "./WishlistContext";
import { useCart } from "./CartContext";

interface ProductCardProps {
  product: PublicProduct;
  index?: number;
}

function getSwatchColor(colorName: string): string {
  const c = colorName.toLowerCase();
  if (c.includes("white") || c.includes("ivory")) return "#FFFFFF";
  if (c.includes("navy") || c.includes("blue")) return "#14243D";
  if (c.includes("red") || c.includes("crimson") || c.includes("burgundy")) return "#C8102E";
  if (c.includes("grey") || c.includes("gray") || c.includes("charcoal")) return "#57534E";
  if (c.includes("gold") || c.includes("bronze")) return "#C9B382";
  return "#111111";
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { toggleItem, isWishlisted } = useWishlist();
  const { addItem } = useCart();
  const [hovered, setHovered] = useState(false);
  const [quickAddedSize, setQuickAddedSize] = useState<string | null>(null);

  const wishlisted = isWishlisted(product.id);
  const hasBackImage = Boolean(product.backImage && product.backImage !== product.frontImage);
  const isComingSoon = product.status === "COMING_SOON";
  const isOutOfStock = !isComingSoon && product.stock <= 0;
  const isLowStock = !isComingSoon && product.stock > 0 && product.stock <= 10;
  const canQuickAdd = !isComingSoon && !isOutOfStock && product.sizes.length > 0;

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      designCode: product.designCode,
      chapterName: product.chapterName,
      price: product.price,
      image: product.frontImage,
    });
  };

  const handleQuickAdd = (e: React.MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      designCode: product.designCode,
      chapterName: product.chapterName,
      price: product.price,
      image: product.frontImage,
      size,
      color: product.colors[0] || "Black",
      quantity: 1,
    });
    setQuickAddedSize(size);
    setTimeout(() => setQuickAddedSize(null), 1400);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.24), ease: [0.22, 1, 0.36, 1] }}
      className="group bg-white flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Gallery Image Pedestal */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F4F2EF] border border-[#E7E4DF]/80">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.frontImage}
            alt={product.name}
            loading="lazy"
            className={`w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${
              isOutOfStock ? "grayscale opacity-65" : ""
            } ${hovered && hasBackImage ? "opacity-0" : "opacity-100"}`}
          />

          {hasBackImage && (
            <img
              src={product.backImage}
              alt={`${product.name} back view`}
              loading="lazy"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${
                isOutOfStock ? "grayscale opacity-65" : ""
              } ${hovered ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </Link>

        {/* Sold Out Stamp */}
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <span className="px-4 py-1.5 bg-white/95 border border-[#C8102E] font-code text-[11px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
              SOLD OUT
            </span>
          </div>
        )}

        {/* Top Bar: Minimalist Code / Status & Wishlist */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
          <div className="flex items-center gap-1.5">
            {product.designCode && (
              <span className="px-2 py-0.5 bg-white/90 backdrop-blur-sm border border-[#E7E4DF] font-code text-[10px] font-medium tracking-[0.16em] text-[#111111]">
                {product.designCode}
              </span>
            )}
            {isComingSoon && (
              <span className="px-2 py-0.5 bg-[#111111] font-code text-[9px] uppercase tracking-[0.18em] text-white">
                UPCOMING
              </span>
            )}
            {isLowStock && (
              <span className="px-2 py-0.5 bg-[#C8102E] font-code text-[9px] uppercase tracking-[0.18em] text-white">
                FEW LEFT
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            className={`w-8 h-8 rounded-full flex items-center justify-center bg-white/90 backdrop-blur-sm border transition-all cursor-pointer ${
              wishlisted
                ? "border-[#C8102E] text-[#C8102E]"
                : "border-[#E7E4DF] text-[#57534E] hover:border-[#C8102E] hover:text-[#C8102E]"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Interactive Quick-Add Size Bar on Hover */}
        {canQuickAdd && (
          <div className="absolute inset-x-3 bottom-3 z-20 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
            <div className="bg-white/95 backdrop-blur-md border border-[#E7E4DF] p-2.5 shadow-[0_12px_30px_rgba(17,17,17,0.12)]">
              <div className="flex items-center justify-between mb-1.5 px-0.5">
                <span className="font-code text-[9px] uppercase tracking-[0.2em] text-[#57534E] inline-flex items-center gap-1">
                  <Plus className="w-2.5 h-2.5 text-[#C8102E]" />
                  <span>QUICK ADD</span>
                </span>
                {quickAddedSize && (
                  <span className="font-code text-[9px] font-semibold uppercase tracking-[0.18em] text-[#C8102E] inline-flex items-center gap-1">
                    <Check className="w-2.5 h-2.5" />
                    <span>ADDED {quickAddedSize}</span>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {product.sizes.slice(0, 6).map((size) => {
                  const justAdded = quickAddedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={(e) => handleQuickAdd(e, size)}
                      className={`flex-1 min-w-[34px] py-1.5 font-code text-[10px] font-medium uppercase border transition-colors cursor-pointer ${
                        justAdded
                          ? "bg-[#C8102E] border-[#C8102E] text-white"
                          : "bg-white border-[#E7E4DF] text-[#111111] hover:bg-[#111111] hover:border-[#111111] hover:text-white"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="pt-4 pb-2 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            {product.chapterName && (
              <p className="font-code text-[10px] uppercase tracking-[0.18em] text-[#8C8680] truncate">
                {product.chapterName}
              </p>
            )}
            <div className="flex items-center gap-1 shrink-0">
              {product.colors.slice(0, 4).map((color) => (
                <span
                  key={color}
                  title={color}
                  className="w-2.5 h-2.5 rounded-full border border-[#D4CFC8]"
                  style={{ backgroundColor: getSwatchColor(color) }}
                />
              ))}
            </div>
          </div>

          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="font-display text-[15px] font-semibold uppercase tracking-[0.03em] text-[#111111] group-hover:text-[#C8102E] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="flex items-baseline justify-between gap-2 font-code">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-[#111111]">
              LKR {product.price.toLocaleString()}.00
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-[11px] text-[#8C8680] line-through">
                LKR {product.compareAtPrice.toLocaleString()}
              </span>
            )}
          </div>
          {hasBackImage && (
            <span className="text-[9px] uppercase tracking-[0.2em] text-[#8C8680]">
              {hovered ? "BACK" : "FRONT"}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
