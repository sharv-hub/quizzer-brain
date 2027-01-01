"use client";

import React from "react";
import Link from "next/link";

export type InfoTab = "about" | "features" | "help" | null;

export function InfoModal({ tab, onClose }: { tab: InfoTab; onClose: () => void }) {
  if (!tab) return null;

  const content = {
    about: {
      title: "About Quizzer Brain",
      body: [
        "Quizzer Brain turns handwritten notes, PDFs, slides, and pasted text into structured flashcards and interactive quizzes.",
        "Built for fast active recall, exam drills, and cloud sync with Supabase.",
      ],
    },
    features: {
      title: "Features",
      body: [
        "Smart Study Packs: Topic detection, summaries, and difficulty scaling (Easy, Medium, Hard, Exam).",
        "3D Flashcards: Tap any card to flip between prompt and answer.",
        "Quiz + Analytics: Live timer, total marks, mistake breakdown, and Raccoon + Light Yagami reactions.",
      ],
    },
    help: {
      title: "Help & Quick Tips",
      body: [
        "1. Upload a clear image/PDF or paste lecture notes, then pick a Focus Topic and Difficulty.",
        "2. Click Generate Study Pack (automatic retry + fallback handles temporary 503 spikes).",
        "3. Sign in with Email Link to save and reload packs across devices, or click Export JSON.",
      ],
    },
  }[tab];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="pop-in w-full max-w-lg rounded-3xl border-2 border-violet-300 bg-white p-6 text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-violet-100 pb-3">
          <h3 className="text-2xl font-black text-violet-950">{content.title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-violet-100 px-3.5 py-1.5 text-sm font-extrabold text-violet-900 hover:bg-violet-200"
          >
            Close
          </button>
        </div>
        <div className="mt-4 space-y-3 text-base leading-relaxed text-slate-700">
          {content.body.map((line) => (
            <p key={line}>{line}</p>
          ))}
          {tab === "about" && (
            <div className="flex items-center justify-between gap-3 border-t border-violet-100 pt-3">
              <p className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text font-bold text-transparent">
                Built by Sharvesh
              </p>
              <Link
                href="/review"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-4 py-1.5 text-sm font-bold text-violet-700 transition hover:bg-violet-200"
              >
                ★ Review
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
