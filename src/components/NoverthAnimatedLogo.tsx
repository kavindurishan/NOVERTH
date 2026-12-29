"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface LogoSlice {
  id: string;
  /** Exact polygon clip-path in percentage matching the empty gaps of logo-noverth.png (814x164) */
  clipPath: string;
  isCrest?: boolean;
}

const LOGO_SLICES: LogoSlice[] = [
  { id: "crest", clipPath: "polygon(0% 0%, 18% 0%, 18% 100%, 0% 100%)", isCrest: true },
  { id: "N", clipPath: "polygon(18% 0%, 36.48% 0%, 29.62% 100%, 18% 100%)" },
  { id: "O", clipPath: "polygon(36.48% 0%, 45.2% 0%, 45.2% 100%, 29.62% 100%)" },
  { id: "V", clipPath: "polygon(45.2% 0%, 59.15% 0%, 52.29% 100%, 45.2% 100%)" },
  { id: "E", clipPath: "polygon(59.15% 0%, 69.15% 0%, 62.29% 100%, 52.29% 100%)" },
  { id: "R", clipPath: "polygon(69.15% 0%, 76.96% 0%, 76.96% 100%, 62.29% 100%)" },
  { id: "T", clipPath: "polygon(76.96% 0%, 88.93% 0%, 82.07% 100%, 76.96% 100%)" },
  { id: "H", clipPath: "polygon(88.93% 0%, 100% 0%, 100% 100%, 82.07% 100%)" },
];

// Shared synchronized clock so Navbar & Footer logos always animate at the exact same moment
const SYNC_INITIAL_DELAY_MS = 1950;
const SYNC_REPEAT_INTERVAL_MS = 7000;

let sharedCycle = 0;
let sharedStarted = false;
let sharedInitTimeout: ReturnType<typeof setTimeout> | null = null;
let sharedInterval: ReturnType<typeof setInterval> | null = null;
const syncListeners = new Set<(cycle: number) => void>();

function notifyAll() {
  syncListeners.forEach((fn) => fn(sharedCycle));
}

function subscribeToSharedLogoClock(listener: (cycle: number) => void) {
  syncListeners.add(listener);

  if (syncListeners.size === 1 && !sharedInitTimeout && !sharedInterval) {
    // Wait for IntroSplash curtain to lift, then trigger cycle 1 simultaneously on all brand logos
    sharedInitTimeout = setTimeout(() => {
      sharedInitTimeout = null;
      sharedStarted = true;
      sharedCycle = 1;
      notifyAll();

      sharedInterval = setInterval(() => {
        sharedCycle += 1;
        notifyAll();
      }, SYNC_REPEAT_INTERVAL_MS);
    }, SYNC_INITIAL_DELAY_MS);
  } else if (sharedStarted) {
    listener(sharedCycle);
  }

  return () => {
    syncListeners.delete(listener);
    if (syncListeners.size === 0) {
      if (sharedInitTimeout) {
        clearTimeout(sharedInitTimeout);
        sharedInitTimeout = null;
      }
      if (sharedInterval) {
        clearInterval(sharedInterval);
        sharedInterval = null;
      }
    }
  };
}

interface NoverthAnimatedLogoProps {
  /** Sizing class applied to the invisible layout-sizing spacer and each slice image */
  imgClassName: string;
  /** Light surface (tone="dark" -> jet ink logo) or dark surface (tone="light" -> white logo) */
  tone?: "dark" | "light";
  /** "splash" plays once on mount; "brand" syncs Navbar & Footer on the shared clock */
  mode?: "brand" | "splash";
  /** Enable hover lift, tap press, and hover crimson slash (for Navbar & Footer) */
  interactive?: boolean;
}

export function NoverthAnimatedLogo({
  imgClassName,
  tone = "dark",
  mode = "brand",
  interactive = false,
}: NoverthAnimatedLogoProps) {
  const prefersReduced = useReducedMotion();
  const isLightTone = tone === "light";
  const isSplash = mode === "splash";

  // For "brand" mode: starts at 0 (waiting or synced), increments in lockstep across Navbar & Footer
  const [cycle, setCycle] = useState<number>(() => (isSplash ? 1 : sharedStarted ? sharedCycle : 0));

  useEffect(() => {
    if (prefersReduced || isSplash) return;
    return subscribeToSharedLogoClock((nextCycle) => {
      setCycle(nextCycle);
    });
  }, [prefersReduced, isSplash]);

  const stagger = isSplash ? 0.08 : 0.065;
  const focusDuration = isSplash ? 0.62 : 0.56;
  const igniteDuration = isSplash ? 0.72 : 0.66;

  // IMPORTANT: mix-blend-multiply MUST live on the outermost transformed element (this motion.span)
  // with NO transform/will-change wrapper above it, so pure white (#FFF) becomes 100% transparent
  // on any light surface (including off-white #F8F7F5 footer) with zero rectangular box/frame.
  const outerBlend = isLightTone ? "mix-blend-screen" : "mix-blend-multiply";
  const sliceBlend = isLightTone ? "mix-blend-screen" : "mix-blend-multiply";
  const sliceSurface = isLightTone ? "bg-black isolate" : "bg-white isolate";
  const imgFilter = isLightTone ? "brightness-110" : "invert contrast-200";
  const tintBlend = isLightTone ? "mix-blend-multiply" : "mix-blend-screen";

  if (prefersReduced) {
    return (
      <span className={`relative inline-block ${outerBlend}`}>
        <img
          src="/images/brand/logo-noverth.png"
          alt="NOVERTH"
          className={`w-auto object-contain select-none block ${imgClassName} ${imgFilter}`}
        />
      </span>
    );
  }

  const isWaitingForFirstSync = !isSplash && cycle === 0;
  const isInitialEntrance = isSplash || cycle === 1;
  const isTimedWave = !isSplash && cycle > 1;
  const baseDelay = isSplash ? 0.08 : 0.02;

  return (
    <motion.span
      whileHover={interactive ? { scale: 1.035 } : undefined}
      whileTap={interactive ? { scale: 0.97 } : undefined}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
      className={`relative inline-block select-none ${outerBlend}`}
    >
      {/* Invisible spacer image to preserve exact intrinsic aspect ratio & responsive height */}
      <img
        src="/images/brand/logo-noverth.png"
        alt="NOVERTH"
        aria-hidden="false"
        className={`w-auto object-contain block opacity-0 pointer-events-none ${imgClassName}`}
      />

      {/* 8 pixel-exact polygon slices: Crest + N O V E R T H (02 Crimson Ignition + 05 Cinematic Blur Focus) */}
      {LOGO_SLICES.map((slice, idx) => {
        const delay = baseDelay + idx * stagger;

        const sliceInitial = isTimedWave
          ? {
              opacity: 1,
              x: 0,
              scale: 1,
              filter: "blur(0px)",
            }
          : {
              opacity: 0,
              x: slice.isCrest ? 0 : -10,
              scale: slice.isCrest ? 1.16 : 1.08,
              filter: "blur(7px)",
            };

        const sliceAnimate = isWaitingForFirstSync
          ? sliceInitial
          : isTimedWave
            ? {
                opacity: [1, 0.42, 1],
                x: slice.isCrest ? [0, 0, 0] : [0, -5, 0],
                scale: slice.isCrest ? [1, 1.1, 1] : [1, 1.07, 1],
                filter: ["blur(0px)", "blur(3.5px)", "blur(0px)"],
              }
            : {
                opacity: 1,
                x: 0,
                scale: 1,
                filter: "blur(0px)",
              };

        const sliceTransition = isTimedWave
          ? {
              duration: 0.64,
              delay,
              times: [0, 0.36, 1],
              ease: [0.22, 1, 0.36, 1] as const,
            }
          : {
              duration: focusDuration,
              delay,
              ease: [0.22, 1, 0.36, 1] as const,
            };

        return (
          <motion.span
            key={`${slice.id}-${cycle}`}
            aria-hidden="true"
            initial={sliceInitial}
            animate={sliceAnimate}
            transition={sliceTransition}
            style={{ clipPath: slice.clipPath }}
            className={`pointer-events-none absolute inset-0 block ${sliceBlend}`}
          >
            {/* Isolated slice surface so the crimson flash tints ONLY this letter's strokes */}
            <span className={`relative block w-full h-full ${sliceSurface}`}>
              <img
                src="/images/brand/logo-noverth.png"
                alt=""
                className={`w-full h-full object-contain block ${imgFilter}`}
              />

              {/* 02 Crimson Ignition flash per letter */}
              <motion.span
                key={`ignite-${slice.id}-${cycle}`}
                initial={{ opacity: 0 }}
                animate={
                  !isWaitingForFirstSync && (isInitialEntrance || isTimedWave)
                    ? { opacity: [0, 0.96, 0.82, 0] }
                    : { opacity: 0 }
                }
                transition={{
                  duration: igniteDuration,
                  delay,
                  times: [0, 0.28, 0.58, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`pointer-events-none absolute inset-0 block ${tintBlend}`}
                style={{ backgroundColor: "#C8102E" }}
              />
            </span>
          </motion.span>
        );
      })}

      {/* Finishing diagonal crimson-white razor beam (Splash plays once right after H locks in) */}
      {isSplash && !isLightTone && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-screen overflow-hidden"
        >
          <motion.span
            initial={{ x: "-140%", skewX: -24 }}
            animate={{ x: "260%", skewX: -24 }}
            transition={{
              duration: 0.72,
              delay: baseDelay + LOGO_SLICES.length * stagger + 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-y-0 left-0 w-1/2 block"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(200,16,46,0.92) 34%, rgba(255,245,246,0.88) 50%, rgba(200,16,46,0.92) 66%, transparent 100%)",
            }}
          />
        </span>
      )}

      {/* Interactive hover crimson slash for Navbar & Footer */}
      {interactive && !isLightTone && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-screen overflow-hidden"
        >
          <span
            className="logo-hover-slash absolute inset-y-0 -left-1/2 w-3/5 -translate-x-full block"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(200,16,46,0.92) 32%, rgba(255,240,242,0.85) 50%, rgba(200,16,46,0.92) 68%, transparent 100%)",
            }}
          />
        </span>
      )}
    </motion.span>
  );
}
