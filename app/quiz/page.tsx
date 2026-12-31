"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadStudyPack, type StudyPack } from "@/lib/studyPack";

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
        <p role="status" className="font-bold text-violet-800">Loading quiz…</p>
      </main>
    );
  }

  if (!pack || pack.quiz.length === 0) {
    return (
      <main className="studio-bg flex min-h-screen items-center justify-center px-5 py-12 text-slate-900">
        <section className="w-full max-w-lg rounded-3xl border border-violet-100 bg-white p-8 text-center shadow-xl shadow-violet-900/10 sm:p-12">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-fuchsia-600">Quizzer Brain</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950">
            {pack ? "No quiz questions in this pack yet" : "No study pack yet"}
          </h1>
          <p className="mt-3 text-slate-600">
            {pack
              ? "This study pack does not contain any quiz questions. Generate another pack to take a quiz here."
              : "Generate a study pack on the home page first, then come back to test your knowledge."}
          </p>
          <div className="mt-7">{backLink}</div>
        </section>
      </main>
    );
  }

  const questions = pack.quiz;
  const question = questions[questionIndex];
  const isCorrect = selectedAnswer === question.answerIndex;

  function chooseAnswer(answerIndex: number) {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(answerIndex);
    if (answerIndex === question.answerIndex) setScore((currentScore) => currentScore + 1);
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
    <main className="studio-bg min-h-screen px-5 py-10 text-slate-900 sm:py-14">
      <div className="mx-auto w-full max-w-4xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-fuchsia-600">Quizzer Brain Study Pack</p>
            <h1 className="mt-2 text-3xl font-black text-slate-950 sm:text-4xl">Quiz</h1>
            <p className="mt-2 max-w-2xl text-slate-600">{pack.summary}</p>
          </div>
          {backLink}
        </header>

        {isFinished ? (
          <section className="rounded-3xl border border-violet-100 bg-white p-8 text-center shadow-xl shadow-violet-900/10 sm:p-12">
            <p className="text-sm font-black uppercase tracking-[0.18em] text-fuchsia-600">Quiz complete</p>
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
              {backLink}
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-violet-100 bg-white/80 p-5 shadow-xl shadow-violet-900/10 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full bg-violet-100 px-4 py-2 text-sm font-extrabold text-violet-800">
                Question {questionIndex + 1} of {questions.length}
              </span>
              <span className="rounded-full bg-fuchsia-100 px-4 py-2 text-sm font-extrabold text-fuchsia-800">
                Score: {score}
              </span>
            </div>

            <h2 className="text-xl font-black leading-relaxed text-slate-950 sm:text-2xl">
              {question.question}
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => {
                const isSelected = selectedAnswer === optionIndex;
                const optionIsCorrect = question.answerIndex === optionIndex;
                let optionClass = "border-slate-300 bg-white text-slate-900";
                if (selectedAnswer !== null && optionIsCorrect) {
                  optionClass = "border-emerald-600 bg-emerald-100 text-emerald-950";
                } else if (selectedAnswer !== null && isSelected) {
                  optionClass = "border-rose-600 bg-rose-100 text-rose-950";
                }

                return (
                  <button
                    key={`${optionIndex}-${option}`}
                    type="button"
                    onClick={() => chooseAnswer(optionIndex)}
                    disabled={selectedAnswer !== null}
                    className={`qb-option-btn ${optionClass} disabled:cursor-default`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {selectedAnswer !== null && (
              <div
                className={`mt-5 rounded-2xl px-4 py-3 ${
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

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={advanceQuestion}
                disabled={selectedAnswer === null}
                className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-violet-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {questionIndex === questions.length - 1 ? "See results" : "Next question"} →
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
