"use client";
// Slide-up canvas for diagrams / steps / notes ("write this down").
import { useEffect, useRef } from "react";

export type Card = { type: string; content: string; lang?: string };

export default function CanvasSheet({ cards, open, onClose }: {
  cards: Card[]; open: boolean; onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 max-h-[70vh] overflow-y-auto
                    rounded-t-xl2 bg-paper shadow-2xl border-t-2 border-accent p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl">tumhare notes</h2>
        <button onClick={onClose} className="big-touch text-ink/70" aria-label="close">✕</button>
      </div>
      {cards.map((c, i) => (
        <div key={i} className="mb-4 rounded-xl2 border border-ink/10 bg-paper p-4">
          <div className="text-xs uppercase tracking-widest text-sage mb-1">{c.type}</div>
          <div className="whitespace-pre-wrap leading-relaxed">{c.content}</div>
        </div>
      ))}
    </div>
  );
}
