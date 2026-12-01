"use client";

import { motion } from "framer-motion";
import { GapCard } from "@/components/gap-card";
import { MOTION } from "@/lib/constants";
import { ArrowLeft, Brain } from "lucide-react";
import Link from "next/link";

const gaps = [
  {
    id: "1",
    concept: "Photosynthesis",
    misconception: "Plants don't need CO2 for photosynthesis",
    nextReview: "Today",
  },
  {
    id: "2",
    concept: "Mitosis vs Meiosis",
    misconception: "Both produce identical cells",
    nextReview: "Tomorrow",
  },
  {
    id: "3",
    concept: "Newton's Third Law",
    misconception: "Action and reaction forces cancel out",
    nextReview: "In 3 days",
  },
  {
    id: "4",
    concept: "Quadratic Equations",
    misconception: "Discriminant determines only the number of roots",
    nextReview: "In 5 days",
  },
];

export default function GapsPage() {
  return (
    <div className="flex flex-col min-h-screen px-6 py-6">
      {/* Header */}
      <motion.div
        className="flex items-center gap-3 mb-6"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: MOTION.duration, ease: MOTION.ease }}
      >
        <Link
          href="/"
          className="p-2 rounded-full hover:bg-[var(--card)] transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Brain size={22} className="text-[var(--accent)]" />
            Knowledge Gaps
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Things we&apos;re working on together
          </p>
        </div>
      </motion.div>

      {/* Gap cards */}
      <div className="space-y-4">
        {gaps.map((gap, i) => (
          <motion.div
            key={gap.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: i * 0.1,
              duration: MOTION.duration,
              ease: MOTION.ease,
            }}
          >
            <GapCard gap={gap} />
          </motion.div>
        ))}
      </div>

      {/* Encouragement — growth mindset */}
      <motion.div
        className="mt-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p className="text-[var(--muted)] text-sm">
          Every gap is a step closer to understanding 🌱
        </p>
      </motion.div>
    </div>
  );
}
