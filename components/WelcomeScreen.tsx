"use client";

import { useEffect, useRef, useState } from "react";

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

  function continueToApp() {
    window.sessionStorage.setItem("qb_welcome_seen", "true");
    setIsClosing(true);
    dismissTimeout.current = window.setTimeout(() => setShowWelcome(false), 500);
  }

  if (!hasMounted || !showWelcome) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex min-h-dvh items-center justify-center overflow-x-hidden overflow-y-auto bg-gradient-to-b from-[#f4f0ff] via-[#fbfaff] to-white px-5 py-10 transition-opacity duration-500 ease-out ${
        isClosing ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-0 top-0 h-56 w-56 opacity-20"
          style={{
            backgroundImage: "radial-gradient(#7c3aed 1px, transparent 1px)",
            backgroundSize: "16px 16px",
            maskImage: "linear-gradient(135deg, black, transparent 75%)",
          }}
        />
        <div
          className="absolute right-0 top-0 h-56 w-56 opacity-20"
          style={{
            backgroundImage: "radial-gradient(#7c3aed 1px, transparent 1px)",
            backgroundSize: "16px 16px",
            maskImage: "linear-gradient(225deg, black, transparent 75%)",
          }}
        />
        <svg
          className="absolute bottom-0 left-0 h-44 w-full sm:h-56"
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 104C210 166 363 72 590 112c235 42 352 110 570 59 111-26 202-70 280-92v161H0Z" fill="#eee8ff" />
          <path d="M0 151c220-72 396 56 620 31 235-26 376-105 593-58 98 21 169 65 227 66v50H0Z" fill="#e6dcff" opacity=".78" />
          <path d="M0 202c194-42 322-22 493-26 219-5 403-50 596-32 155 14 255 42 351 34v62H0Z" fill="#d9c8ff" opacity=".56" />
        </svg>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden sm:block">
        <div className="absolute left-[8%] top-[16%] w-32 -rotate-12 rounded-2xl border border-violet-100 bg-white p-4 shadow-xl shadow-violet-900/10 lg:left-[12%]">
          <svg className="absolute -right-4 -top-5 h-10 w-10 text-amber-400" viewBox="0 0 40 40" fill="none">
            <path d="M20 2v7M20 31v7M2 20h7M31 20h7M7.3 7.3l5 5m15.4 15.4 5 5m0-25.4-5 5M12.3 27.7l-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="m20 12 2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z" fill="currentColor" />
          </svg>
          <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-sm font-black text-violet-700">N</div>
          <div className="space-y-2">
            <div className="h-1.5 w-20 rounded-full bg-violet-200" />
            <div className="h-1.5 w-16 rounded-full bg-slate-100" />
            <div className="h-1.5 w-18 rounded-full bg-slate-100" />
          </div>
        </div>

        <div className="absolute bottom-[15%] left-[9%] h-36 w-40 lg:left-[14%]">
          <div className="absolute left-10 top-0 h-12 w-12 rounded-full bg-amber-300/40 blur-xl" />
          <svg className="absolute left-10 top-0 h-16 w-16" viewBox="0 0 64 64" fill="none">
            <path d="M32 7a15 15 0 0 0-9 27c2 2 3 4 3 7h12c0-3 1-5 3-7a15 15 0 0 0-9-27Z" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
            <path d="M26 45h12m-10 5h8m-7 5h6M32 0v4M9 11l4 4m38-4-4 4M3 31h6m46 0h6" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <svg className="absolute bottom-0 left-0 h-20 w-40 drop-shadow-lg" viewBox="0 0 160 80" fill="none">
            <path d="M20 9h112v18H20z" fill="#A78BFA" stroke="#7C3AED" strokeWidth="3" />
            <path d="M14 31h126v18H14z" fill="#8B5CF6" stroke="#6D28D9" strokeWidth="3" />
            <path d="M25 53h112v18H25z" fill="#7C3AED" stroke="#5B21B6" strokeWidth="3" />
            <path d="M31 14v8m-10-8v8m112-8v8M25 36v8m-10-8v8m126-8v8M31 58v8m-10-8v8m106-8v8" stroke="#DDD6FE" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        <div className="absolute right-[8%] top-[17%] w-36 rotate-6 rounded-2xl border border-violet-100 bg-white p-4 shadow-xl shadow-violet-900/10 lg:right-[12%]">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-violet-700">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none">
                <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="h-2 w-16 rounded-full bg-violet-200" />
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-violet-200" /><span className="h-1.5 w-20 rounded-full bg-slate-100" /></div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-violet-200" /><span className="h-1.5 w-16 rounded-full bg-slate-100" /></div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-violet-200" /><span className="h-1.5 w-18 rounded-full bg-slate-100" /></div>
          </div>
          <div className="absolute -right-5 -top-5 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xl font-black text-white shadow-lg shadow-violet-500/30">?</div>
        </div>

        <div className="absolute bottom-[14%] right-[8%] h-40 w-40 lg:right-[13%]">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 160 160" fill="none">
            <ellipse cx="80" cy="82" rx="68" ry="28" transform="rotate(-28 80 82)" stroke="#A78BFA" strokeWidth="2" />
            <path d="M58 45c-12-9-29 1-27 16-13 7-13 26 0 33-3 15 12 27 26 21 8 14 28 13 35 0 16 5 29-9 24-24 12-10 7-29-7-32-1-15-18-23-30-14-6-7-15-8-21 0Z" fill="url(#brain-fill)" stroke="#6D28D9" strokeWidth="3" />
            <path d="M78 48c-5 9-4 19 1 25-8 4-10 12-7 21m-20-48c7 5 8 13 6 20m37-12c-8 5-10 12-8 20m-37 11c8-2 14 1 17 8m30-12c-7-2-13 0-17 6m-1-38v47" stroke="#EDE9FE" strokeWidth="3" strokeLinecap="round" />
            <path d="m20 34 2.5 6.5L29 43l-6.5 2.5L20 52l-2.5-6.5L11 43l6.5-2.5L20 34Z" fill="#FBBF24" />
            <path d="m137 108 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="#C084FC" />
            <defs>
              <linearGradient id="brain-fill" x1="42" y1="40" x2="116" y2="118" gradientUnits="userSpaceOnUse">
                <stop stopColor="#C4B5FD" />
                <stop offset="1" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      <section className="relative z-10 my-auto w-full max-w-2xl rounded-3xl border border-white bg-white px-7 py-10 text-center shadow-2xl shadow-violet-900/15 sm:px-12 sm:py-12">
        <div className="relative mx-auto mb-7 h-24 w-24">
          <svg className="absolute -top-2 left-1/2 h-9 w-28 -translate-x-1/2" viewBox="0 0 112 36" fill="none" aria-hidden="true">
            <path d="M56 2v7M27 8l4 7m54-7-4 7M42 3l2 7m26-7-2 7" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
            <path d="m17 20 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Zm78-2 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="#FCD34D" />
          </svg>
          <div className="absolute bottom-0 left-1/2 flex h-20 w-20 -translate-x-1/2 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c2ae8] to-[#5b21b6] text-4xl font-black text-white shadow-lg shadow-violet-500/30">
            Q
          </div>
        </div>
        <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl">
          <span className="block text-[#14133b]">Welcome to</span>
          <span className="mt-1 block">
            <span className="text-[#14133b]">Quizzer</span>
            <span className="bg-gradient-to-r from-[#7c2ae8] to-[#b224ef] bg-clip-text text-transparent">Brain</span>
          </span>
        </h1>
        <div className="mx-auto mt-6 flex max-w-lg items-center gap-3">
          <span className="h-px flex-1 bg-violet-200" />
          <p className="text-sm leading-6 text-slate-600 sm:text-base">
            Turn notes and whiteboards into flashcards &amp; quizzes
          </p>
          <span className="h-px flex-1 bg-violet-200" />
        </div>
        <button
          type="button"
          onClick={continueToApp}
          disabled={isClosing}
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#7c2ae8] to-[#d020b4] px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-fuchsia-500/30 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600 disabled:cursor-default"
        >
          <span>Click to continue</span>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </section>
    </div>
  );
}
