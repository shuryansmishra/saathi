"use client";
// SPRINT wireframe: timer, soft presence, one-tap "I'm here" check-in. No countdown pressure.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

const MINS = 25;

export default function Sprint() {
  const [elapsed, setElapsed] = useState(0);
  const [sid, setSid] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  async function start() {
    const r = await api<{ id: string }>("/api/sprints", {
      method: "POST", body: JSON.stringify({ minutes: MINS }),
    });
    setSid(r.id);
    timer.current = setInterval(() => setElapsed(e => e + 1), 60_000);
  }

  async function checkin() {
    if (sid) await api(`/api/sprints/${sid}/checkin`, {
      method: "POST", body: JSON.stringify({ note: "still here" }),
    });
  }

  async function end() {
    if (sid) await api(`/api/sprints/${sid}/end`, { method: "POST" });
    if (timer.current) clearInterval(timer.current);
    setDone(true);
  }

  const left = Math.max(0, MINS - elapsed);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-6">
      <Link href="/" className="absolute left-6 top-6 text-ink/60">← wapas</Link>

      {!sid && !done && (
        <>
          <p className="font-display text-3xl text-center max-w-xs">
            bas ek chhota sa step — {MINS} minute.
          </p>
          <button onClick={start}
                  className="big-touch rounded-full bg-accent px-10 py-4 text-xl text-paper">
            shuru karo
          </button>
        </>
      )}

      {sid && !done && (
        <>
          <div className="text-center">
            <div className="font-display text-7xl">{left}<span className="text-2xl"> min</span></div>
            <p className="mt-2 text-ink/60">main yahin hoon. apni speed se.</p>
          </div>
          <button onClick={checkin}
                  className="big-touch rounded-full border-2 border-sage px-8 py-3">
            main yahin hoon
          </button>
          <button onClick={end} className="big-touch text-sm text-ink/50">
            bas itna hi aaj ke liye
          </button>
        </>
      )}

      {done && (
        <p className="font-display text-2xl text-center max-w-xs">
          ho gaya. kal fir — bina guilt ke.
        </p>
      )}
    </main>
  );
}
