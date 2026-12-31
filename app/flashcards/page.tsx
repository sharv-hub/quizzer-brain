"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadStudyPack, type StudyPack } from "@/lib/studyPack";

export default function FlashcardsPage() {
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setPack(loadStudyPack());
      setHasLoaded(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const backLink = (
    <Link
      href="/"
      className="inline-flex items-center rounded-full border border-violet-200 bg-white px-5 py-2.5 text-sm font-extrabold text-violet-800 shadow-sm transition hover:border-violet-400 hover:bg-violet-50"
    >
      ← Back to Home
    </Link>
  );

  if (!hasLoaded) {
    return (
      <main className="studio-bg flex min-h-screen items-center justify-center px-5 text-slate-900">
        <p role="status" className="font-bold text-violet-800">Loading flashcards…</p>
      </main>
    );
  }

  if (!pack || pack.flashcards.length === 0) {
    return (
      <main className="studio-bg flex min-h-screen items-center justify-center px-5 py-12 text-slate-900">
        <section className="w-full max-w-lg rounded-3xl border border-violet-100 bg-white p-8 text-center shadow-xl shadow-violet-900/10 sm:p-12">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-fuchsia-600">Quizzer Brain</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">
            {pack ? "No flashcards in this pack yet" : "No study pack yet"}
          </h1>
          <p className="mt-3 text-slate-600">
            {pack
              ? "This study pack does not contain any flashcards. Generate another pack to study here."
              : "Generate a study pack on the home page first, then come back to review its flashcards."}
          </p>
          <div className="mt-7">{backLink}</div>
        </section>
      </main>
    );
  }

  const cards = pack.flashcards;
  const card = cards[cardIndex];

  function moveToCard(nextIndex: number) {
    setCardIndex(nextIndex);
    setIsFlipped(false);
  }

  return (
    <main className="studio-bg min-h-screen px-5 py-10 text-slate-900 sm:py-14">
      <div className="mx-auto w-full max-w-4xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-fuchsia-600">Quizzer Brain Study Pack</p>
            <h1 className="mt-2 text-3xl font-black text-slate-950 sm:text-4xl">Flashcards</h1>
            <p className="mt-2 max-w-2xl text-slate-600">{pack.summary}</p>
          </div>
          {backLink}
        </header>

        <section className="rounded-3xl border border-violet-100 bg-white/80 p-5 shadow-xl shadow-violet-900/10 sm:p-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <span className="rounded-full bg-violet-100 px-4 py-2 text-sm font-extrabold text-violet-800">
              Card {cardIndex + 1} of {cards.length}
            </span>
            <span className="text-sm font-semibold text-slate-500">
              {card.tag || "Study card"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsFlipped((flipped) => !flipped)}
            aria-label={isFlipped ? "Show the flashcard prompt" : "Show the flashcard answer"}
            aria-pressed={isFlipped}
            className="perspective-1000 block min-h-[300px] w-full text-left sm:min-h-[360px]"
          >
            <div
              className={`preserve-3d relative min-h-[300px] w-full transition-transform duration-500 sm:min-h-[360px] ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-7 text-white shadow-lg sm:p-10">
                <span className="text-xs font-black uppercase tracking-[0.18em] text-white/80">Prompt · Tap to flip</span>
                <p className="text-xl font-extrabold leading-relaxed sm:text-2xl">{card.front}</p>
                <span className="text-sm font-bold text-white/80">Front</span>
              </div>
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-violet-200 bg-white p-7 text-slate-900 shadow-lg sm:p-10">
                <span className="text-xs font-black uppercase tracking-[0.18em] text-violet-700">Answer · Tap to flip back</span>
                <p className="text-xl font-bold leading-relaxed sm:text-2xl">{card.back}</p>
                <span className="text-sm font-bold text-slate-500">Back</span>
              </div>
            </div>
          </button>

          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => moveToCard(cardIndex - 1)}
              disabled={cardIndex === 0}
              className="rounded-full border border-violet-200 bg-white px-5 py-3 text-sm font-extrabold text-violet-800 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Previous
            </button>
            <span className="text-sm font-bold text-slate-500">{cardIndex + 1} / {cards.length}</span>
            <button
              type="button"
              onClick={() => moveToCard(cardIndex + 1)}
              disabled={cardIndex === cards.length - 1}
              className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-violet-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
