"use client";

import { useRef, useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { PALETTE, MOTION } from "@/lib/constants";

type OrbState = "idle" | "listening" | "speaking" | "thinking";

interface VoiceOrbProps {
  state: OrbState;
  size?: number;
  audioLevel?: number; // 0-1
  onClick?: () => void;
}

const stateColors: Record<OrbState, { from: string; to: string }> = {
  idle: { from: PALETTE.terracotta, to: PALETTE.cream },
  listening: { from: PALETTE.terracotta, to: PALETTE.terracottaLight },
  speaking: { from: PALETTE.sage, to: PALETTE.sageLight },
  thinking: { from: PALETTE.inkLight, to: PALETTE.cream },
};

export function VoiceOrb({ state, size = 160, audioLevel = 0, onClick }: VoiceOrbProps) {
  const controls = useAnimation();
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Audio-reactive scale
  const scale = 1 + audioLevel * 0.15;

  // Breathing animation when idle
  useEffect(() => {
    if (state === "idle" && !reducedMotion) {
      controls.start({
        scale: [1, 1.04, 1],
        transition: {
          duration: 3,
          ease: MOTION.ease,
          repeat: Infinity,
          repeatType: "loop" as const,
        },
      });
    } else {
      controls.stop();
    }
  }, [state, controls, reducedMotion]);

  const { from, to } = stateColors[state];

  return (
    <motion.button
      onClick={onClick}
      className="relative flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)] rounded-full circle-orb"
      style={{ width: size, height: size, borderRadius: "9999px" }}
      animate={
        state === "idle"
          ? controls
          : { scale: reducedMotion ? 1 : scale }
      }
      transition={{ duration: 0.15, ease: MOTION.ease }}
      whileHover={reducedMotion ? {} : { scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      aria-label={
        state === "idle"
          ? "Tap to start talking"
          : state === "listening"
          ? "Listening to you..."
          : state === "speaking"
          ? "Saathi is speaking"
          : "Thinking..."
      }
    >
      {/* Outer glow */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          borderRadius: "9999px",
          background: `radial-gradient(circle, ${from}33 0%, transparent 70%)`,
        }}
        animate={
          state === "speaking"
            ? { scale: [1, 1.3, 1], opacity: [0.5, 0.2, 0.5] }
            : { scale: 1, opacity: 0.3 }
        }
        transition={{ duration: 1.5, repeat: Infinity, ease: MOTION.ease }}
      />

      {/* Main orb */}
      <motion.div
        className="rounded-full"
        style={{
          width: size * 0.75,
          height: size * 0.75,
          borderRadius: "9999px",
          background: `radial-gradient(circle at 35% 35%, ${to}, ${from})`,
          boxShadow: `0 8px 32px ${from}44, inset 0 -4px 12px ${from}22`,
        }}
        animate={
          state === "thinking"
            ? { rotate: [0, 360] }
            : { rotate: 0 }
        }
        transition={
          state === "thinking"
            ? { duration: 3, repeat: Infinity, ease: "linear" }
            : {}
        }
      />

      {/* Inner highlight */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: size * 0.3,
          height: size * 0.3,
          top: size * 0.2,
          left: size * 0.3,
          background: `radial-gradient(circle, ${to}88, transparent)`,
        }}
      />

      {/* State indicator dot */}
      <motion.div
        className="absolute bottom-2 rounded-full"
        style={{
          width: 10,
          height: 10,
          backgroundColor:
            state === "listening" ? "#EF4444" : state === "speaking" ? PALETTE.sage : "transparent",
        }}
        animate={
          state === "listening" ? { scale: [1, 1.3, 1] } : { scale: 1 }
        }
        transition={{ duration: 1, repeat: Infinity }}
      />
    </motion.button>
  );
}
