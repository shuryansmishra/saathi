"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import VoiceOrb from "@/components/VoiceOrb";
import { api } from "@/lib/api";

const QUICK_TOPICS = [
  { icon: "🌿", text: "Photosynthesis kaise hota hai?" },
  { icon: "⚡", text: "Newton ke 3 laws kya hain?" },
  { icon: "📐", text: "Pythagoras theorem samjhao" },
  { icon: "🧬", text: "Plant cell aur animal cell me difference" },
];

export default function Home() {
  const router = useRouter();
  const [goal, setGoal] = useState("aaj photosynthesis samajhna hai");
  const [lang, setLang] = useState("hi");
  const [textInput, setTextInput] = useState("");

  useEffect(() => {
    api<{ weak_topics: string[] }>("/api/progress")
      .then((p) => {
        if (p.weak_topics?.length) setGoal(`wapas karo: ${p.weak_topics[0]}`);
      })
      .catch(() => {});
  }, []);

  const handleStartWithTopic = (topic: string) => {
    const q = topic.trim();
    if (!q) {
      router.push(`/call?lang=${lang}`);
      return;
    }
    router.push(`/call?lang=${lang}&topic=${encodeURIComponent(q)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleStartWithTopic(textInput || goal);
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-soft selection:text-ink">
      <main className="w-full max-w-lg mx-auto px-4 py-6 sm:py-8 flex flex-col justify-between min-h-screen gap-6">
        
        {/* Top Header */}
        <header className="w-full flex items-center justify-between border-b border-ink/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold tracking-tight text-ink">
              Saathi
            </span>
            <span className="text-[11px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
              study buddy
            </span>
          </div>

          <nav className="flex items-center gap-2 text-sm">
            <Link
              href="/gaps"
              className="px-3 py-1.5 rounded-full border border-ink/15 text-xs font-medium text-ink/80 hover:bg-ink/5 hover:text-ink active:scale-95 transition-all"
            >
              gaps
            </Link>
            <Link
              href="/sprint"
              className="px-3 py-1.5 rounded-full border border-ink/15 text-xs font-medium text-ink/80 hover:bg-ink/5 hover:text-ink active:scale-95 transition-all"
            >
              sprint
            </Link>
            <div className="relative">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="appearance-none bg-paper border border-ink/20 rounded-full pl-3 pr-7 py-1 text-xs font-medium text-ink focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer shadow-sm"
                aria-label="language"
              >
                <option value="hi">हिंदी</option>
                <option value="en">English</option>
                <option value="gu">ગુજરાતી</option>
                <option value="ta">தமிழ்</option>
                <option value="te">తెలుగు</option>
                <option value="pa">ਪੰਜਾਬੀ</option>
              </select>
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-ink/60">
                ▼
              </span>
            </div>
          </nav>
        </header>

        {/* Centerpiece: Centered Voice Orb & Goal Card */}
        <div className="flex flex-col items-center justify-center my-auto text-center gap-5">
          <div className="relative flex items-center justify-center p-3 rounded-full bg-gradient-to-b from-accent/5 to-transparent">
            <VoiceOrb size={220} state="idle" />
          </div>

          {/* Today's Goal Focus */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/70 border border-ink/10 shadow-sm max-w-sm">
            <span className="text-base">🎯</span>
            <p className="text-sm font-medium text-ink/90 truncate">
              {goal}
            </p>
          </div>

          {/* Quick topic suggestion chips */}
          <div className="w-full max-w-md flex flex-wrap items-center justify-center gap-2 pt-1">
            {QUICK_TOPICS.map((topic, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setTextInput(topic.text);
                  handleStartWithTopic(topic.text);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/80 border border-ink/10 text-ink/80 hover:border-accent/40 hover:text-accent hover:bg-white active:scale-95 transition-all shadow-2xs"
              >
                <span>{topic.icon}</span>
                <span className="truncate max-w-[200px]">{topic.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Section: Writing Input Area & Tactile Action Buttons */}
        <div className="w-full flex flex-col gap-3 pb-2">
          
          {/* Writing Box ("likh bhi sakte hain acche se") */}
          <form
            onSubmit={handleSubmit}
            className="w-full rounded-2xl bg-white border border-ink/15 shadow-sm p-1.5 flex items-center gap-2 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 transition-all"
          >
            <span className="pl-3 text-ink/40 text-base">✍️</span>
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Apna sawaal ya topic yahan likho..."
              className="flex-1 bg-transparent py-2.5 text-sm text-ink placeholder:text-ink/40 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Poochhein"
              className="px-4 py-2.5 rounded-xl bg-ink text-paper text-xs font-semibold hover:bg-ink/90 active:scale-95 transition-all shadow-xs flex items-center gap-1 shrink-0"
            >
              <span>Poochho</span>
              <span>→</span>
            </button>
          </form>

          {/* Primary Voice Action Button ("button also, no ai generater") */}
          <button
            type="button"
            onClick={() => handleStartWithTopic(textInput || goal)}
            className="w-full py-4 px-6 rounded-2xl bg-accent text-white text-base font-semibold tracking-wide shadow-md shadow-accent/25 hover:bg-accent/95 hover:shadow-lg hover:shadow-accent/30 active:scale-[0.99] transition-all flex items-center justify-center gap-3 cursor-pointer"
          >
            <span className="text-xl">🎙️</span>
            <span>Saathi se baat karo</span>
          </button>

          <p className="text-center text-[11px] text-ink/50 pt-1">
            Bolo ya likho • Hindi, Hinglish, Gujarati, Tamil, Telugu, Punjabi
          </p>
        </div>

      </main>
    </div>
  );
}
