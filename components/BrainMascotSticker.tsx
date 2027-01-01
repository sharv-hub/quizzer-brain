"use client";

import React from "react";

export function BrainMascotSticker() {
  return (
    <div className="brain-bob relative select-none" aria-hidden="true">
      <svg width="230" height="200" viewBox="0 0 260 220" fill="none">
        {/* Glow */}
        <circle cx="155" cy="108" r="78" fill="#a855f7" opacity="0.22" />
        {/* Lightbulb */}
        <circle cx="56" cy="64" r="22" fill="#facc15" stroke="#fef08a" strokeWidth="3" />
        <rect x="48" y="84" width="16" height="10" rx="3" fill="#e2e8f0" />
        <path d="M56 26 V34 M24 64 H32 M80 64 H88 M33 37 L39 43 M79 37 L73 43" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
        {/* Arm holding bulb */}
        <path d="M112 128 C88 122, 76 108, 66 94" stroke="#f9a8d4" strokeWidth="12" strokeLinecap="round" />
        {/* Pedestal */}
        <rect x="122" y="164" width="66" height="26" rx="10" fill="#7c3aed" />
        {/* Brain body */}
        <path
          d="M112 158 C88 154, 78 130, 88 110 C80 90, 96 66, 120 66 C132 48, 174 48, 188 66 C214 68, 228 92, 218 114 C228 134, 214 156, 190 158 Z"
          fill="#f472b6"
          stroke="#fbcfe8"
          strokeWidth="3"
        />
        {/* Glasses */}
        <rect x="104" y="96" width="44" height="28" rx="9" fill="#0f172a" stroke="#e2e8f0" strokeWidth="3" />
        <rect x="158" y="96" width="44" height="28" rx="9" fill="#0f172a" stroke="#e2e8f0" strokeWidth="3" />
        <line x1="148" y1="108" x2="158" y2="108" stroke="#e2e8f0" strokeWidth="3" />
        {/* Eyes & Smile */}
        <circle cx="126" cy="110" r="5" fill="#ffffff" />
        <circle cx="180" cy="110" r="5" fill="#ffffff" />
        <path d="M143 136 Q155 148 167 136" stroke="#4c0519" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* Book */}
        <rect x="174" y="132" width="46" height="34" rx="5" fill="#312e81" stroke="#c4b5fd" strokeWidth="2.5" />
        <line x1="197" y1="132" x2="197" y2="166" stroke="#c4b5fd" strokeWidth="2" />
      </svg>
    </div>
  );
}
