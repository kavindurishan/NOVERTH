"use client";

import React from "react";
import Link from "next/link";
import { Heart, Trash2, ArrowRight } from "lucide-react";
import { useWishlist } from "@/components/WishlistContext";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export default function WishlistPage() {
  const { items, removeItem } = useWishlist();

  return (
    <div className="bg-white text-[#111111] min-h-[75vh]">
      <PageHeroBanner
        image="/images/products/evolve-hoodie-black-back.jpg"
        imageAlt="NOVERTH Saved Wishlist"
        eyebrow="SAVED PIECES"
        title={`WISHLIST (${items.length})`}
        description="Your curated NOVERTH archive. Pieces saved for your next chapter."
        compact
      />

      <section className="py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1280px] mx-auto">
          {items.length === 0 ? (
            <div className="p-16 bg-[#F8F7F5] border border-[#E7E4DF] text-center space-y-5">
              <Heart className="w-8 h-8 text-[#C8102E]/60 mx-auto" />
              <p className="font-code text-xs uppercase tracking-[0.22em] text-[#57534E]">
                Your wishlist is currently empty
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C8102E] text-white hover:bg-[#9E0B22] font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-colors"
              >
                <span>EXPLORE THE COLLECTION</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="bg-white border border-[#E7E4DF] flex flex-col"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="aspect-[4/5] bg-[#F4F2EF] overflow-hidden block"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                    />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1">
                      {item.chapterName && (
                        <p className="font-code text-[10px] uppercase tracking-[0.2em] text-[#8C8680]">
                          {item.chapterName}
                        </p>
                      )}
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-display text-sm font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C8102E] transition-colors"
                      >
                        {item.name}
                      </Link>
                      <p className="font-code text-sm font-semibold text-[#111111] pt-1">
                        LKR {item.price.toLocaleString()}.00
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E7E4DF]">
                      <Link
                        href={`/products/${item.slug}`}
                        className="px-4 py-2 bg-[#C8102E] text-white hover:bg-[#9E0B22] font-code text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors"
                      >
                        VIEW PIECE
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="p-2 text-[#8C8680] hover:text-[#C8102E] transition-colors cursor-pointer"
                        aria-label="Remove from wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
