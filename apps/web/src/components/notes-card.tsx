"use client";

import { motion } from "framer-motion";
import { MOTION } from "@/lib/constants";

interface NotesCardProps {
  title: string;
  content: string;
  language: string;
  createdAt: string;
}

export function NotesCard({ title, content, language, createdAt }: NotesCardProps) {
  return (
    <motion.div
      className="card-hand-drawn bg-[var(--card)] p-5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION.duration, ease: MOTION.ease }}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold">{title}</h3>
        <span className="text-xs text-[var(--muted)] bg-[var(--background)] px-2 py-1 rounded-full">
          {language}
        </span>
      </div>
      <p className="text-sm text-[var(--muted)] leading-relaxed">{content}</p>
      <p className="text-xs text-[var(--muted)] mt-3">{createdAt}</p>
    </motion.div>
  );
}
