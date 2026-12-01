"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { VoiceOrb } from "@/components/voice-orb";
import { MOTION, API_BASE } from "@/lib/constants";
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Captions,
  Mic,
  MicOff,
  Sparkles,
  Send,
  AlertCircle,
  Volume2
} from "lucide-react";
import Link from "next/link";

export default function CallPage() {
  const [orbState, setOrbState] = useState<"idle" | "listening" | "speaking" | "thinking">("idle");
  const [audioLevel, setAudioLevel] = useState(0);
  const [captions, setCaptions] = useState("Tap the orb to start speaking...");
  const [showCaptions, setShowCaptions] = useState(true);
  const [showCanvas, setShowCanvas] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [diagramContent, setDiagramContent] = useState<string | null>(null);
  const [textInput, setTextInput] = useState("");
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Speak aloud with browser speech synthesis
  const speakAloud = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.05;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Process text question with backend Gemini
  const handleTextQuestion = useCallback(async (text: string) => {
    setIsConnected(true);
    setCaptions(text);
    setOrbState("thinking");

    try {
      const res = await fetch(`${API_BASE}/speech/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: "hi" }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrbState("speaking");
        setCaptions(data.spoken_reply);
        setShowCanvas(true);
        setDiagramContent(data.diagram);
        speakAloud(data.spoken_reply);

        setTimeout(() => setOrbState("idle"), 6000);
        return;
      }
    } catch (err) {
      console.warn("Backend error:", err);
    }

    // Graceful fallback
    setTimeout(() => {
      setOrbState("speaking");
      setCaptions("બહુ સરસ! Photosynthesis માં sunlight અને CO2 દ્વારા glucose બને છે.");
      setShowCanvas(true);
      setDiagramContent("☀️ Sunlight + 💧 H2O + 💨 CO2 ──▶ 🍬 Glucose + 🌿 O2");
      speakAloud("Photosynthesis mein plants sunlight aur CO2 use karke glucose banate hain.");
      setTimeout(() => setOrbState("idle"), 4000);
    }, 1000);
  }, []);

  // Send recorded voice audio directly to Gemini
  const sendAudioToGemini = async (audioBlob: Blob) => {
    setOrbState("thinking");
    setCaptions("Gemini is listening and understanding your voice...");

    const formData = new FormData();
    formData.append("audio", audioBlob, "user_speech.webm");
    formData.append("language", "hi");

    try {
      const res = await fetch(`${API_BASE}/speech/listen-and-explain`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setOrbState("speaking");
        setCaptions(data.spoken_reply);
        setShowCanvas(true);
        setDiagramContent(data.diagram);
        speakAloud(data.spoken_reply);

        setTimeout(() => setOrbState("idle"), 6000);
        return;
      }
    } catch (e) {
      console.warn("Audio explain error:", e);
    }

    // Fallback if network blocked
    handleTextQuestion("Teach me photosynthesis in simple words");
  };

  // Start listening to microphone
  const startListening = async () => {
    setMicError(null);
    setIsConnected(true);
    setCaptions("Listening to you... Speak in Hindi, Hinglish, Gujarati, or English!");
    setOrbState("listening");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Live browser speech recognition for real-time text feedback
      try {
        const SpeechRecognition =
          (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          const rec = new SpeechRecognition();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = "hi-IN";
          rec.onresult = (e: any) => {
            let heard = "";
            for (let i = e.resultIndex; i < e.results.length; i++) {
              heard += e.results[i][0].transcript;
            }
            if (heard.trim()) {
              setCaptions(`"${heard}"`);
            }
          };
          rec.start();
          recognitionRef.current = rec;
        }
      } catch {}

      // Audio reactive analyzer
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateVolume = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const normalized = Math.min(1, avg / 60);
        setAudioLevel(normalized);
        animFrameRef.current = requestAnimationFrame(updateVolume);
      };
      updateVolume();

      // Media recorder
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

      const mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        setAudioLevel(0);
        // Safely stop stream tracks AFTER recording completes
        stream.getTracks().forEach((t) => t.stop());

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mimeType || "audio/webm",
        });
        sendAudioToGemini(audioBlob);
      };

      mediaRecorder.start(250);
    } catch (err: any) {
      console.error("Mic access error:", err);
      setMicError("Microphone access was denied. You can tap any topic or type below!");
      setOrbState("idle");
    }
  };

  // Stop listening and trigger explanation
  const stopListening = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setOrbState("thinking");
  };

  // Tap orb to toggle speaking
  const handleOrbToggle = () => {
    if (orbState === "listening") {
      stopListening();
    } else {
      startListening();
    }
  };

  const endCall = () => {
    stopListening();
    setIsConnected(false);
    setOrbState("idle");
    setCaptions("Call ended. Tap the orb to start again.");
  };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--background)]">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between px-4 pt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Link
          href="/"
          onClick={endCall}
          className="flex items-center gap-2 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="text-sm">End</span>
        </Link>

        <div className="flex gap-2">
          <button
            onClick={() => setShowCaptions(!showCaptions)}
            className={`p-2 rounded-full transition-colors ${
              showCaptions ? "bg-[var(--accent)] text-white" : "text-[var(--muted)]"
            }`}
            aria-label="Toggle captions"
          >
            <Captions size={18} />
          </button>
          <button
            onClick={() => setShowCanvas(!showCanvas)}
            className="p-2 rounded-full text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            aria-label="Toggle canvas"
          >
            {showCanvas ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        </div>
      </motion.div>

      {/* Hero Voice Orb */}
      <div className={`flex-1 flex flex-col items-center justify-center px-6 ${showCanvas ? "flex-[0.4]" : ""}`}>
        <motion.div
          layout
          transition={{ duration: MOTION.duration, ease: MOTION.ease }}
        >
          <VoiceOrb
            state={orbState}
            size={showCanvas ? 130 : 210}
            audioLevel={audioLevel}
            onClick={handleOrbToggle}
          />
        </motion.div>

        {/* Captions */}
        <AnimatePresence>
          {showCaptions && (
            <motion.div
              className="mt-4 px-4 text-center max-w-sm"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: MOTION.ease }}
            >
              <p className="text-base font-medium text-[var(--foreground)]">{captions}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status Action Button */}
        <div className="mt-4 flex flex-col items-center gap-3 w-full max-w-xs">
          <motion.button
            onClick={handleOrbToggle}
            className={`flex items-center justify-center gap-2 w-full py-3 px-6 rounded-2xl font-semibold text-base transition-all shadow-md ${
              orbState === "listening"
                ? "bg-red-500 text-white animate-pulse"
                : "bg-[var(--accent)] text-white hover:opacity-95"
            }`}
            whileTap={{ scale: 0.96 }}
          >
            {orbState === "listening" ? <MicOff size={20} /> : <Mic size={20} />}
            <span>{orbState === "listening" ? "Stop & Get Explanation" : "Tap Orb or Speak"}</span>
          </motion.button>

          {micError && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs border border-amber-200">
              <AlertCircle size={16} className="shrink-0" />
              <span>{micError}</span>
            </div>
          )}

          {/* Quick Study Chips */}
          <div className="w-full pt-1">
            <p className="text-xs text-[var(--muted)] text-center mb-1.5">Or tap to learn directly:</p>
            <div className="flex flex-wrap gap-1.5 justify-center">
              <button
                onClick={() => handleTextQuestion("Teach me photosynthesis in simple terms")}
                className="text-xs py-1.5 px-3 rounded-full bg-[var(--card)] hover:bg-[var(--accent)] hover:text-white transition-colors border border-[var(--muted)]/20"
              >
                ☀️ Photosynthesis
              </button>
              <button
                onClick={() => handleTextQuestion("Explain Newton's third law with an example")}
                className="text-xs py-1.5 px-3 rounded-full bg-[var(--card)] hover:bg-[var(--accent)] hover:text-white transition-colors border border-[var(--muted)]/20"
              >
                🚗 Newton&apos;s 3rd Law
              </button>
              <button
                onClick={() => handleTextQuestion("Mane mitosis samjhao")}
                className="text-xs py-1.5 px-3 rounded-full bg-[var(--card)] hover:bg-[var(--accent)] hover:text-white transition-colors border border-[var(--muted)]/20"
              >
                🧬 Mitosis (ગુજરાતી)
              </button>
            </div>
          </div>

          {/* Type bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (textInput.trim()) {
                handleTextQuestion(textInput.trim());
                setTextInput("");
              }
            }}
            className="flex gap-2 w-full mt-1"
          >
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Or type any question..."
              className="flex-1 py-2 px-3 text-sm rounded-xl bg-[var(--card)] border border-[var(--muted)]/20 text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
              aria-label="Send"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>

      {/* Hand-Drawn Concept Canvas */}
      <AnimatePresence>
        {showCanvas && (
          <motion.div
            className="bg-[var(--card)] rounded-t-3xl px-4 pt-4 pb-8"
            style={{ flex: 0.6 }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: MOTION.duration, ease: MOTION.ease }}
          >
            <div className="w-12 h-1.5 bg-[var(--muted)] rounded-full mx-auto mb-4 opacity-40" />
            <div className="bg-white dark:bg-[var(--background)] rounded-2xl h-full flex flex-col items-center justify-center p-6 min-h-[200px] border border-[var(--muted)]/20 shadow-inner">
              <p className="text-xs uppercase font-semibold text-[var(--accent)] tracking-wider mb-2">
                Hand-Drawn Concept Canvas ✏️
              </p>
              <p className="text-center font-medium text-lg text-[var(--foreground)]">
                {diagramContent || "Diagrams and formulas appear here"}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
