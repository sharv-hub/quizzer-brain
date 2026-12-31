"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadStudyPack, type StudyPack } from "@/lib/studyPack";

const STUDY_NAV = [
  { label: "Home", href: "/", icon: "⌂", active: false },
  { label: "Flashcards", href: "/flashcards", icon: "▣", active: false },
  { label: "Quizzes", href: "/quiz", icon: "♜", active: true },
  { label: "Study Packs", href: "/#saved-packs", icon: "⬡", active: false },
  { label: "Settings", href: "/profile", icon: "⚙", active: false },
] as const;

export default function QuizPage() {
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setPack(loadStudyPack());
      setHasLoaded(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const questions = pack?.quiz ?? [];
  const question = questions[questionIndex];
  const isCorrect = selectedAnswer === question?.answerIndex;

  function chooseAnswer(answerIndex: number) {
    if (selectedAnswer !== null || !question) return;
    setSelectedAnswer(answerIndex);
    if (answerIndex === question.answerIndex) setScore((currentScore) => currentScore + 1);
  }

  function resetAnswer() {
    if (selectedAnswer !== null && question?.answerIndex === selectedAnswer) {
      setScore((currentScore) => Math.max(0, currentScore - 1));
    }
    setSelectedAnswer(null);
  }

  function advanceQuestion() {
    if (questionIndex === questions.length - 1) {
      setIsFinished(true);
      return;
    }
    setQuestionIndex((currentIndex) => currentIndex + 1);
    setSelectedAnswer(null);
  }

  function restartQuiz() {
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setIsFinished(false);
  }

  return (
    <div className="min-h-screen bg-[#f0ebff] text-[#17133c] lg:flex">
      <aside className="relative z-20 flex w-full flex-col bg-gradient-to-b from-[#25106d] to-[#351187] px-4 py-4 text-white shadow-xl shadow-violet-950/20 lg:fixed lg:inset-y-0 lg:left-0 lg:w-[200px] lg:px-3 lg:py-6">
        <Link href="/" className="flex items-center gap-3 lg:flex-col lg:gap-1 lg:text-center">
          <Image
            src="/brain-mascot.png"
            alt=""
            width={66}
            height={58}
            className="h-12 w-12 object-contain lg:h-16 lg:w-16"
            loading="eager"
          />
          <span className="text-xl font-black tracking-tight lg:text-lg">
            Quizzer<span className="text-fuchsia-400">Brain</span>
          </span>
        </Link>

        <nav className="mt-4 grid grid-cols-3 gap-1 sm:grid-cols-5 lg:mt-12 lg:grid-cols-1 lg:gap-2" aria-label="Main navigation">
          {STUDY_NAV.map(({ label, href, icon, active }) => (
            <Link
              key={label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-2xl px-2 text-xs font-bold transition sm:text-sm lg:justify-start lg:gap-3 lg:px-3 ${
                active
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-950/30"
                  : "text-violet-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-lg leading-none" aria-hidden="true">{icon}</span>
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto hidden px-3 pb-3 pt-10 lg:block">
          <p className="rotate-[-5deg] text-2xl font-black italic leading-tight text-white">
            Learn
            <br />
            Smarter!
          </p>
          <div className="mt-5 text-6xl drop-shadow-lg" aria-hidden="true">📖</div>
        </div>
      </aside>

      <main className="relative min-h-screen flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_75%_8%,rgba(196,164,255,0.42),transparent_32rem),linear-gradient(145deg,#f5f1ff_0%,#ece5ff_55%,#f8f6ff_100%)] lg:ml-[200px]">
        <div className="pointer-events-none absolute -right-24 top-12 h-72 w-72 rounded-full bg-violet-300/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-56 w-[115%] rounded-[50%] bg-gradient-to-r from-violet-300/30 via-fuchsia-200/20 to-violet-400/30 blur-sm" aria-hidden="true" />
        <Image
          src="/brain-mascot.png"
          alt=""
          width={250}
          height={200}
          className="pointer-events-none absolute right-[17%] top-3 hidden h-48 w-60 object-contain opacity-20 md:block"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-[1260px] px-5 pb-12 pt-7 sm:px-8 sm:pt-10 xl:px-14">
          <header className="relative mb-7 flex min-h-40 flex-wrap items-start justify-between gap-5">
            <div className="max-w-[720px]">
              <div className="inline-flex items-center gap-2 rounded-full bg-violet-200/80 px-3.5 py-2 text-xs font-black uppercase tracking-wide text-violet-800 shadow-sm">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-700 text-sm text-white" aria-hidden="true">✦</span>
                Quizzer Brain Study Pack
              </div>
              <h1 className="mt-3 text-4xl font-black tracking-tight text-[#11102f] sm:text-5xl">Quiz</h1>
              <p className="mt-2 max-w-[690px] text-sm font-medium leading-relaxed text-slate-700 sm:text-base">
                {pack?.summary ?? "Review your study pack with a quick interactive quiz."}
              </p>
            </div>

            <div className="ml-auto flex items-center gap-3 sm:flex-col sm:items-end sm:gap-7">
              <Link
                href="/profile"
                aria-label="Open profile and settings"
                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-full bg-violet-700 text-white shadow-lg shadow-violet-700/25 transition hover:scale-105 sm:static"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4.5 21a7.5 7.5 0 0 1 15 0z" />
                </svg>
              </Link>
              <Link
                href="/"
                className="mt-14 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-5 py-3 text-sm font-black text-violet-800 shadow-lg shadow-violet-900/10 transition hover:-translate-y-0.5 hover:bg-white sm:mt-0 sm:px-6"
              >
                <span className="text-lg leading-none" aria-hidden="true">←</span>
                Back to Home
              </Link>
            </div>
          </header>

          {!hasLoaded ? (
            <section className="rounded-[28px] border border-white/90 bg-white/85 p-8 text-center shadow-[0_20px_45px_rgba(80,54,160,0.16)]" role="status">
              <p className="font-bold text-violet-800">Loading quiz…</p>
            </section>
          ) : questions.length === 0 ? (
            <section className="rounded-[28px] border border-white/90 bg-white/85 p-8 text-center shadow-[0_20px_45px_rgba(80,54,160,0.16)] sm:p-12">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-3xl text-violet-700" aria-hidden="true">?</div>
              <h2 className="mt-4 text-2xl font-black text-slate-950">
                {pack ? "No quiz questions in this pack yet" : "No study pack yet"}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-slate-600">
                {pack
                  ? "This study pack does not contain any quiz questions. Generate another pack to take a quiz here."
                  : "Generate a study pack on the home page first, then come back to test your knowledge."}
              </p>
              <Link
                href="/"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-violet-500/25 transition hover:-translate-y-0.5"
              >
                ← Back to Home
              </Link>
            </section>
          ) : isFinished ? (
            <section className="rounded-[28px] border border-white/90 bg-white/90 p-8 text-center shadow-[0_20px_45px_rgba(80,54,160,0.16)] sm:p-12">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-fuchsia-700">Quiz complete</p>
              <h2 className="mt-3 text-3xl font-black text-slate-950 sm:text-4xl">Nice work!</h2>
              <p className="mt-4 text-lg text-slate-600">Your final score</p>
              <p className="mt-1 text-5xl font-black text-violet-700">
                {score} <span className="text-3xl text-slate-400">/ {questions.length}</span>
              </p>
              <p className="mt-3 font-bold text-slate-600">
                {Math.round((score / questions.length) * 100)}% correct
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={restartQuiz}
                  className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-violet-500/20 transition hover:-translate-y-0.5"
                >
                  Try again
                </button>
                <Link
                  href="/"
                  className="inline-flex items-center rounded-full border border-violet-200 bg-white px-5 py-3 text-sm font-extrabold text-violet-800 transition hover:bg-violet-50"
                >
                  ← Back to Home
                </Link>
              </div>
            </section>
          ) : question ? (
            <section className="rounded-[28px] border border-white/90 bg-white/85 p-5 shadow-[0_20px_45px_rgba(80,54,160,0.16)] backdrop-blur-sm sm:p-8 lg:p-9">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-3 rounded-full bg-violet-100 pr-4 text-sm font-black text-violet-800">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-700 text-xl text-white" aria-hidden="true">?</span>
                  Question {questionIndex + 1} of {questions.length}
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-fuchsia-100 px-4 py-2.5 text-sm font-black text-fuchsia-800">
                  <span className="text-lg text-amber-500" aria-hidden="true">★</span>
                  Score: {score}
                </span>
              </div>

              <div
                className="mt-1 h-2.5 overflow-hidden rounded-full bg-violet-100"
                role="progressbar"
                aria-label="Quiz progress"
                aria-valuemin={0}
                aria-valuemax={questions.length}
                aria-valuenow={questionIndex + 1}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-700 to-fuchsia-600 transition-[width] duration-300"
                  style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }}
                />
              </div>

              <h2 className="mt-5 text-2xl font-black leading-snug tracking-tight text-[#11102f] sm:text-3xl">
                {question.question}
              </h2>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selectedAnswer === optionIndex;
                  const optionIsCorrect = question.answerIndex === optionIndex;
                  let optionClass = "border-violet-200 bg-white/70 text-slate-900 hover:border-violet-400 hover:bg-violet-50";
                  let indicatorClass = "border-violet-300 bg-white";
                  if (selectedAnswer !== null && optionIsCorrect) {
                    optionClass = "border-emerald-500 bg-emerald-50 text-emerald-950";
                    indicatorClass = "border-emerald-600 bg-emerald-500";
                  } else if (selectedAnswer !== null && isSelected) {
                    optionClass = "border-rose-400 bg-rose-50 text-rose-950";
                    indicatorClass = "border-rose-500 bg-rose-500";
                  }

                  return (
                    <button
                      key={`${optionIndex}-${option}`}
                      type="button"
                      onClick={() => chooseAnswer(optionIndex)}
                      disabled={selectedAnswer !== null}
                      className={`flex min-h-[58px] items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition sm:px-5 sm:text-base ${
                        selectedAnswer === null ? "hover:-translate-y-0.5" : "cursor-default"
                      } ${optionClass}`}
                    >
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${indicatorClass}`}>
                        {selectedAnswer !== null && optionIsCorrect && (
                          <span className="h-2.5 w-2.5 rounded-full bg-white" />
                        )}
                        {selectedAnswer !== null && isSelected && !optionIsCorrect && (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </span>
                      {option}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <div
                  className={`mt-4 rounded-2xl px-4 py-3 ${
                    isCorrect ? "bg-emerald-100 text-emerald-950" : "bg-rose-100 text-rose-950"
                  }`}
                  role="status"
                >
                  <p className="font-black">{isCorrect ? "Correct!" : "Not quite."}</p>
                  {!isCorrect && (
                    <p className="mt-1 text-sm">
                      Correct answer: <span className="font-bold">{question.options[question.answerIndex]}</span>
                    </p>
                  )}
                  {question.explanation && <p className="mt-2 text-sm">{question.explanation}</p>}
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={resetAnswer}
                  disabled={selectedAnswer === null}
                  className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-5 py-3 text-sm font-black text-violet-800 transition hover:bg-violet-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="text-lg leading-none" aria-hidden="true">↻</span>
                  Reset
                </button>
                <button
                  type="button"
                  onClick={advanceQuestion}
                  disabled={selectedAnswer === null}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-700 to-violet-800 px-6 py-3 text-sm font-black text-white shadow-lg shadow-violet-600/25 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {questionIndex === questions.length - 1 ? "See results" : "Next question"}
                  <span className="text-lg leading-none" aria-hidden="true">→</span>
                </button>
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}
