"use client";

import { motion } from "framer-motion";
import { MOTION } from "@/lib/constants";

interface SprintTimerProps {
  minutes: number;
  seconds: number;
  progress: number;
}

export function SprintTimer({ minutes, seconds, progress }: SprintTimerProps) {
  const circumference = 2 * Math.PI * 60;
  const offset = circumference * (1 - progress);

  return (
    <motion.div
      className="relative flex items-center justify-center"
      style={{ width: 160, height: 160 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Background ring */}
      <svg
        className="absolute"
        width="160"
        height="160"
        viewBox="0 0 140 140"
      >
        <circle
          cx="70"
          cy="70"
          r="60"
          fill="none"
          stroke="var(--card)"
          strokeWidth="6"
        />
        <motion.circle
          cx="70"
          cy="70"
          r="60"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 70 70)"
          transition={{ duration: 0.5, ease: MOTION.ease }}
        />
      </svg>

      {/* Time display */}
      <div className="text-center z-10">
        <p className="text-3xl font-semibold tabular-nums">
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </p>
      </div>
    </motion.div>
  );
}
