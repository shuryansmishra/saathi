"use client";

import { motion } from "framer-motion";
import { MOTION } from "@/lib/constants";

interface Gap {
  id: string;
  concept: string;
  misconception: string;
  nextReview: string;
}

interface GapCardProps {
  gap: Gap;
  compact?: boolean;
}

export function GapCard({ gap, compact = false }: GapCardProps) {
  if (compact) {
    return (
      <motion.div
        className="card-hand-drawn bg-[var(--card)] p-3 min-w-[160px] flex-shrink-0"
        whileHover={{ y: -2 }}
        transition={{ duration: 0.2, ease: MOTION.ease }}
      >
        <p className="font-medium text-sm truncate">{gap.concept}</p>
        <p className="text-xs text-[var(--muted)] mt-1">{gap.nextReview}</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="card-hand-drawn bg-[var(--card)] p-5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION.duration, ease: MOTION.ease }}
    >
      <div className="flex items-start justify-between">
        <h3 className="font-semibold text-lg">{gap.concept}</h3>
        <span className="text-xs text-[var(--muted)] bg-[var(--background)] px-2 py-1 rounded-full">
          {gap.nextReview}
        </span>
      </div>
      <div className="mt-3 space-y-2">
        <div>
          <p className="text-xs font-medium text-red-500/80">What you said:</p>
          <p className="text-sm text-[var(--muted)]">{gap.misconception}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-[var(--success)]">Let&apos;s fix:</p>
          <p className="text-sm">We&apos;ll review this together soon.</p>
        </div>
      </div>
    </motion.div>
  );
}
