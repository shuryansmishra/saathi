"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MOTION } from "@/lib/constants";
import {
  ArrowLeft, Upload, FileText, Image, Trash2, Mic, BookOpen
} from "lucide-react";
import Link from "next/link";

interface UploadedDoc {
  id: string;
  name: string;
  type: "pdf" | "image" | "text";
  uploadedAt: string;
  pages?: number;
}

export default function NotebookPage() {
  const [docs, setDocs] = useState<UploadedDoc[]>([
    { id: "1", name: "Biology Chapter 6 — Photosynthesis.pdf", type: "pdf", uploadedAt: "2 hours ago", pages: 12 },
    { id: "2", name: "Math formulas.jpg", type: "image", uploadedAt: "Yesterday" },
  ]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newDocs: UploadedDoc[] = Array.from(files).map((file, idx) => ({
      id: `${Date.now()}-${idx}`,
      name: file.name,
      type: file.type.includes("pdf") ? ("pdf" as const) : file.type.includes("image") ? ("image" as const) : ("text" as const),
      uploadedAt: "Just now",
      pages: file.size ? Math.max(1, Math.round(file.size / 50000)) : 1,
    }));
    setDocs((prev) => [...newDocs, ...prev]);
  };

  const handleDelete = useCallback((id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case "pdf": return <FileText size={20} className="text-[var(--accent)]" />;
      case "image": return <Image size={20} className="text-[var(--success)]" />;
      default: return <FileText size={20} className="text-[var(--muted)]" />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen px-6 py-6">
      {/* Header */}
      <motion.div
        className="flex items-center gap-3 mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Link href="/" className="p-2 rounded-full hover:bg-[var(--card)]">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <BookOpen size={22} className="text-[var(--accent)]" />
            My Notebook
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Upload notes, textbooks, or questions
          </p>
        </div>
      </motion.div>

      {/* Upload area — drag & drop */}
      <motion.div
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors mb-6 ${
          isDragging
            ? "border-[var(--accent)] bg-[var(--accent)]/5"
            : "border-[var(--muted)]/30"
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          // Handle file drop
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Upload size={32} className="mx-auto mb-3 text-[var(--muted)]" />
        <p className="text-[var(--foreground)] font-medium">
          Drop files here or tap to upload
        </p>
        <p className="text-sm text-[var(--muted)] mt-1">
          PDF, images, or text files. Saathi will study them with you.
        </p>
        <input
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.txt,.doc,.docx"
          className="absolute inset-0 opacity-0 cursor-pointer"
          multiple
          onChange={handleFileUpload}
        />
      </motion.div>

      {/* Quick actions */}
      <div className="flex gap-3 mb-6">
        <Link
          href="/call"
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl
                     bg-[var(--accent)] text-white font-medium"
        >
          <Mic size={16} />
          Study these notes
        </Link>
      </div>

      {/* Uploaded documents */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-[var(--muted)]">Your materials</h2>
        <AnimatePresence>
          {docs.map((doc, i) => (
            <motion.div
              key={doc.id}
              className="card-hand-drawn bg-[var(--card)] p-4 flex items-center gap-3"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              {getIcon(doc.type)}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{doc.name}</p>
                <p className="text-xs text-[var(--muted)]">
                  {doc.uploadedAt}
                  {doc.pages && ` · ${doc.pages} pages`}
                </p>
              </div>
              <button
                onClick={() => handleDelete(doc.id)}
                className="p-2 text-[var(--muted)] hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {docs.length === 0 && (
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-[var(--muted)]">
            No materials yet. Upload something and I&apos;ll help you study it!
          </p>
        </motion.div>
      )}
    </div>
  );
}
