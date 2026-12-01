"use client";

// Slide-up canvas for diagrams / steps / notes ("write this down").
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, BookOpen } from "lucide-react";
import { MOTION } from "@/lib/constants";

export interface CanvasCard {
  type: "diagram" | "steps" | "formulas" | "notes";
  content: string;
  lang?: string;
}

interface CanvasSheetProps {
  cards: CanvasCard[];
  open: boolean;
  onClose: () => void;
}

export function CanvasSheet({ cards, open, onClose }: CanvasSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/30 z-30 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Slide-up sheet */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-40 max-h-[75vh] overflow-y-auto
                       rounded-t-3xl bg-[var(--card)] shadow-2xl border-t-2 border-[var(--accent)] p-6"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: MOTION.duration, ease: MOTION.ease }}
          >
            <div className="w-12 h-1.5 bg-[var(--muted)] rounded-full mx-auto mb-4 opacity-40" />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookOpen size={20} className="text-[var(--accent)]" />
                <h2 className="text-xl font-semibold text-[var(--foreground)]">
                  Tumhare Notes ✏️
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--background)] transition-colors"
                aria-label="close"
              >
                <X size={20} />
              </button>
            </div>

            {cards.length === 0 ? (
              <div className="text-center py-8 text-[var(--muted)] text-sm">
                Notes and diagrams will appear here as you study.
              </div>
            ) : (
              <div className="space-y-3">
                {cards.map((c, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[var(--muted)]/20 bg-white dark:bg-[var(--background)] p-4 shadow-sm"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] mb-1.5 flex items-center gap-1.5">
                      <Sparkles size={12} />
                      <span>{c.type}</span>
                    </div>
                    <div className="whitespace-pre-wrap leading-relaxed text-[var(--foreground)] text-sm font-medium">
                      {c.content}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
