"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function WelcomeScreen() {
const [hasMounted, setHasMounted] = useState(false);
const [showWelcome, setShowWelcome] = useState(false);
const [isClosing, setIsClosing] = useState(false);
const dismissTimeout = useRef<number | null>(null);

useEffect(() => {
const mountFrame = window.requestAnimationFrame(() => {
  const hasSeenWelcome = window.sessionStorage.getItem("qb_welcome_seen") === "true";
  setShowWelcome(!hasSeenWelcome);
  setHasMounted(true);
});

return () => {
  window.cancelAnimationFrame(mountFrame);
  if (dismissTimeout.current !== null) window.clearTimeout(dismissTimeout.current);
};
}, []);

useEffect(() => {
if (!showWelcome) return;

const previousBodyOverflow = document.body.style.overflow;
const previousRootOverflow = document.documentElement.style.overflow;
document.body.style.overflow = "hidden";
document.documentElement.style.overflow = "hidden";

return () => {
  document.body.style.overflow = previousBodyOverflow;
  document.documentElement.style.overflow = previousRootOverflow;
};
}, [showWelcome]);

function continueToApp() {
window.sessionStorage.setItem("qb_welcome_seen", "true");
setIsClosing(true);
dismissTimeout.current = window.setTimeout(() => setShowWelcome(false), 500);
}

if (!hasMounted || !showWelcome) return null;

return createPortal(
<div
  className={`fixed inset-0 z-[9999] grid h-dvh w-screen place-items-center overflow-hidden bg-gradient-to-br from-[#eee7ff] via-[#fbf9ff] to-[#f5efff] p-4 sm:p-6 transition-opacity duration-500 ease-out ${
    isClosing ? "pointer-events-none opacity-0" : "opacity-100"
  }`}
>
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none">
      <path d="M0 0h290c-36 54-25 103-69 142C169 194 76 168 0 226Z" fill="#d9c8ff" opacity=".5" />
      <path d="M1020 0h420v258c-74 18-111 103-216 116-83 10-153-45-210-93 83-69 107-171 6-281Z" fill="#e5d9ff" opacity=".44" />
    </svg>
    <div
      className="absolute left-5 top-4 h-20 w-32 opacity-75 sm:left-6 sm:top-5 sm:h-24 sm:w-36"
      style={{
        backgroundImage: "radial-gradient(circle, #8b5cf6 2.5px, transparent 3px)",
        backgroundSize: "24px 20px",
      }}
    />
    <div
      className="absolute right-5 top-4 h-20 w-32 opacity-75 sm:right-6 sm:top-5 sm:h-24 sm:w-36"
      style={{
        backgroundImage: "radial-gradient(circle, #8b5cf6 2.5px, transparent 3px)",
        backgroundSize: "24px 20px",
      }}
    />
    <svg
      className="absolute bottom-0 left-0 h-[36vh] min-h-[220px] max-h-[360px] w-full"
      viewBox="0 0 1440 320"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 90c170-70 292-45 444 4 182 59 318 120 510 85 180-33 309-124 486-98v239H0Z" fill="#eee7ff" />
      <path d="M0 153c158-57 275-47 426 4 188 64 325 119 519 88 185-30 332-131 495-117v192H0Z" fill="#d9c8ff" opacity=".78" />
      <path d="M0 168c188-50 308-26 463 22 192 60 368 66 554 12 168-49 286-153 423-142v180H0Z" fill="url(#welcome-wave)" opacity=".78" />
      <defs>
        <linearGradient id="welcome-wave" x1="0" y1="220" x2="1440" y2="320" gradientUnits="userSpaceOnUse">
          <stop stopColor="#b7a0ff" />
          <stop offset=".62" stopColor="#a26cff" />
          <stop offset="1" stopColor="#7c2ae8" />
        </linearGradient>
      </defs>
    </svg>
  </div>
  <section className="relative z-10 flex w-full max-w-[740px] flex-col items-center justify-center rounded-3xl border-[3px] border-violet-100 bg-white px-6 py-7 text-center shadow-[0_14px_50px_rgba(125,77,222,0.18)] sm:px-12 sm:py-9">
    <div className="relative mx-auto mb-3.5 flex h-28 w-28 flex-col items-center justify-end sm:h-32 sm:w-32">
      <svg className="pointer-events-none mb-1 h-9 w-28 sm:h-10 sm:w-32" viewBox="0 0 112 36" fill="none" aria-hidden="true">
        <path d="M56 2v7M27 8l4 7m54-7-4 7M42 3l2 7m26-7-2 7" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
        <path d="m17 20 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Zm78-2 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="#FCD34D" />
      </svg>
      <div className="flex h-20 w-20 items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-[#7c2ae8] to-[#930de8] text-5xl font-black text-white shadow-[0_12px_24px_rgba(124,42,232,0.35)] sm:h-24 sm:w-24 sm:text-6xl">
        Q
      </div>
    </div>
    <h1 className="text-[36px] font-black leading-[1.05] tracking-tight sm:text-[48px]">
      <span className="block text-[#14133b]">Welcome to</span>
      <span className="mt-1 block text-[42px] leading-[1.05] sm:text-[58px]">
        <span className="text-[#14133b]">Quizzer</span>
        <span className="bg-gradient-to-r from-[#7c2ae8] to-[#b224ef] bg-clip-text text-transparent">Brain</span>
      </span>
    </h1>
    <div className="mx-auto mt-3.5 flex w-full max-w-[580px] items-center gap-3 sm:mt-4">
      <span className="h-px flex-1 bg-violet-200" />
      <p className="text-sm leading-5 text-slate-600 sm:whitespace-nowrap sm:text-[17px]">
        Turn notes and whiteboards into flashcards &amp; quizzes
      </p>
      <span className="h-px flex-1 bg-violet-200" />
    </div>
    <button
      type="button"
      onClick={continueToApp}
      disabled={isClosing}
      className="mt-5 inline-flex items-center gap-3 self-center rounded-full bg-gradient-to-r from-[#7c2ae8] to-[#d020b4] px-10 py-3.5 text-base font-extrabold text-white shadow-[0_12px_24px_rgba(168,55,235,0.35)] transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600 disabled:cursor-default sm:mt-6 sm:px-11 sm:py-4 sm:text-lg"
    >
      <span>Click to continue</span>
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  </section>
</div>,
document.body
);
}