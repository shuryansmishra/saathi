"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { VoiceOrb } from "@/components/voice-orb";
import { SprintTimer } from "@/components/sprint-timer";
import { MOTION, SPRINT_DURATION_MINUTES } from "@/lib/constants";
import { ArrowLeft, Play, Pause, RotateCcw } from "lucide-react";
import Link from "next/link";

export default function SprintPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(SPRINT_DURATION_MINUTES * 60);
  const [checkInCount, setCheckInCount] = useState(0);

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        // Check-in every 5 minutes
        if (t > 0 && t % 300 === 0 && t !== SPRINT_DURATION_MINUTES * 60) {
          setCheckInCount((c) => c + 1);
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const reset = useCallback(() => {
    setTimeLeft(SPRINT_DURATION_MINUTES * 60);
    setIsRunning(false);
    setCheckInCount(0);
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = 1 - timeLeft / (SPRINT_DURATION_MINUTES * 60);

  return (
    <div className="flex flex-col items-center min-h-screen px-6 py-6">
      {/* Header */}
      <motion.div
        className="w-full flex items-center gap-3 mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Link
          href="/"
          className="p-2 rounded-full hover:bg-[var(--card)] transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-semibold">Focus Sprint</h1>
      </motion.div>

      {/* Body doubling — orb is always visible */}
      <motion.div
        className="mb-8"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={MOTION.spring}
      >
        <VoiceOrb
          state={isRunning ? "listening" : "idle"}
          size={140}
        />
      </motion.div>

      {/* Timer */}
      <SprintTimer minutes={minutes} seconds={seconds} progress={progress} />

      {/* Controls */}
      <motion.div
        className="flex gap-4 mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <button
          onClick={() => setIsRunning(!isRunning)}
          className="flex items-center gap-2 py-3 px-8 rounded-2xl
                     bg-[var(--accent)] text-white font-medium text-lg
                     hover:opacity-90 transition-opacity"
        >
          {isRunning ? <Pause size={20} /> : <Play size={20} />}
          {isRunning ? "Pause" : timeLeft < SPRINT_DURATION_MINUTES * 60 ? "Resume" : "Start"}
        </button>
        {timeLeft < SPRINT_DURATION_MINUTES * 60 && (
          <button
            onClick={reset}
            className="p-3 rounded-2xl bg-[var(--card)] text-[var(--muted)]
                       hover:text-[var(--foreground)] transition-colors"
          >
            <RotateCcw size={20} />
          </button>
        )}
      </motion.div>

      {/* Check-in info */}
      <motion.div
        className="mt-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p className="text-sm text-[var(--muted)]">
          {isRunning
            ? "I'm here with you. Focus on your work. 🌱"
            : "25 minutes of focused study. I'll check in every 5 minutes."}
        </p>
        {checkInCount > 0 && (
          <p className="text-xs text-[var(--success)] mt-2">
            {checkInCount} check-in{checkInCount > 1 ? "s" : ""} done ✓
          </p>
        )}
      </motion.div>

      {/* Completion */}
      {timeLeft === 0 && (
        <motion.div
          className="mt-6 p-4 bg-[var(--success)] text-white rounded-2xl text-center"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={MOTION.spring}
        >
          <p className="text-lg font-semibold">Sprint complete! 🎉</p>
          <p className="text-sm mt-1">Great work. Take a break.</p>
        </motion.div>
      )}
    </div>
  );
}
