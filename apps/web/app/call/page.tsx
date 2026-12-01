"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import VoiceOrb from "@/components/VoiceOrb";
import CanvasSheet, { type Card } from "@/components/CanvasSheet";

const AGENT_WS = process.env.NEXT_PUBLIC_AGENT_WS ?? "ws://localhost:7860/ws";

function cleanForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/#+\s*/g, "")
    .replace(/[-*•]\s+/g, "")
    .replace(/\n+/g, " ")
    .replace(/🎯|🌿|⚡|📐|🧬|✍️|🎙️|🔴|⏹️|👋/g, "")
    .trim();
}

function CallContent() {
  const params = useSearchParams();
  const router = useRouter();
  const lang = params.get("lang") ?? "hi";
  const topic = params.get("topic");

  const [captions, setCaptions] = useState<{ who: string; text: string }[]>([]);
  const [state, setState] = useState<"listening" | "speaking" | "idle" | "thinking">("idle");
  const [cards, setCards] = useState<Card[]>([]);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<any>(null);
  const levelRef = useRef(0);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<any>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const topicSentRef = useRef(false);

  // Auto-scroll chat to latest message
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [captions, liveTranscript, state]);

  // Clean speech synthesis wrapper
  const speakText = (text: string) => {
    if (!("speechSynthesis" in window)) {
      setTimeout(() => setState("idle"), 2500);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const cleaned = cleanForSpeech(text);
      if (!cleaned) {
        setState("idle");
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleaned);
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

      // Select matching voice if available
      const voices = window.speechSynthesis.getVoices();
      const targetLang = voiceLangMap[lang] || "hi-IN";
      const matched = voices.find(
        (v) => v.lang.replace("_", "-") === targetLang || v.lang.startsWith(targetLang.slice(0, 2))
      );
      if (matched) utterance.voice = matched;

      utterance.onstart = () => {
        setState("speaking");
        levelRef.current = 0.8;
      };

      utterance.onend = () => {
        setState("idle");
        levelRef.current = 0;
      };

      utterance.onerror = () => {
        setState("idle");
        levelRef.current = 0;
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error:", e);
      setState("idle");
      levelRef.current = 0;
    }
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setState("idle");
    levelRef.current = 0;
  };

  // Start real Audio Recording via MediaRecorder + live volume meter
  const startRecording = async () => {
    setMicError(null);
    stopSpeaking();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      audioStreamRef.current = stream;

      // Audio volume meter for VoiceOrb
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const audioCtx = new AudioCtx();
          audioContextRef.current = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const updateVolume = () => {
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avg = sum / dataArray.length;
            levelRef.current = Math.min(1, avg / 60);
            rafRef.current = requestAnimationFrame(updateVolume);
          };
          updateVolume();
        }
      } catch (err) {
        console.warn("Audio meter setup skipped:", err);
      }

      // Determine supported mime type
      let mimeType = "audio/webm";
      if (!MediaRecorder.isTypeSupported("audio/webm")) {
        if (MediaRecorder.isTypeSupported("audio/mp4")) mimeType = "audio/mp4";
        else mimeType = "";
      }

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const finalBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        // Convert to Base64
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Data = (reader.result as string)?.split(",")[1];
          if (base64Data && wsRef.current?.readyState === WebSocket.OPEN) {
            setState("thinking");
            wsRef.current.send(
              JSON.stringify({
                type: "audio_blob",
                mimeType: finalBlob.type || "audio/webm",
                data: base64Data,
              })
            );
          }
        };
        reader.readAsDataURL(finalBlob);

        // Cleanup stream & audio context
        stream.getTracks().forEach((track) => track.stop());
        if (audioContextRef.current) {
          audioContextRef.current.close().catch(() => {});
          audioContextRef.current = null;
        }
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        levelRef.current = 0;
        setRecordingSeconds(0);
        if (timerRef.current) clearInterval(timerRef.current);
      };

      recorder.start(250);
      setState("listening");

      // Optional real-time speech recognition for live on-screen text preview
      try {
        const SpeechRec =
          (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRec) {
          const recognition = new SpeechRec();
          recognition.continuous = true;
          recognition.interimResults = true;
          const langMap: Record<string, string> = {
            hi: "hi-IN",
            en: "en-IN",
            gu: "gu-IN",
            ta: "ta-IN",
            te: "te-IN",
            pa: "pa-IN",
          };
          recognition.lang = langMap[lang] || "hi-IN";
          recognition.onresult = (ev: any) => {
            let transcript = "";
            for (let i = ev.resultIndex; i < ev.results.length; i++) {
              transcript += ev.results[i][0].transcript;
            }
            if (transcript) setLiveTranscript(transcript);
          };
          recognition.onerror = () => {};
          recognition.onend = () => {};
          recognition.start();
          recognitionRef.current = recognition;
        }
      } catch (_) {}

      // Recording elapsed timer
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch (err: any) {
      console.error("Microphone access error:", err);
      setMicError("Microphone access nahi mila. Kripya browser settings mein mic allow karein.");
      setState("idle");
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
      recognitionRef.current = null;
    }
    setLiveTranscript("");

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  };

  const toggleMic = () => {
    if (state === "speaking") {
      stopSpeaking();
      return;
    }
    if (state === "listening") {
      stopRecording();
    } else {
      startRecording();
    }
  };

  // WebSocket lifecycle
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
              setState("thinking");
            }
          }, 600);
        }
      };

      ws.onmessage = (ev) => {
        if (typeof ev.data === "string") {
          try {
            const msg = JSON.parse(ev.data);

            if (msg.type === "transcript") {
              setCaptions((c) => [...c.slice(-40), { who: msg.role, text: msg.text }]);

              if (msg.role === "saathi") {
                speakText(msg.text);
              }
            }

            if (msg.type === "canvas") {
              setCards((cs) => [...cs, msg.card]);
              setCanvasOpen(true);
            }
          } catch (e) {
            console.error("Message parse error:", e);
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
      stopSpeaking();
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (timerRef.current) clearInterval(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [lang]);

  // Send Text Input
  const handleSendText = (e: FormEvent) => {
    e.preventDefault();
    const text = inputVal.trim();
    if (!text || wsRef.current?.readyState !== WebSocket.OPEN) return;

    stopSpeaking();
    stopRecording();

    setState("thinking");
    wsRef.current.send(JSON.stringify({ type: "user_speech", text }));
    setInputVal("");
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
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-soft selection:text-ink">
      <div className="w-full max-w-xl mx-auto flex-1 flex flex-col justify-between p-4 sm:p-6 min-h-screen">
        
        {/* Top Header */}
        <header className="flex items-center justify-between pb-3 border-b border-ink/10">
          <Link
            href="/"
            onClick={stopSpeaking}
            className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full border border-ink/15 hover:bg-ink/5 transition-all"
          >
            ← Wapas
          </Link>

          <div className="flex items-center gap-2">
            <span className="font-display text-xl font-bold tracking-tight text-ink">
              Saathi
            </span>
            <span className="text-[11px] font-medium bg-accent/10 text-accent px-2 py-0.5 rounded-full border border-accent/20">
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
            {connected ? "Connected" : "Reconnecting"}
          </div>
        </header>

        {/* Center: Voice Orb & Interactive Listening Display */}
        <div className="my-auto flex flex-col items-center justify-center py-4">
          <div
            onClick={toggleMic}
            className="cursor-pointer transition-transform active:scale-95 flex flex-col items-center p-2 rounded-full hover:bg-black/5"
            title={state === "listening" ? "Stop recording" : "Click to speak"}
          >
            <VoiceOrb size={190} state={state === "thinking" ? "idle" : state} level={levelRef.current} />
          </div>

          {/* Status Badge */}
          <div className="mt-3 text-center">
            {state === "speaking" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 text-accent border border-accent/20 text-xs font-medium animate-pulse">
                <span>🔊</span> Saathi bol rahi hai...
              </span>
            )}
            {state === "listening" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium animate-pulse">
                <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                Aapki aawaz sun rahi hoon ({recordingSeconds}s)...
              </span>
            )}
            {state === "thinking" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium animate-pulse">
                <span>⏳</span> Saathi samajh rahi hai...
              </span>
            )}
            {state === "idle" && (
              <span className="text-xs text-ink/60">
                Aapki baari — button dabakar boliye ya likhiye
              </span>
            )}
          </div>

          {/* Live speech preview if available */}
          {liveTranscript && state === "listening" && (
            <p className="mt-2 text-xs italic text-ink/70 max-w-sm text-center px-4 py-1.5 rounded-lg bg-white/70 border border-ink/10">
              &quot;{liveTranscript}&quot;
            </p>
          )}

          {/* Mic error notice if blocked */}
          {micError && (
            <div className="mt-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5 max-w-xs text-center">
              <p className="font-medium">{micError}</p>
              <button
                type="button"
                onClick={startRecording}
                className="mt-1 text-[11px] underline font-semibold text-rose-800"
              >
                Dubara koshish karein
              </button>
            </div>
          )}

          {/* Big Tactile Speak / Stop Control Button */}
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMic}
              className={`px-6 py-3.5 rounded-2xl text-sm font-semibold transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer ${
                state === "listening"
                  ? "bg-rose-600 text-white shadow-rose-200 animate-pulse hover:bg-rose-700"
                  : state === "speaking"
                  ? "bg-ink text-paper hover:bg-ink/90"
                  : "bg-accent text-white shadow-accent/25 hover:bg-accent/95"
              }`}
            >
              {state === "listening" ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-white" />
                  <span>Sunna band karein & Bhejein</span>
                </>
              ) : state === "speaking" ? (
                <>
                  <span>⏹️</span>
                  <span>Roko (Interrupt)</span>
                </>
              ) : (
                <>
                  <span className="text-base">🎙️</span>
                  <span>Boliye (Tap to Speak)</span>
                </>
              )}
            </button>

            {state === "speaking" && (
              <button
                type="button"
                onClick={stopSpeaking}
                className="px-3.5 py-3.5 rounded-2xl border border-ink/15 text-xs text-ink/70 hover:bg-ink/5"
                title="Mute audio"
              >
                🔇 Mute
              </button>
            )}
          </div>
        </div>

        {/* Conversation Stream (Chat transcript) */}
        <div className="w-full max-h-[35vh] overflow-y-auto space-y-2.5 p-3.5 rounded-2xl bg-white/80 border border-ink/10 shadow-xs">
          {captions.length === 0 && (
            <div className="py-6 text-center text-xs text-ink/40 italic">
              Saathi se connect ho rahe hain...
            </div>
          )}
          {captions.map((c, i) => (
            <div
              key={i}
              className={`p-3 rounded-2xl text-sm leading-relaxed transition-all ${
                c.who === "saathi"
                  ? "bg-paper text-ink shadow-2xs border border-ink/10 mr-6 rounded-tl-xs"
                  : "bg-accent/10 text-ink ml-6 text-right border border-accent/20 rounded-tr-xs"
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 opacity-70 text-[11px] font-bold uppercase tracking-wider">
                {c.who === "saathi" ? (
                  <span className="text-accent flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
                    Saathi
                  </span>
                ) : (
                  <span className="ml-auto text-ink/80">Aap</span>
                )}
              </div>
              <p className="whitespace-pre-wrap">{c.text}</p>
            </div>
          ))}
          <div ref={chatBottomRef} />
        </div>

        {/* Bottom Typing Bar */}
        <div className="pt-3 space-y-2">
          <form onSubmit={handleSendText} className="flex items-center gap-2">
            <input
              type="text"
              className="flex-1 rounded-2xl border border-ink/20 bg-white py-3 pl-4 pr-3 text-sm text-ink placeholder:text-ink/40 shadow-xs focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
              placeholder="Yahan type karein (e.g. Photosynthesis kaise hota hai)..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
            <button
              type="submit"
              disabled={!inputVal.trim()}
              className="rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed shadow-xs active:scale-95 transition-all shrink-0"
            >
              Bhejo →
            </button>
          </form>

          {/* Quick Actions Footer */}
          <div className="flex items-center justify-between text-xs text-ink/60 px-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCanvasOpen(true)}
                className="flex items-center gap-1 px-3 py-1 rounded-full border border-ink/15 hover:border-accent hover:text-accent bg-paper transition-all"
              >
                <span>📝 Notes ({cards.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setCaptions([])}
                className="px-2.5 py-1 rounded-full border border-ink/15 hover:bg-ink/5 bg-paper transition-all"
              >
                Clear
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                router.push("/");
              }}
              className="text-red-600 hover:text-red-700 font-medium px-3 py-1 rounded-full hover:bg-red-50 transition-colors"
            >
              Call Khatam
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
        <div className="min-h-screen bg-paper text-ink flex items-center justify-center text-sm text-ink/60">
          Saathi load ho rahi hai...
        </div>
      }
    >
      <CallContent />
    </Suspense>
  );
}
