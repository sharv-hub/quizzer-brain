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
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-gradient-to-br from-violet-100 via-white to-pink-100 px-6 py-12 transition-opacity duration-500 ease-out ${
        isClosing ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-fuchsia-300/30 blur-3xl" />
        <div className="absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-violet-300/40 blur-3xl" />
      </div>
      <section className="relative z-10 w-full max-w-xl rounded-[2rem] border border-white/80 bg-white/80 px-8 py-12 text-center shadow-2xl shadow-violet-900/10 backdrop-blur-xl sm:px-14 sm:py-16">
        <div
          aria-hidden="true"
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-4xl font-black text-white shadow-lg shadow-fuchsia-500/25"
        >
          Q
        </div>
        <h1 className="mt-8 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
          Welcome to{" "}
          <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
            QuizzerBrain
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-lg leading-8 text-slate-600">
          Turn notes and whiteboards into flashcards &amp; quizzes
        </p>
        <button
          type="button"
          onClick={continueToApp}
          disabled={isClosing}
          className="mt-9 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-4 text-base font-extrabold text-white shadow-lg shadow-violet-500/25 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600 disabled:cursor-default"
        >
          Click to continue
        </button>
      </section>
    </div>
  );
}
