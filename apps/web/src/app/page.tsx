"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { VoiceOrb } from "@/components/voice-orb";
import { GapCard } from "@/components/gap-card";
import { ColabBridge } from "@/components/colab-bridge";
import { MOTION, LANGUAGES } from "@/lib/constants";
import { Mic, BookOpen, Target, Settings, Upload } from "lucide-react";
import Link from "next/link";

const recentGaps = [
  { id: "1", concept: "Photosynthesis", misconception: "Plants don't breathe", nextReview: "Tomorrow" },
  { id: "2", concept: "Mitosis", misconception: "Cells split randomly", nextReview: "In 3 days" },
  { id: "3", concept: "Newton's 3rd Law", misconception: "Forces are unequal", nextReview: "Today" },
];

export default function HomePage() {
  const [greeting] = useState("नमस्ते! 👋");

  return (
    <div className="flex flex-col items-center justify-between min-h-screen px-6 py-8">
      {/* Header */}
      <motion.div
        className="w-full flex justify-between items-center"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: MOTION.duration, ease: MOTION.ease }}
      >
        <h1 className="text-2xl font-semibold text-[var(--foreground)]">
          Saathi
        </h1>
        <Link
          href="/settings"
          className="p-2 rounded-full hover:bg-[var(--card)] transition-colors"
        >
          <Settings size={22} className="text-[var(--muted)]" />
        </Link>
      </motion.div>

      {/* Greeting — no guilt, just warmth */}
      <motion.div
        className="text-center mt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: MOTION.duration, ease: MOTION.ease }}
      >
        <p className="text-3xl mb-2">{greeting}</p>
        <p className="text-[var(--muted)] text-lg">
          What shall we learn today?
        </p>
      </motion.div>

      {/* Voice Orb — the hero */}
      <motion.div
        className="flex-1 flex items-center justify-center my-8"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, ...MOTION.spring }}
      >
        <Link href="/call">
          <VoiceOrb state="idle" size={200} />
        </Link>
      </motion.div>

      {/* Primary action — tiny first step */}
      <motion.div
        className="w-full space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: MOTION.duration, ease: MOTION.ease }}
      >
        <Link
          href="/call"
          className="flex items-center justify-center gap-3 w-full py-4 px-6 rounded-2xl
                     bg-[var(--accent)] text-white text-lg font-medium
                     hover:opacity-90 transition-opacity"
        >
          <Mic size={22} />
          Let&apos;s study
        </Link>

        {/* Secondary actions */}
        <div className="flex gap-3">
          <Link
            href="/gaps"
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl
                       bg-[var(--card)] text-[var(--foreground)] font-medium
                       hover:opacity-80 transition-opacity"
          >
            <BookOpen size={18} />
            My Gaps
          </Link>
          <Link
            href="/sprint"
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl
                       bg-[var(--card)] text-[var(--foreground)] font-medium
                       hover:opacity-80 transition-opacity"
          >
            <Target size={18} />
            Focus Sprint
          </Link>
        </div>

        {/* Upload documents — Google Notebook-style */}
        <Link
          href="/notebook"
          className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl
                     border-2 border-dashed border-[var(--muted)] text-[var(--muted)]
                     hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
        >
          <Upload size={18} />
          Upload notes or textbook
        </Link>

        {/* Google Colab Self-Improving AI Bridge */}
        <div className="pt-2">
          <ColabBridge />
        </div>
      </motion.div>

      {/* Recent gaps — horizontal scroll */}
      {recentGaps.length > 0 && (
        <motion.div
          className="w-full mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: MOTION.duration }}
        >
          <h2 className="text-sm font-medium text-[var(--muted)] mb-3">
            Review soon
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2">
            {recentGaps.map((gap) => (
              <GapCard key={gap.id} gap={gap} compact />
            ))}
          </div>
        </motion.div>
      )}

      {/* Footer / Privacy Link */}
      <div className="w-full text-center mt-6 pb-2">
        <Link
          href="/privacy"
          className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors underline decoration-dotted"
        >
          Privacy, DPDP & Data Rights 🛡️
        </Link>
      </div>
    </div>
  );
}
