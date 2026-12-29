"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "./CartContext";

export function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, subtotal } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-[#111111]/45 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md bg-white border-l border-[#E7E4DF] h-full flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E7E4DF] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-[#C8102E]" />
                <h2 className="font-display text-base font-bold uppercase tracking-[0.18em] text-[#111111]">
                  SHOPPING BAG
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Shopping Bag"
                className="p-1.5 text-[#57534E] hover:text-[#C8102E] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-5">
                  <div className="w-14 h-14 rounded-full bg-[#FDF2F4] border border-[#F5C6CE] flex items-center justify-center text-[#C8102E]">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-display text-lg font-semibold uppercase tracking-wide text-[#111111]">
                      Your bag is empty
                    </p>
                    <p className="text-xs text-[#57534E] max-w-xs">
                      Explore Chapter 01 — The Origin and add your silhouettes.
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={() => setIsOpen(false)}
                    className="px-7 py-3.5 bg-[#C8102E] text-white font-subheading text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#9E0B22] transition-colors"
                  >
                    EXPLORE COLLECTION
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex gap-4 p-3.5 bg-[#F8F7F5] border border-[#E7E4DF]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-24 object-cover bg-white border border-[#E7E4DF]"
                    />
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="text-xs font-semibold uppercase tracking-wider text-[#111111] hover:text-[#C8102E] line-clamp-2 transition-colors"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId, item.size, item.color)}
                            aria-label="Remove item"
                            className="text-[#8C8680] hover:text-[#C8102E] cursor-pointer shrink-0 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-[11px] font-code text-[#57534E] mt-1">
                          SIZE {item.size} / {item.color}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center bg-white border border-[#E7E4DF]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.size, item.color, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#57534E] hover:text-[#111111] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-code text-[#111111]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.size, item.color, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#57534E] hover:text-[#111111] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-xs font-code font-semibold text-[#111111]">
                          LKR {(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-[#E7E4DF] bg-[#F8F7F5] space-y-4">
                <div className="flex justify-between items-center font-code">
                  <span className="text-xs text-[#57534E] uppercase tracking-[0.18em]">Subtotal</span>
                  <span className="text-base font-bold text-[#111111]">
                    LKR {subtotal.toLocaleString()}.00
                  </span>
                </div>
                <p className="text-[11px] text-[#57534E]">
                  Delivery fee and discount codes are calculated at checkout.
                </p>
                <Link
                  href="/checkout"
                  onClick={() => setIsOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-[#C8102E] hover:bg-[#9E0B22] text-white font-subheading text-xs font-semibold uppercase tracking-[0.22em] transition-colors"
                >
                  <span>PROCEED TO CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
