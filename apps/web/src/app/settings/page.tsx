"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MOTION, LANGUAGES } from "@/lib/constants";
import * as Switch from "@radix-ui/react-switch";
import * as Slider from "@radix-ui/react-slider";
import {
  ArrowLeft, Globe, Volume2, Captions, Eye, Moon, Trash2,
  Download, Shield, Upload
} from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const [language, setLanguage] = useState("hi");
  const [speechSpeed, setSpeechSpeed] = useState([1.0]);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div className="flex flex-col min-h-screen px-6 py-6">
      {/* Header */}
      <motion.div
        className="flex items-center gap-3 mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Link href="/" className="p-2 rounded-full hover:bg-[var(--card)]">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-semibold">Settings</h1>
      </motion.div>

      <div className="space-y-6">
        {/* Language */}
        <SettingsSection title="Language" icon={<Globe size={18} />}>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(LANGUAGES).map(([code, name]) => (
              <button
                key={code}
                onClick={() => setLanguage(code)}
                className={`py-2 px-3 rounded-xl text-sm font-medium transition-colors ${
                  language === code
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--card)] text-[var(--foreground)]"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </SettingsSection>

        {/* Speech speed */}
        <SettingsSection title="Speech Speed" icon={<Volume2 size={18} />}>
          <div className="flex items-center gap-4">
            <span className="text-sm text-[var(--muted)]">Slow</span>
            <Slider.Root
              className="relative flex items-center flex-1 h-5"
              value={speechSpeed}
              onValueChange={setSpeechSpeed}
              min={0.5}
              max={2.0}
              step={0.1}
            >
              <Slider.Track className="relative h-1.5 flex-1 rounded-full bg-[var(--card)]">
                <Slider.Range className="absolute h-full rounded-full bg-[var(--accent)]" />
              </Slider.Track>
              <Slider.Thumb className="block w-5 h-5 rounded-full bg-[var(--accent)] shadow-md focus:outline-none focus-visible:ring-2" />
            </Slider.Root>
            <span className="text-sm text-[var(--muted)]">Fast</span>
          </div>
          <p className="text-xs text-[var(--muted)] mt-1">
            {speechSpeed[0].toFixed(1)}× speed
          </p>
        </SettingsSection>

        {/* Toggles */}
        <SettingsSection title="Accessibility" icon={<Eye size={18} />}>
          <ToggleRow
            label="Captions"
            description="Show text while Saathi speaks"
            checked={captionsOn}
            onCheckedChange={setCaptionsOn}
          />
          <ToggleRow
            label="Dyslexia-friendly font"
            description="OpenDyslexic for easier reading"
            checked={dyslexiaFont}
            onCheckedChange={setDyslexiaFont}
          />
          <ToggleRow
            label="Reduced motion"
            description="Minimize animations"
            checked={reducedMotion}
            onCheckedChange={setReducedMotion}
          />
        </SettingsSection>

        {/* Theme */}
        <SettingsSection title="Theme" icon={<Moon size={18} />}>
          <ToggleRow
            label="Dark mode"
            description="Easier on the eyes at night"
            checked={darkMode}
            onCheckedChange={setDarkMode}
          />
        </SettingsSection>

        {/* Privacy */}
        <SettingsSection title="Privacy" icon={<Shield size={18} />}>
          <button className="flex items-center gap-3 w-full py-3 text-left hover:opacity-80">
            <Download size={16} className="text-[var(--muted)]" />
            <span className="text-sm">Export my data</span>
          </button>

          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-3 w-full py-3 text-left text-red-500 hover:opacity-80"
          >
            <Trash2 size={16} />
            <span className="text-sm font-medium">Delete all my data</span>
          </button>

          {showDeleteConfirm && (
            <motion.div
              className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl mt-2"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
            >
              <p className="text-sm text-red-600 dark:text-red-400">
                This will permanently delete all your data, including sessions,
                gaps, and notes. This cannot be undone.
              </p>
              <div className="flex gap-2 mt-3">
                <button className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium">
                  Yes, delete everything
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 bg-[var(--card)] rounded-lg text-sm"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          )}
        </SettingsSection>
      </div>
    </div>
  );
}

function SettingsSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className="card-hand-drawn bg-[var(--card)] p-5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION.duration, ease: MOTION.ease }}
    >
      <h2 className="flex items-center gap-2 font-medium mb-4 text-[var(--accent)]">
        {icon}
        {title}
      </h2>
      {children}
    </motion.div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-[var(--muted)]">{description}</p>
      </div>
      <Switch.Root
        className="w-10 h-6 rounded-full bg-[var(--background)] data-[state=checked]:bg-[var(--accent)] transition-colors"
        checked={checked}
        onCheckedChange={onCheckedChange}
      >
        <Switch.Thumb className="block w-4 h-4 rounded-full bg-white shadow translate-x-1 data-[state=checked]:translate-x-5 transition-transform" />
      </Switch.Root>
    </div>
  );
}
