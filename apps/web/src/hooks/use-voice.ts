"use client";

import { useState, useCallback, useRef, useEffect } from "react";

interface UseVoiceOptions {
  livekitUrl?: string;
  token?: string;
}

interface UseVoiceReturn {
  isConnected: boolean;
  isSpeaking: boolean;
  audioLevel: number;
  connect: () => Promise<void>;
  disconnect: () => void;
  mute: () => void;
  unmute: () => void;
}

export function useVoice(options: UseVoiceOptions = {}): UseVoiceReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const updateAudioLevel = useCallback(() => {
    if (!analyserRef.current) return;
    const data = new Uint8Array(analyserRef.current.fftSize);
    analyserRef.current.getByteTimeDomainData(data);

    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / data.length);
    setAudioLevel(Math.min(rms * 3, 1));
    setIsSpeaking(rms > 0.05);

    rafRef.current = requestAnimationFrame(updateAudioLevel);
  }, []);

  const connect = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      setIsConnected(true);
      rafRef.current = requestAnimationFrame(updateAudioLevel);
    } catch (err) {
      console.error("Failed to get audio:", err);
    }
  }, [updateAudioLevel]);

  const disconnect = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    cancelAnimationFrame(rafRef.current);
    setIsConnected(false);
    setAudioLevel(0);
    setIsSpeaking(false);
  }, []);

  const mute = useCallback(() => {
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = false));
  }, []);

  const unmute = useCallback(() => {
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = true));
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return { isConnected, isSpeaking, audioLevel, connect, disconnect, mute, unmute };
}
