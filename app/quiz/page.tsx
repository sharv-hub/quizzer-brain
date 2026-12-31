"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { loadStudyPack, type StudyPack } from "@/lib/studyPack";

type SidebarIconName = "home" | "cards" | "trophy" | "box" | "settings";

const STUDY_NAV: Array<{ label: string; href: string; icon: SidebarIconName; active?: boolean }> = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Flashcards", href: "/flashcards", icon: "cards" },
  { label: "Quizzes", href: "/quiz", icon: "trophy", active: true },
  { label: "Study Packs", href: "/#saved-packs", icon: "box" },
  { label: "Settings", href: "/profile", icon: "settings" },
];

const quizCardClass =
  "relative z-10 mt-8 rounded-[28px] border border-white/80 bg-white p-6 shadow-[0_20px_50px_-15px_rgba(109,40,217,0.18)] md:p-8";

function SidebarIcon({ name }: { name: SidebarIconName }) {
  const iconPaths: Record<SidebarIconName, ReactNode> = {
    home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
    cards: (
      <>
        <rect x="5" y="7" width="14" height="14" rx="2" />
        <path d="M8 4h11a2 2 0 0 1 2 2v12M8 11h8M8 15h5" />
      </>
    ),
    trophy: <path d="M8 4h8v3h4v2a5 5 0 0 1-4.1 4.9A5 5 0 0 1 13 16v2h4v3H7v-3h4v-2a5 5 0 0 1-2.9-2.1A5 5 0 0 1 4 9V7h4zm0 5H6a3 3 0 0 0 2.4 2.9A8 8 0 0 1 8 9zm8 0a8 8 0 0 1-.4 2.9A3 3 0 0 0 18 9z" />,
    box: (
      <>
        <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
        <path d="m4.5 7.7 7.5 4.2 7.5-4.2M12 12v8.5" />
      </>
    ),
    settings: (
      <>
        <path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z" />
        <path d="m19.4 13.5 1.1.9-1.6 2.8-1.4-.5a7.8 7.8 0 0 1-1.6.9l-.2 1.5h-3.3l-.2-1.5a7.8 7.8 0 0 1-1.6-.9l-1.4.5-1.6-2.8 1.1-.9a7 7 0 0 1 0-1.8l-1.1-.9 1.6-2.8 1.4.5a7.8 7.8 0 0 1 1.6-.9l.2-1.5h3.3l.2 1.5a7.8 7.8 0 0 1 1.6.9l1.4-.5 1.6 2.8-1.1.9a7 7 0 0 1 0 1.8Z" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill={name === "home" ? "currentColor" : "none"}
      stroke={name === "home" ? "none" : "currentColor"}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function BrainLogo() {
  return (
    <svg viewBox="0 0 100 88" className="h-[68px] w-[78px]" aria-hidden="true">
      <defs>
        <filter id="sidebar-brain-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d="M50 20V12M36 23l-5-7m33 7 5-7" stroke="#facc15" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M47 25c-8-10-24-3-23 8-10 4-11 19-2 24-4 12 5 22 17 20 5 9 16 9 21 2 12 4 21-5 18-16 8-7 5-20-4-23 2-13-13-21-23-15-1 0-2 0-4 0Z"
        fill="#7c3aed"
        stroke="#d8b4fe"
        strokeWidth="3"
        filter="url(#sidebar-brain-glow)"
      />
      <path
        d="M49 28v45M43 32c-7-5-13 1-9 7-7 4-4 12 2 13-5 7 1 13 7 11m14-31c7-5 13 1 9 7 7 4 4 12-2 13 5 7-1 13-7 11M44 40l5 4-5 5m12-9-5 4 5 5M43 57l6 4m8-4-5 4"
        fill="none"
        stroke="#e9d5ff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function OpenBook() {
  return (
    <svg viewBox="0 0 120 76" className="h-14 w-24 text-violet-300" fill="none" aria-hidden="true">
      <path d="M60 18C47 8 28 8 10 14v46c20-6 37-3 50 7 13-10 30-13 50-7V14c-18-6-37-6-50 4Z" fill="#6d28d9" stroke="#c4b5fd" strokeWidth="4" strokeLinejoin="round" />
      <path d="M60 19v47M20 24c12-3 23-2 32 3M20 36c12-3 23-2 32 3m48-15c-12-3-23-2-32 3m32 9c-12-3-23-2-32 3" stroke="#ede9fe" strokeWidth="3" strokeLinecap="round" />
      <path d="m12 66 8 5 40-7 40 7 8-5" stroke="#a78bfa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BackgroundDecorations() {
  return (
    <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
      <svg viewBox="0 0 340 240" className="absolute right-8 top-2 hidden w-[300px] opacity-[0.16] md:block">
        <g fill="none" stroke="#8b5cf6">
          <ellipse cx="176" cy="106" rx="145" ry="38" strokeWidth="7" transform="rotate(-16 176 106)" />
          <ellipse cx="176" cy="106" rx="126" ry="54" strokeWidth="4" transform="rotate(18 176 106)" />
        </g>
        <path
          d="M168 51c-15-20-44-11-43 11-18 7-20 31-4 43-7 20 9 39 29 34 9 15 27 15 36 4 20 7 36-9 31-27 14-13 9-34-7-40 4-21-20-34-37-24-2-1-3-1-5-1Z"
          fill="#8b5cf6"
        />
        <path d="M174 58v77m-11-64c-12-9-21 2-14 11-12 8-6 19 4 20-8 12 2 22 12 18m23-49c12-9 21 2 14 11 12 8 6 19-4 20 8 12-2 22-12 18" fill="none" stroke="#c4b5fd" strokeWidth="6" strokeLinecap="round" />
        <path d="m46 43 5 13 13 5-13 5-5 13-5-13-13-5 13-5zm230 21 4 10 10 4-10 4-4 10-4-10-10-4 10-4zm-43 100 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#8b5cf6" />
        <path d="m299 113 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#c084fc" />
      </svg>

      <svg viewBox="0 0 170 240" className="absolute bottom-16 right-0 hidden h-48 w-36 opacity-30 md:block">
        <path d="M154 230C124 180 104 131 82 48M134 189c-33-2-48-18-50-43 30 1 46 16 50 43Zm-21-41c-1-29 12-46 37-54 2 28-11 47-37 54ZM88 104C58 99 44 82 46 57c28 4 43 19 42 47Zm-9-22C73 54 84 34 106 21c8 27 1 47-27 61ZM119 169c27-4 46 5 58 27-27 9-46 1-58-27Z" fill="#8b5cf6" />
        <path d="M154 230C124 180 104 131 82 48" fill="none" stroke="#6d28d9" strokeWidth="5" strokeLinecap="round" />
      </svg>

      <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-40 w-full md:h-52">
        <path d="M0 130C190 42 317 182 514 136S825 45 1024 115s277 43 416-25v150H0Z" fill="#c4b5fd" opacity=".34" />
        <path d="M0 168c184-65 325 53 509 45s318-102 508-71 281 75 423 6v92H0Z" fill="#a78bfa" opacity=".3" />
        <path d="M0 203c224-58 349 18 556 7s335-70 519-42 250 51 365-4v76H0Z" fill="#7c3aed" opacity=".22" />
      </svg>
    </div>
  );
}

function GraduationCap() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="m2 9 10-5 10 5-10 5L2 9Zm4 2.1v4.1c3.5 2.7 8.5 2.7 12 0v-4.1l-6 3-6-3Zm14-1.2v5.6h1.5V9.2L20 9.9Z" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0z" />
    </svg>
  );
}

function CheckIcon({ wrong = false }: { wrong?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {wrong ? <path d="m5 5 10 10M15 5 5 15" /> : <path d="m4 10 4 4 8-8" />}
    </svg>
  );
}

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
    <div className="flex min-h-screen">
      <aside className="hidden min-h-screen w-60 shrink-0 flex-col justify-between bg-gradient-to-b from-[#2a0e59] via-[#2c1160] to-[#1e0b42] px-4 py-6 text-white md:flex">
        <div>
          <Link href="/" className="flex flex-col items-center text-center">
            <BrainLogo />
            <span className="mt-1 text-[21px] font-extrabold leading-tight text-white">
              Quizzer{" "}
              <span className="bg-gradient-to-r from-[#a855f7] to-[#e879f9] bg-clip-text text-transparent">
                Brain
              </span>
            </span>
          </Link>

          <nav className="mt-8 space-y-2" aria-label="Main navigation">
            {STUDY_NAV.map(({ label, href, icon, active }) => (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm transition ${
                  active
                    ? "bg-gradient-to-r from-[#6d28d9] to-[#8b5cf6] font-semibold text-white shadow-lg shadow-purple-900/40"
                    : "font-medium text-violet-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <SidebarIcon name={icon} />
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="px-2 pb-1">
          <p className="mb-3 -rotate-6 font-serif text-lg font-semibold italic leading-tight text-white">
            Learn
            <br />
            Smarter!
          </p>
          <OpenBook />
        </div>
      </aside>

      <main className="relative min-h-screen flex-1 overflow-hidden bg-gradient-to-br from-[#efeaff] via-[#f6f3ff] to-[#e6ddff] p-6 md:p-10">
        <BackgroundDecorations />

        <Link
          href="/profile"
          aria-label="Open profile and settings"
          className="absolute right-6 top-6 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#5b21b6] text-white shadow-md transition hover:bg-violet-800 md:right-10 md:top-6"
        >
          <ProfileIcon />
        </Link>

        <div className="relative z-10 mx-auto w-full max-w-[1160px]">
          <header className="relative flex min-h-[192px] flex-col justify-between gap-5 pr-12 md:flex-row md:gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#ddd6fe] px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-[#5b21b6]">
                <GraduationCap />
                QUIZZER BRAIN STUDY PACK
              </div>
              <h1 className="mt-3 text-4xl font-extrabold text-[#0f1035]">Quiz</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#312e81]/80">
                {pack?.summary ?? "Review your study pack with a quick interactive quiz."}
              </p>
            </div>

            <div className="flex items-start md:ml-auto md:pt-[76px]">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#4c1d95] shadow-md shadow-purple-200/60 transition hover:shadow-lg"
              >
                ← Back to Home
              </Link>
            </div>
          </header>

          {!hasLoaded ? (
            <section className={quizCardClass} role="status">
              <p className="text-center font-semibold text-[#5b21b6]">Loading quiz…</p>
            </section>
          ) : questions.length === 0 ? (
            <section className={`${quizCardClass} text-center`}>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ede9fe] text-2xl font-bold text-[#6d28d9]" aria-hidden="true">
                ?
              </div>
              <h2 className="mt-4 text-2xl font-extrabold text-[#0f1035]">
                {pack ? "No quiz questions in this pack yet" : "No study pack yet"}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#312e81]/80">
                {pack
                  ? "This study pack does not contain any quiz questions. Generate another pack to take a quiz here."
                  : "Generate a study pack on the home page first, then come back to test your knowledge."}
              </p>
              <Link
                href="/"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#a21caf] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition hover:opacity-95"
              >
                ← Back to Home
              </Link>
            </section>
          ) : isFinished ? (
            <section className={`${quizCardClass} text-center`}>
              <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#ede9fe] px-4 py-2 text-sm font-bold text-[#5b21b6]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6d28d9] text-white">✓</span>
                Quiz complete
              </div>
              <h2 className="mt-5 text-3xl font-extrabold text-[#0f1035]">Your results</h2>
              <p className="mt-4 text-5xl font-extrabold text-[#5b21b6]">
                {score} <span className="text-3xl text-violet-300">/ {questions.length}</span>
              </p>
              <p className="mt-2 text-sm font-semibold text-[#312e81]/80">
                {Math.round((score / questions.length) * 100)}% correct
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={restartQuiz}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ede9fe] px-6 py-3 text-sm font-bold text-[#5b21b6] transition hover:bg-[#ddd6fe]"
                >
                  ↻ Try again
                </button>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#a21caf] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition hover:opacity-95"
                >
                  ← Back to Home
                </Link>
              </div>
            </section>
          ) : question ? (
            <section className={quizCardClass}>
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex items-center gap-2.5 rounded-full bg-[#ede9fe] py-1 pl-1.5 pr-4 text-sm font-bold text-[#5b21b6]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6d28d9] font-bold text-white">
                    ?
                  </span>
                  Question {questionIndex + 1} of {questions.length}
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fce7f3] px-4 py-1.5 text-sm font-bold text-[#6d28d9]">
                  <span className="text-lg leading-none text-[#f59e0b]" aria-hidden="true">★</span>
                  Score: {score}
                </div>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#e9e3ff]" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={questionIndex + 1}>
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5b21b6] to-[#9333ea] transition-all duration-300"
                  style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }}
                />
              </div>

              <h2 className="mt-6 text-xl font-extrabold leading-snug text-[#0f1035] md:text-2xl">
                {question.question}
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selectedAnswer === optionIndex;
                  const optionIsCorrect = question.answerIndex === optionIndex;
                  let optionClass = "border-[#cbd5e1] bg-white text-[#0f1035] hover:border-[#7c3aed] hover:bg-[#faf8ff]";
                  let circleClass = "border-[#cbd5e1] bg-white text-white";
                  if (selectedAnswer !== null && optionIsCorrect) {
                    optionClass = "border-emerald-500 bg-emerald-50 text-emerald-950";
                    circleClass = "border-emerald-500 bg-emerald-500 text-white";
                  } else if (selectedAnswer !== null && isSelected) {
                    optionClass = "border-rose-400 bg-rose-50 text-rose-950";
                    circleClass = "border-rose-500 bg-rose-500 text-white";
                  }

                  return (
                    <button
                      key={`${optionIndex}-${option}`}
                      type="button"
                      onClick={() => chooseAnswer(optionIndex)}
                      disabled={selectedAnswer !== null}
                      aria-pressed={isSelected}
                      className={`flex w-full items-center gap-3 rounded-2xl border px-5 py-4 text-left text-[15px] font-semibold transition disabled:cursor-default ${optionClass}`}
                    >
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${circleClass}`}>
                        {selectedAnswer !== null && optionIsCorrect && <CheckIcon />}
                        {selectedAnswer !== null && isSelected && !optionIsCorrect && <CheckIcon wrong />}
                      </span>
                      {option}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <div
                  className={`mt-4 rounded-xl px-4 py-3 text-sm ${
                    isCorrect ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"
                  }`}
                  role="status"
                >
                  <p className="font-bold">{isCorrect ? "Correct!" : "Not quite."}</p>
                  {!isCorrect && (
                    <p className="mt-1">
                      Correct answer: <span className="font-semibold">{question.options[question.answerIndex]}</span>
                    </p>
                  )}
                  {question.explanation && <p className="mt-2">{question.explanation}</p>}
                </div>
              )}

              <div className="mt-8 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={resetAnswer}
                  disabled={selectedAnswer === null}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ede9fe] px-6 py-3 text-sm font-bold text-[#5b21b6] transition hover:bg-[#ddd6fe] disabled:cursor-not-allowed"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  Reset
                </button>
                <button
                  type="button"
                  onClick={advanceQuestion}
                  disabled={selectedAnswer === null}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#a21caf] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {questionIndex === questions.length - 1 ? "Finish quiz" : "Next question"}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}
