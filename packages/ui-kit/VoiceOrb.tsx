"use client";
// One large breathing voice orb. Canvas-based, reacts to live audio level.
import { useEffect, useRef } from "react";

export default function VoiceOrb({ level = 0, state = "idle", size = 240 }: {
  level?: number;            // 0..1 RMS audio level
  state?: "idle" | "listening" | "speaking";
  size?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    const draw = (t: number) => {
      const { width, height } = canvas;
      const breathe = state === "idle" ? Math.sin(t / 900) * 0.04 : 0;
      const talk = level * 0.15;
      const r = (Math.min(width, height) / 2.6) * (1 + breathe + talk);
      ctx.clearRect(0, 0, width, height);
      // soft double ring: body + halo
      const body = ctx.createRadialGradient(width/2, height/2, r*0.2, width/2, height/2, r);
      body.addColorStop(0, "rgba(196,80,27,0.95)");
      body.addColorStop(1, "rgba(196,80,27,0.55)");
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(width/2, height/2, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(196,80,27,0.25)"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(width/2, height/2, r + 14 + talk * 30, 0, Math.PI * 2); ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [level, state]);

  return <canvas ref={ref} width={size} height={size} aria-label="Saathi voice orb" />;
}
