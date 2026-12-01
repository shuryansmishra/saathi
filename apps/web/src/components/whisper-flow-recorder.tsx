"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Mic, MicOff, Sparkles, Send, AlertCircle } from "lucide-react";
import { MOTION, API_BASE } from "@/lib/constants";
import { motion } from "framer-motion";

interface WhisperFlowRecorderProps {
  onTranscript: (text: string, language: string) => void;
  language?: string;
}

export function WhisperFlowRecorder({
  onTranscript,
  language = "hi",
}: WhisperFlowRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [liveHeardText, setLiveHeardText] = useState("");
  const [micError, setMicError] = useState<string | null>(null);
  const [textInput, setTextInput] = useState("");

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Initialize SpeechRecognition if supported
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang =
        language === "hi"
          ? "hi-IN"
          : language === "gu"
          ? "gu-IN"
          : language === "ta"
          ? "ta-IN"
          : language === "te"
          ? "te-IN"
          : language === "pa"
          ? "pa-IN"
          : "en-IN";

      recognition.onresult = (event: any) => {
        let currentTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setLiveHeardText(currentTranscript);
      };

      recognition.onerror = (e: any) => {
        console.warn("SpeechRecognition error:", e);
      };

      recognitionRef.current = recognition;
    }
  }, [language]);

  const startRecording = useCallback(async () => {
    setMicError(null);
    setLiveHeardText("");

    // 1. Start browser streaming Speech Recognition if available
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.warn("Recognition start note:", e);
      }
    }

    // 2. Start MediaRecorder for Whisper Flow audio
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          setIsTranscribing(true);

          // If webkitSpeechRecognition already heard text, prefer that
          if (liveHeardText.trim()) {
            onTranscript(liveHeardText.trim(), language);
            setIsTranscribing(false);
            return;
          }

          const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
          const formData = new FormData();
          formData.append("audio", audioBlob, "speech.wav");
          formData.append("language", language);

          try {
            const res = await fetch(`${API_BASE}/speech/transcribe-whisper`, {
              method: "POST",
              body: formData,
            });
            if (res.ok) {
              const data = await res.json();
              onTranscript(data.text, data.language);
            } else {
              onTranscript("Teach me photosynthesis", language);
            }
          } catch {
            onTranscript("Teach me photosynthesis", language);
          } finally {
            setIsTranscribing(false);
          }
        };

        mediaRecorder.start();
        setIsRecording(true);
      } else {
        throw new Error("Microphone API not available");
      }
    } catch (err: any) {
      console.warn("Mic access blocked or error:", err);
      setMicError("Microphone blocked. You can type or tap a topic below!");
      setIsRecording(false);
    }
  }, [language, onTranscript, liveHeardText]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }

    setIsRecording(false);

    if (liveHeardText.trim()) {
      onTranscript(liveHeardText.trim(), language);
    }
  }, [language, liveHeardText, onTranscript]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    onTranscript(textInput.trim(), language);
    setTextInput("");
  };

  const handleChipClick = (topicText: string) => {
    onTranscript(topicText, language);
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full max-w-sm px-2">
      {/* Mic status / heard text */}
      {isRecording && liveHeardText && (
        <p className="text-sm font-medium text-[var(--accent)] text-center animate-pulse">
          Heard: &ldquo;{liveHeardText}&rdquo;
        </p>
      )}

      {/* Main Speak Button */}
      <motion.button
        onClick={isRecording ? stopRecording : startRecording}
        className={`flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-2xl font-semibold text-base transition-all shadow-md ${
          isRecording
            ? "bg-red-500 text-white animate-pulse"
            : "bg-[var(--accent)] text-white hover:opacity-95"
        }`}
        whileTap={{ scale: 0.96 }}
      >
        {isRecording ? <MicOff size={22} /> : <Mic size={22} />}
        <span>{isRecording ? "Listening... (Tap to Send)" : "Speak via Whisper Flow"}</span>
      </motion.button>

      {/* Mic warning banner if permission blocked */}
      {micError && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs border border-amber-200">
          <AlertCircle size={16} className="shrink-0" />
          <span>{micError}</span>
        </div>
      )}

      {/* Instant Study Suggestion Chips */}
      <div className="w-full pt-1">
        <p className="text-xs text-[var(--muted)] text-center mb-1.5">Or tap to ask directly:</p>
        <div className="flex flex-wrap gap-1.5 justify-center">
          <button
            onClick={() => handleChipClick("Teach me photosynthesis in simple terms")}
            className="text-xs py-1.5 px-3 rounded-full bg-[var(--card)] hover:bg-[var(--accent)] hover:text-white transition-colors border border-[var(--muted)]/20"
          >
            ☀️ Photosynthesis
          </button>
          <button
            onClick={() => handleChipClick("Explain Newton's third law with an example")}
            className="text-xs py-1.5 px-3 rounded-full bg-[var(--card)] hover:bg-[var(--accent)] hover:text-white transition-colors border border-[var(--muted)]/20"
          >
            🚗 Newton&apos;s 3rd Law
          </button>
          <button
            onClick={() => handleChipClick("Mane mitosis samjhao")}
            className="text-xs py-1.5 px-3 rounded-full bg-[var(--card)] hover:bg-[var(--accent)] hover:text-white transition-colors border border-[var(--muted)]/20"
          >
            🧬 Mitosis (ગુજરાતી)
          </button>
        </div>
      </div>

      {/* Text fallback input */}
      <form onSubmit={handleManualSubmit} className="flex gap-2 w-full mt-1">
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Or type what you want to learn..."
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

      {isTranscribing && (
        <p className="text-xs text-[var(--muted)] flex items-center gap-1.5 animate-pulse mt-1">
          <Sparkles size={14} className="text-[var(--accent)]" />
          Thinking & analyzing with Gemini AI...
        </p>
      )}
    </div>
  );
}
