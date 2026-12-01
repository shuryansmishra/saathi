"use client";
// GAPS wireframe: concepts to revisit, each with "practise aloud" button.
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type Gap } from "@/lib/api";

export default function Gaps() {
  const [gaps, setGaps] = useState<Gap[]>([]);

  useEffect(() => {
    api<Gap[]>("/api/gaps?status=open").then(setGaps).catch(() => {});
  }, []);

  async function reviewed(id: string, score: number) {
    await api(`/api/gaps/${id}/reviewed?score=${score}`, { method: "POST" });
    setGaps(gs => gs.filter(g => g.id !== id));
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl">gaps</h1>
        <Link href="/" className="big-touch text-sm text-ink/60">← wapas</Link>
      </header>
      {gaps.length === 0 && (
        <p className="text-ink/60">koi gap nahi — Saathi se baat karke shuru karo.</p>
      )}
      <ul className="space-y-4">
        {gaps.map(g => (
          <li key={g.id} className="rounded-xl2 border border-ink/10 bg-paper p-4">
            <h2 className="font-display text-lg">{g.concept}</h2>
            {g.misconception && (
              <p className="mt-1 text-sm text-accent">socha tha: {g.misconception}</p>
            )}
            <div className="mt-3 flex gap-3">
              <Link href={`/call?topic=${encodeURIComponent(g.concept)}`}
                    className="big-touch rounded-full bg-accent px-5 text-paper">
                practise aloud
              </Link>
              <button onClick={() => reviewed(g.id, 0.9)}
                      className="big-touch rounded-full border border-ink/20 px-4 text-sm">
                yaad aa gaya
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
