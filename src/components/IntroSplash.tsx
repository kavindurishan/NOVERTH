"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { NoverthAnimatedLogo } from "./NoverthAnimatedLogo";

export function IntroSplash() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    setVisible(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setVisible(false), 1850);
    return () => clearTimeout(timer);
  }, [visible]);

  if (isAdmin) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="noverth-curtain-splash"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center overflow-hidden cursor-pointer select-none px-6"
          aria-label="NOVERTH Intro"
        >
          {/* Subtle top crimson accent line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-0 inset-x-0 h-[3px] bg-[#C8102E] origin-left"
          />

          <div className="flex flex-col items-center gap-5">
            {/* Letter-by-letter 02 Crimson Ignition + 05 Cinematic Blur Focus */}
            <NoverthAnimatedLogo
              imgClassName="w-[230px] sm:w-[320px] h-auto"
              tone="dark"
              mode="splash"
            />

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.65, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="h-[2px] w-24 bg-[#C8102E] origin-center"
            />
            <motion.p
              initial={{ opacity: 0, y: 6, letterSpacing: "0.46em" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.34em" }}
              transition={{ duration: 0.55, delay: 0.78, ease: [0.22, 1, 0.36, 1] }}
              className="font-code text-[10px] sm:text-[11px] uppercase text-[#57534E]"
            >
              BE YOUR OWN STANDARD
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
