"use client";

import React from "react";

const CORRECT_WORDS = ["Good job", "Excellent", "Perfect", "Fantastic"] as const;
const WRONG_WORDS = ["Nice try", "Almost", "Keep going"] as const;

export function pickFeedbackWord(isCorrect: boolean, seed: number): string {
  if (isCorrect) {
    return CORRECT_WORDS[Math.abs(seed) % CORRECT_WORDS.length];
  }
  return WRONG_WORDS[Math.abs(seed) % WRONG_WORDS.length];
}

export function RaccoonGoodJob({
  isCorrect,
  word,
  detail,
}: {
  isCorrect: boolean;
  word: string;
  detail?: string;
}) {
  return (
    <div
      className={`bubble-pop flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 px-5 py-3.5 shadow-md ${
        isCorrect
          ? "border-emerald-400 bg-gradient-to-r from-emerald-100 via-teal-50 to-amber-100"
          : "border-rose-400 bg-gradient-to-r from-rose-100 via-amber-50 to-violet-100"
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Raccoon with bounce + spin animations */}
        <div className="relative raccoon-bounce shrink-0" aria-hidden="true">
          <div className="raccoon-spin">
            <svg width="64" height="64" viewBox="0 0 80 80" fill="none">
              <path d="M18 30 L12 10 L32 22 Z" fill="#475569" stroke="#1e293b" strokeWidth="3" strokeLinejoin="round" />
              <path d="M62 30 L68 10 L48 22 Z" fill="#475569" stroke="#1e293b" strokeWidth="3" strokeLinejoin="round" />
              <path d="M19 26 L16 16 L27 23 Z" fill="#fda4af" />
              <path d="M61 26 L64 16 L53 23 Z" fill="#fda4af" />
              <ellipse cx="40" cy="44" rx="28" ry="23" fill="#94a3b8" stroke="#1e293b" strokeWidth="3" />
              <ellipse cx="26" cy="49" rx="9" ry="7" fill="#f1f5f9" />
              <ellipse cx="54" cy="49" rx="9" ry="7" fill="#f1f5f9" />
              <path d="M17 41 C24 34, 34 36, 40 43 C46 36, 56 34, 63 41 C61 52, 50 53, 40 47 C30 53, 19 52, 17 41 Z" fill="#1e293b" />
              <circle cx="29" cy="42" r="4.5" fill="#ffffff" />
              <circle cx="51" cy="42" r="4.5" fill="#ffffff" />
              <circle cx="30" cy="42" r="2.2" fill="#0f172a" />
              <circle cx="52" cy="42" r="2.2" fill="#0f172a" />
              <ellipse cx="40" cy="51" rx="4.5" ry="3.2" fill="#0f172a" />
              <path
                d={isCorrect ? "M34 57 Q40 63 46 57" : "M34 60 Q40 55 46 60"}
                stroke="#0f172a"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="22" cy="53" r="3.5" fill="#fb7185" opacity="0.65" />
              <circle cx="58" cy="53" r="3.5" fill="#fb7185" opacity="0.65" />
            </svg>
          </div>
        </div>

        {/* Cute Light Yagami chibi with nod + spark animations */}
        <div className="relative light-nod shrink-0" aria-hidden="true">
          <span className="light-spark absolute -top-1 -right-1 text-base">✨</span>
          <svg width="64" height="64" viewBox="0 0 80 80" fill="none">
            {/* Hair back */}
            <path d="M16 42 C14 16, 66 16, 64 44 L60 54 L20 54 Z" fill="#5c3a21" stroke="#1e1b4b" strokeWidth="2.8" />
            {/* Face */}
            <ellipse cx="40" cy="44" rx="20" ry="19" fill="#fde6d8" stroke="#1e1b4b" strokeWidth="2.8" />
            {/* Bangs */}
            <path d="M22 36 L30 24 L37 37 L44 23 L52 37 L58 29 L58 40 C48 34, 34 34, 22 40 Z" fill="#784b2a" stroke="#1e1b4b" strokeWidth="2.4" />
            {/* Eyes */}
            <circle cx="33" cy="45" r="3" fill="#451a03" />
            <circle cx="47" cy="45" r="3" fill="#451a03" />
            {/* Smirk / Smile */}
            <path
              d={isCorrect ? "M33 54 Q41 60 49 53" : "M34 56 Q40 53 46 56"}
              stroke="#7f1d1d"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
            {/* Tie */}
            <polygon points="40,62 36,76 40,79 44,76" fill="#dc2626" stroke="#1e1b4b" strokeWidth="2" />
          </svg>
        </div>

        <div className="space-y-0.5">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-0.5 text-xs font-black uppercase tracking-wider text-white ${
              isCorrect ? "bg-emerald-500" : "bg-rose-500"
            }`}
          >
            <span>{isCorrect ? "🦝 + 📖" : "🦝 + 📖"}</span>
            <span>{isCorrect ? "Correct" : "Review"}</span>
          </div>
          <p className={`text-xl font-black ${isCorrect ? "text-emerald-950" : "text-rose-950"}`}>
            {word}!
          </p>
          {detail && <p className="text-xs font-semibold text-slate-700">{detail}</p>}
        </div>
      </div>
    </div>
  );
}
