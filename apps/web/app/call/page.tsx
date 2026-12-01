"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import VoiceOrb from "@/components/VoiceOrb";
import CanvasSheet, { type Card } from "@/components/CanvasSheet";

const AGENT_WS = process.env.NEXT_PUBLIC_AGENT_WS ?? "ws://localhost:7860/ws";

function CallContent() {
  const params = useSearchParams();
  const router = useRouter();
  const lang = params.get("lang") ?? "hi";
  const topic = params.get("topic");

  const [captions, setCaptions] = useState<{ who: string; text: string }[]>([]);
  const [state, setState] = useState<"listening" | "speaking" | "idle">("idle");
  const [cards, setCards] = useState<Card[]>([]);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [isRecording, setIsRecording] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const recognitionRef = useRef<any>(null);
  const levelRef = useRef(0);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const topicSentRef = useRef(false);

  // Auto-scroll chat to latest message
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [captions]);

  // Speech Recognition Setup
  const initSpeechRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    const langMap: Record<string, string> = {
      hi: "hi-IN",
      en: "en-IN",
      gu: "gu-IN",
      ta: "ta-IN",
      te: "te-IN",
      pa: "pa-IN",
    };
    recognition.lang = langMap[lang] || "hi-IN";

    recognition.onstart = () => {
      setIsRecording(true);
      setState("listening");
      levelRef.current = 0.65;
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.trim();
      if (transcript && wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "user_speech", text: transcript }));
      }
    };

    recognition.onerror = (e: any) => {
      console.warn("Speech recognition error:", e);
      setIsRecording(false);
      setState("idle");
      levelRef.current = 0;
    };

    recognition.onend = () => {
      setIsRecording(false);
      setState("idle");
      levelRef.current = 0;
    };

    return recognition;
  };

  const toggleMic = () => {
    if ("speechSynthesis" in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setState("idle");
    }

    if (isRecording) {
      try {
        recognitionRef.current?.stop();
      } catch (_) {}
      setIsRecording(false);
      setState("idle");
    } else {
      if (!recognitionRef.current) {
        recognitionRef.current = initSpeechRecognition();
      }
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.warn("Could not start recognition:", e);
      }
    }
  };

  useEffect(() => {
    let cancelled = false;
    let ws: WebSocket | null = null;

    function connect() {
      ws = new WebSocket(`${AGENT_WS}?lang=${lang}`);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        if (topic && !topicSentRef.current) {
          topicSentRef.current = true;
          setTimeout(() => {
            if (ws && ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: "user_speech", text: topic }));
              setCaptions((c) => [...c, { who: "student", text: topic }]);
            }
          }, 800);
        }
      };

      ws.onmessage = (ev) => {
        if (typeof ev.data === "string") {
          try {
            const msg = JSON.parse(ev.data);
            if (msg.type === "transcript") {
              setCaptions((c) => [...c.slice(-30), { who: msg.role, text: msg.text }]);

              if (msg.role === "saathi") {
                setState("speaking");
                levelRef.current = 0.85;

                try {
                  recognitionRef.current?.stop();
                } catch (_) {}
                setIsRecording(false);

                if ("speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                  const utterance = new SpeechSynthesisUtterance(msg.text);
                  const voiceLangMap: Record<string, string> = {
                    hi: "hi-IN",
                    en: "en-IN",
                    gu: "gu-IN",
                    ta: "ta-IN",
                    te: "te-IN",
                    pa: "pa-IN",
                  };
                  utterance.lang = voiceLangMap[lang] || "hi-IN";
                  utterance.rate = 1.0;
                  utterance.onend = () => {
                    setState("idle");
                    levelRef.current = 0;
                  };
                  utterance.onerror = () => {
                    setState("idle");
                    levelRef.current = 0;
                  };
                  window.speechSynthesis.speak(utterance);
                } else {
                  setTimeout(() => {
                    setState("idle");
                    levelRef.current = 0;
                  }, 3000);
                }
              }
            }
            if (msg.type === "canvas") {
              setCards((cs) => [...cs, msg.card]);
              setCanvasOpen(true);
            }
          } catch (e) {
            console.error("Parse error:", e);
          }
        }
      };

      ws.onclose = () => {
        setConnected(false);
        if (!cancelled) setTimeout(connect, 2000);
      };
    }

    connect();

    return () => {
      cancelled = true;
      ws?.close();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      try {
        recognitionRef.current?.stop();
      } catch (_) {}
    };
  }, [lang]);

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || wsRef.current?.readyState !== WebSocket.OPEN) return;

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    wsRef.current.send(JSON.stringify({ type: "user_speech", text: inputVal.trim() }));
    setInputVal("");
    setState("idle");
  };

  const langLabels: Record<string, string> = {
    hi: "हिंदी",
    en: "English",
    gu: "ગુજરાતી",
    ta: "தமிழ்",
    te: "తెలుగు",
    pa: "ਪੰਜਾਬੀ",
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between">
      {/* Centered Main Container */}
      <div className="w-full max-w-2xl mx-auto flex-1 flex flex-col justify-between p-4 md:p-6">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-4 border-b border-ink/10">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm font-medium text-ink/70 hover:text-ink transition-colors px-3 py-1.5 rounded-full hover:bg-black/5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            Wapas
          </Link>

          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-semibold tracking-tight text-ink">
              Saathi
            </span>
            <span className="text-xs bg-accent/10 text-accent font-medium px-2 py-0.5 rounded-md border border-accent/20">
              {langLabels[lang] || "हिंदी"}
            </span>
          </div>

          <div
            className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border ${
              connected
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                connected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
              }`}
            />
            {connected ? "Live" : "Connecting"}
          </div>
        </header>

        {/* Center: Voice Orb & Interactive Mic Control */}
        <div className="my-6 flex flex-col items-center justify-center">
          <div
            onClick={toggleMic}
            className="cursor-pointer transition-transform active:scale-95 flex flex-col items-center"
            title="Click orb to speak"
          >
            <VoiceOrb size={190} state={state} level={levelRef.current} />
          </div>

          {/* Dedicated Voice Button */}
          <button
            type="button"
            onClick={toggleMic}
            className={`mt-5 flex items-center gap-2.5 px-6 py-2.5 rounded-full text-sm font-medium transition-all shadow-sm border ${
              state === "speaking"
                ? "bg-amber-50 text-amber-900 border-amber-200 shadow-amber-100"
                : isRecording
                ? "bg-rose-600 text-white border-rose-600 shadow-rose-200 animate-pulse"
                : "bg-paper text-ink border-ink/20 hover:border-accent hover:text-accent hover:shadow"
            }`}
          >
            {state === "speaking" ? (
              <>
                <svg className="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
                <span>Saathi bol rahi hai...</span>
              </>
            ) : isRecording ? (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                <span>Sun rahi hoon... (Boliye, phir click karein)</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
                <span>Tap to Speak (Boliye)</span>
              </>
            )}
          </button>
        </div>

        {/* Conversation Stream (Clean Center Box) */}
        <div className="flex-1 w-full max-h-[36vh] overflow-y-auto space-y-3 p-4 rounded-2xl bg-black/[0.03] border border-ink/10 shadow-inner">
          {captions.length === 0 && (
            <div className="h-full flex items-center justify-center py-8 text-center text-xs text-ink/40 italic">
              Saathi se connect ho rahe hain...
            </div>
          )}
          {captions.map((c, i) => (
            <div
              key={i}
              className={`p-3.5 rounded-2xl text-sm leading-relaxed transition-all ${
                c.who === "saathi"
                  ? "bg-paper text-ink shadow-sm border border-ink/10 mr-8 rounded-tl-sm"
                  : "bg-accent/10 text-ink ml-8 text-right border border-accent/20 rounded-tr-sm"
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 opacity-60 text-[11px] font-semibold uppercase tracking-wider">
                {c.who === "saathi" ? (
                  <span className="text-accent flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                    Saathi
                  </span>
                ) : (
                  <span className="ml-auto">Aap</span>
                )}
              </div>
              <p className="whitespace-pre-wrap">{c.text}</p>
            </div>
          ))}
          <div ref={chatBottomRef} />
        </div>

        {/* Bottom Typing Bar & Action Controls */}
        <div className="pt-4 space-y-3">
          {/* Main Comfortable Text Input */}
          <form onSubmit={handleSendText} className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                className="w-full rounded-2xl border border-ink/20 bg-paper py-3.5 pl-4 pr-12 text-sm text-ink placeholder:text-ink/40 shadow-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
                placeholder="Yahan type karke sawaal poochein (e.g. Photosynthesis kya hai)..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
              />
              {inputVal.trim() && (
                <button
                  type="button"
                  onClick={() => setInputVal("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/30 hover:text-ink/60 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!inputVal.trim()}
              className="rounded-2xl bg-accent px-5 py-3.5 text-sm font-medium text-paper hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all flex items-center gap-1.5"
            >
              <span>Bhejein</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </form>

          {/* Footer Action Bar */}
          <div className="flex items-center justify-between text-xs text-ink/60 px-1 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCanvasOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-ink/15 hover:border-accent hover:text-accent transition-colors bg-paper"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Notes ({cards.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setCaptions([])}
                className="px-3 py-1.5 rounded-full border border-ink/15 hover:border-ink/40 transition-colors bg-paper"
              >
                Clear Chat
              </button>
            </div>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="text-red-600 hover:text-red-700 font-medium px-3 py-1.5 rounded-full hover:bg-red-50 transition-colors"
            >
              End Call
            </button>
          </div>
        </div>

      </div>

      {/* Slide-up Notes / Canvas Sheet */}
      <CanvasSheet cards={cards} open={canvasOpen} onClose={() => setCanvasOpen(false)} />
    </div>
  );
}

export default function Call() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper flex items-center justify-center font-display text-ink">
          Saathi shuru ho raha hai...
        </div>
      }
    >
      <CallContent />
    </Suspense>
  );
}
