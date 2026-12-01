"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { Shield, X } from "lucide-react";
import { MOTION } from "@/lib/constants";

interface ConsentDialogProps {
  open: boolean;
  onConsent: (isMinor: boolean) => void;
}

export function ConsentDialog({ open, onConsent }: ConsentDialogProps) {
  return (
    <Dialog.Root open={open}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[90vw] max-w-md">
          <motion.div
            className="bg-[var(--background)] rounded-2xl p-6 shadow-xl"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: MOTION.duration, ease: MOTION.ease }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Shield className="text-[var(--accent)]" size={24} />
              <Dialog.Title className="text-lg font-semibold">
                Welcome to Saathi
              </Dialog.Title>
            </div>

            <Dialog.Description className="text-sm text-[var(--muted)] space-y-3 mb-6">
              <p>Before we start, here&apos;s what you should know:</p>
              <ul className="space-y-2 ml-4">
                <li className="flex gap-2">
                  <span>🔒</span>
                  <span>Your voice is never stored. Only text summaries are saved, encrypted with your personal key.</span>
                </li>
                <li className="flex gap-2">
                  <span>📤</span>
                  <span>You can export or delete ALL your data anytime from Settings.</span>
                </li>
                <li className="flex gap-2">
                  <span>🫂</span>
                  <span>Saathi is a study buddy, not a therapist or doctor. If you&apos;re struggling, we&apos;ll share helpline numbers.</span>
                </li>
                <li className="flex gap-2">
                  <span>📝</span>
                  <span>Files you upload are used only to help you study. They are never used to train AI.</span>
                </li>
              </ul>
            </Dialog.Description>

            <div className="space-y-3">
              <button
                onClick={() => onConsent(false)}
                className="w-full py-3 px-4 rounded-xl bg-[var(--accent)] text-white font-medium"
              >
                I understand — let&apos;s go! (18+)
              </button>
              <button
                onClick={() => onConsent(true)}
                className="w-full py-3 px-4 rounded-xl bg-[var(--card)] text-[var(--foreground)] font-medium"
              >
                I&apos;m under 18 (needs parent approval)
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
