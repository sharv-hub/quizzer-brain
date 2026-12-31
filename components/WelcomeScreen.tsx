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
      className={`fixed inset-0 z-[100] flex min-h-dvh items-center justify-center overflow-x-hidden overflow-y-auto bg-gradient-to-br from-[#eee7ff] via-[#fbf9ff] to-[#f5efff] px-5 py-10 transition-opacity duration-500 ease-out ${
        isClosing ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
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
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden sm:block">
        <div className="absolute left-[6%] top-[17%] w-32 -rotate-[16deg] rounded-2xl border border-white/90 bg-white p-4 shadow-xl shadow-violet-900/10 lg:left-[8%]">
          <svg className="absolute -right-6 -top-4 h-10 w-10 text-violet-600" viewBox="0 0 40 40" fill="none">
            <path d="m13 18 7-13m7 19 8-8m-21 8-5 7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <div className="space-y-2.5 py-1">
            <div className="h-2 w-20 rounded-full bg-violet-400" />
            <div className="h-2 w-16 rounded-full bg-violet-300" />
            <div className="h-2 w-18 rounded-full bg-violet-200" />
          </div>
        </div>

        <div className="absolute bottom-[30%] left-[4%] h-64 w-72 lg:left-[5%]">
          <div className="absolute left-16 top-2 h-24 w-24 rounded-full bg-amber-300/50 blur-2xl" />
          <svg className="absolute left-16 top-0 h-28 w-28 drop-shadow-[0_12px_12px_rgba(245,158,11,0.28)]" viewBox="0 0 64 64" fill="none">
            <path d="M32 7a15 15 0 0 0-9 27c2 2 3 4 3 7h12c0-3 1-5 3-7a15 15 0 0 0-9-27Z" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
            <path d="M26 45h12m-10 5h8m-7 5h6M32 0v4M9 11l4 4m38-4-4 4M3 31h6m46 0h6" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <svg className="absolute bottom-0 left-0 h-36 w-72 drop-shadow-xl" viewBox="0 0 160 80" fill="none">
            <path d="M20 9h112v18H20z" fill="#A78BFA" stroke="#7C3AED" strokeWidth="3" />
            <path d="M14 31h126v18H14z" fill="#8B5CF6" stroke="#6D28D9" strokeWidth="3" />
            <path d="M25 53h112v18H25z" fill="#7C3AED" stroke="#5B21B6" strokeWidth="3" />
            <path d="M31 14v8m-10-8v8m112-8v8M25 36v8m-10-8v8m126-8v8M31 58v8m-10-8v8m106-8v8" stroke="#DDD6FE" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        <div className="absolute right-[6%] top-[16%] w-52 rotate-[11deg] rounded-3xl border border-white/90 bg-white p-6 shadow-xl shadow-violet-900/10 lg:right-[8%]">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-md">
              <svg className="h-6 w-6" viewBox="0 0 20 20" fill="none">
                <path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="h-2.5 w-20 rounded-full bg-violet-300" />
          </div>
          <div className="space-y-3.5">
            <div className="flex items-center gap-3"><span className="h-4 w-4 rounded-full border-[3px] border-violet-300" /><span className="h-2 w-20 rounded-full bg-violet-200" /></div>
            <div className="flex items-center gap-3"><span className="h-4 w-4 rounded-full border-[3px] border-violet-300" /><span className="h-2 w-16 rounded-full bg-violet-200" /></div>
            <div className="flex items-center gap-3"><span className="h-4 w-4 rounded-full border-[3px] border-violet-300" /><span className="h-2 w-20 rounded-full bg-violet-200" /></div>
          </div>
          <div className="absolute -right-6 -top-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-violet-700 text-3xl font-black text-white shadow-lg shadow-violet-500/40">?</div>
        </div>

        <div className="absolute bottom-[31%] right-[3%] h-60 w-60 lg:right-[5%]">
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
      <section className="relative z-10 my-auto flex min-h-[500px] w-full max-w-[790px] flex-col justify-center rounded-[3.25rem] border-[3px] border-violet-100 bg-white px-7 py-10 text-center shadow-[0_14px_50px_rgba(125,77,222,0.18)] sm:min-h-[545px] sm:px-12 sm:py-8 xl:-translate-y-[92px]">
        <div className="relative mx-auto mb-6 h-32 w-32">
          <svg className="absolute -top-1 left-1/2 h-12 w-36 -translate-x-1/2" viewBox="0 0 112 36" fill="none" aria-hidden="true">
            <path d="M56 2v7M27 8l4 7m54-7-4 7M42 3l2 7m26-7-2 7" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
            <path d="m17 20 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Zm78-2 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="#FCD34D" />
          </svg>
          <div className="absolute bottom-0 left-1/2 flex h-28 w-28 -translate-x-1/2 items-center justify-center rounded-[2rem] bg-gradient-to-br from-[#7c2ae8] to-[#930de8] text-6xl font-black text-white shadow-[0_14px_28px_rgba(124,42,232,0.35)]">
            Q
          </div>
        </div>
        <h1 className="text-[42px] font-black leading-[1.05] tracking-tight sm:text-[58px]">
          <span className="block text-[#14133b]">Welcome to</span>
          <span className="mt-1 block text-[48px] leading-[1.05] sm:text-[70px]">
            <span className="text-[#14133b]">Quizzer</span>
            <span className="bg-gradient-to-r from-[#7c2ae8] to-[#b224ef] bg-clip-text text-transparent">Brain</span>
          </span>
        </h1>
        <div className="mx-auto mt-8 flex w-full max-w-[630px] items-center gap-4">
          <span className="h-px flex-1 bg-violet-200" />
          <p className="text-sm leading-6 text-slate-600 sm:whitespace-nowrap sm:text-[21px]">
            Turn notes and whiteboards into flashcards &amp; quizzes
          </p>
          <span className="h-px flex-1 bg-violet-200" />
        </div>
        <button
          type="button"
          onClick={continueToApp}
          disabled={isClosing}
          className="mt-8 inline-flex min-h-20 items-center gap-4 self-center rounded-full bg-gradient-to-r from-[#7c2ae8] to-[#d020b4] px-12 py-5 text-lg font-extrabold text-white shadow-[0_12px_24px_rgba(168,55,235,0.35)] transition duration-200 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600 disabled:cursor-default sm:text-xl"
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
