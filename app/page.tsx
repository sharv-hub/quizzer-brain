"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { AuthBar } from "@/components/AuthBar";
import { RaccoonGoodJob, pickFeedbackWord } from "@/components/RaccoonGoodJob";
import { InfoModal, type InfoTab } from "@/components/InfoModal";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Difficulty = "Easy" | "Medium" | "Hard" | "Exam";
type Flashcard = { front: string; back: string; tag?: string };
type QuizQuestion = {
  id?: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
  theme?: string;
};
type StudyPack = {
  summary: string;
  detectedTopics: string[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
};
type SavedPackRow = {
  id: string;
  title: string;
  summary: string;
  difficulty: string;
  created_at: string;
  payload: StudyPack;
};

const DIFFICULTY_STYLES: Record<Difficulty, { bg: string; color: string; border: string }> = {
  Easy: { bg: "#6ee7b7", color: "#064e3b", border: "#059669" },
  Medium: { bg: "#fde047", color: "#422006", border: "#ca8a04" },
  Hard: { bg: "#fb7185", color: "#ffffff", border: "#be123c" },
  Exam: { bg: "#8b5cf6", color: "#ffffff", border: "#5b21b6" },
};

const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard", "Exam"];
const TILE_THEMES = ["theme-violet", "theme-ocean", "theme-amber", "theme-emerald"];
const DEMO_SHELF_SLOTS = [
  { label: "Saved packs", sub: "Physics & Motion" },
  { label: "Saved packs", sub: "SAT Grammar" },
  { label: "Saved packs", sub: "Cell Biology" },
  { label: "Saved packs", sub: "Exam Drills" },
];
const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export default function HomePage() {
  const router = useRouter();
  const [supabase] = useState(() => createSupabaseBrowserClient());
  const [user, setUser] = useState<User | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [notesText, setNotesText] = useState("");
  const [focusTopic, setFocusTopic] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");

  const [pack, setPack] = useState<StudyPack | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saveNotice, setSaveNotice] = useState("");

  const [savedPacks, setSavedPacks] = useState<SavedPackRow[]>([]);
  const [loadingPacks, setLoadingPacks] = useState(false);
  const [peekShelf, setPeekShelf] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [infoModal, setInfoModal] = useState<InfoTab>(null);
  const [pvpLoading, setPvpLoading] = useState(false);
  const [pvpError, setPvpError] = useState("");
  const [pvpMenuOpen, setPvpMenuOpen] = useState(false);
  const [pvpChoice, setPvpChoice] = useState<"join" | "create" | null>(null);
  const [activeTab, setActiveTab] = useState<"flashcards" | "quiz">("flashcards");
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [revealedQuiz, setRevealedQuiz] = useState<Record<number, boolean>>({});
  const [quizStartMs, setQuizStartMs] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  const loadSavedPacks = useCallback(async () => {
    setLoadingPacks(true);
    try {
      const res = await fetch("/api/packs", { cache: "no-store" });
      if (!res.ok) {
        setSavedPacks([]);
        return;
      }
      const data = (await res.json()) as { packs?: SavedPackRow[] };
      setSavedPacks(Array.isArray(data.packs) ? data.packs : []);
    } catch {
      setSavedPacks([]);
    } finally {
      setLoadingPacks(false);
    }
  }, []);

  useEffect(() => {
    if (user) void loadSavedPacks();
    else setSavedPacks([]);
  }, [user, loadSavedPacks]);

  useEffect(() => {
    if (activeTab !== "quiz" || !pack?.quiz?.length) return;
    const start = quizStartMs ?? Date.now();
    if (!quizStartMs) setQuizStartMs(start);
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTab, pack, quizStartMs]);

  const filteredPacks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return savedPacks;
    return savedPacks.filter(
      (row) =>
        row.title.toLowerCase().includes(q) ||
        row.difficulty.toLowerCase().includes(q) ||
        row.summary.toLowerCase().includes(q)
    );
  }, [savedPacks, searchQuery]);

  async function savePackToSupabase(generated: StudyPack, chosenDifficulty: Difficulty) {
    setSaveNotice("");
    const title =
      focusTopic.trim() ||
      generated.detectedTopics?.[0] ||
      file?.name.replace(/\.[^.]+$/, "") ||
      "Untitled Study Pack";

    try {
      const res = await fetch("/api/packs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary: generated.summary,
          difficulty: chosenDifficulty,
          payload: generated,
        }),
      });
      if (res.status === 401) {
        setSaveNotice("Generated locally — sign in with Email Link to save to Supabase.");
        return;
      }
      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        setSaveNotice(errJson.error ?? `Save failed (${res.status}).`);
        return;
      }
      setSaveNotice("Saved to Supabase.");
      await loadSavedPacks();
    } catch {
      setSaveNotice("Could not reach /api/packs to save.");
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaveNotice("");

    if (!file && !notesText.trim()) {
      setError("Upload a note image/PDF or paste study notes first.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      if (file) formData.append("file", file);
      if (notesText.trim()) formData.append("notes", notesText.trim());
      if (focusTopic.trim()) formData.append("focusTopic", focusTopic.trim());
      formData.append("difficulty", difficulty);

      const res = await fetch("/api/generate", { method: "POST", body: formData });
      const data = (await res.json()) as StudyPack & { error?: string };
      if (!res.ok) {
        setError(data.error ?? `Generation failed (${res.status}).`);
        return;
      }

      setPack(data);
      setFlippedCards({});
      setSelectedAnswers({});
      setRevealedQuiz({});
      setQuizStartMs(Date.now());
      setElapsedSec(0);
      await savePackToSupabase(data, difficulty);
    } catch {
      setError("Network error while generating study pack.");
    } finally {
      setLoading(false);
    }
  }

  function handleExportJson() {
    if (!pack) return;
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(focusTopic.trim() || "quizzer-brain-pack").toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleJoinPvp() {
    const code = joinCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      setPvpError("Enter a valid 6-character room code.");
      return;
    }
    setPvpError("");
    setPvpMenuOpen(false);
    router.push(`/pvp/${code}`);
  }

  async function handleStartPvp() {
    if (!pack?.quiz.length) {
      setPvpError("Generate a quiz pack before starting a duel.");
      setPvpChoice("create");
      return;
    }
    if (
      pack.quiz.some(
        (question) =>
          question.options.length !== 4 ||
          !Number.isInteger(question.answerIndex) ||
          question.answerIndex < 0 ||
          question.answerIndex > 3
      )
    ) {
      setPvpError("PvP duels need four answer options for every quiz question.");
      return;
    }

    setPvpError("");
    setPvpLoading(true);
    const questions = pack.quiz.map((question, index) => ({
      id: question.id ?? `question-${index + 1}`,
      question: question.question,
      options: question.options.slice(0, 4),
      answerIndex: question.answerIndex,
      ...(question.explanation ? { explanation: question.explanation } : {}),
    }));

    try {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const bytes = new Uint8Array(6);
        crypto.getRandomValues(bytes);
        const code = Array.from(
          bytes,
          (byte) => ROOM_CODE_ALPHABET[byte % ROOM_CODE_ALPHABET.length]
        ).join("");
        const { data, error: roomError } = await supabase
          .from("pvp_rooms")
          .insert({
            code,
            host_id: user?.id ?? null,
            guest_id: null,
            status: "waiting",
            pack_payload: questions,
            host_score: 0,
            guest_score: 0,
            current_index: 0,
          })
          .select("code")
          .single();

        if (!roomError && data) {
          sessionStorage.setItem(`qb-pvp-host-${code}`, "true");
          setPvpMenuOpen(false);
          router.push(`/pvp/${code}`);
          return;
        }
        if (roomError?.code !== "23505") {
          setPvpError(`Could not create the duel room: ${roomError?.message ?? "Unknown error."}`);
          return;
        }
      }
      setPvpError("Could not reserve a unique room code. Please try again.");
    } catch (createError) {
      setPvpError(
        `Could not create the duel room: ${
          createError instanceof Error ? createError.message : "Unexpected error."
        }`
      );
    } finally {
      setPvpLoading(false);
    }
  }

  const quizScore = useMemo(() => {
    if (!pack?.quiz?.length) return { correct: 0, total: 0 };
    let correct = 0;
    pack.quiz.forEach((q, i) => {
      if (selectedAnswers[i] === q.answerIndex) correct += 1;
    });
    return { correct, total: pack.quiz.length };
  }, [pack, selectedAnswers]);

  const mistakeCount = useMemo(() => {
    if (!pack?.quiz?.length) return 0;
    return Object.keys(selectedAnswers).filter(
      (k) => selectedAnswers[Number(k)] !== pack.quiz[Number(k)]?.answerIndex
    ).length;
  }, [pack, selectedAnswers]);

  const noteStats = useMemo(() => {
    const words = notesText.trim() ? notesText.trim().split(/\s+/).length : 0;
    return { words, chars: notesText.length };
  }, [notesText]);

  return (
    <main className="studio-bg min-h-screen text-slate-900">
      <div className="qb-shell">
        <header className="qb-header pop-in">
          <img
            className="qb-banner-art"
            src="/prototype3.png"
            alt=""
            aria-hidden="true"
          />

          <nav className="qb-nav" aria-label="Primary navigation">
            <button type="button" onClick={() => setInfoModal(null)} className="qb-nav-btn qb-nav-active">
              <span aria-hidden="true">⌂</span> Home
            </button>
            <button type="button" onClick={() => setInfoModal("about")} className="qb-nav-btn">
              <span aria-hidden="true">ⓘ</span> About
            </button>
            <button type="button" onClick={() => setInfoModal("features")} className="qb-nav-btn">
              <span aria-hidden="true">★</span> Features
            </button>
            <button type="button" onClick={() => setInfoModal("help")} className="qb-nav-btn">
              <span aria-hidden="true">?</span> Help
            </button>
          </nav>

          <div className="qb-header-actions">
            <div className="qb-pvp-menu-wrap">
              <button
                type="button"
                onClick={() => {
                  setPvpMenuOpen((open) => !open);
                  setPvpChoice(null);
                  setPvpError("");
                }}
                className="qb-top-pvp"
                aria-expanded={pvpMenuOpen}
                aria-haspopup="menu"
              >
                <span aria-hidden="true">⚔</span> PvP
              </button>

              {pvpMenuOpen && (
                <div className="qb-pvp-menu" role="menu">
                  <div className="qb-pvp-menu-title">PvP Duel</div>
                  <div className="qb-pvp-menu-actions">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setPvpChoice("join");
                        setPvpError("");
                      }}
                      className={pvpChoice === "join" ? "active" : ""}
                    >
                      <span>↗</span>
                      <strong>Join</strong>
                      <small>Enter a room code</small>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => setPvpChoice("create")}
                      className={pvpChoice === "create" ? "active" : ""}
                    >
                      <span>＋</span>
                      <strong>Create</strong>
                      <small>Generate a room code</small>
                    </button>
                  </div>

                  {pvpChoice === "join" && (
                    <div className="qb-pvp-code-entry">
                      <input
                        type="text"
                        value={joinCode}
                        onChange={(event) =>
                          setJoinCode(
                            event.target.value
                              .toUpperCase()
                              .replace(/[^A-Z0-9]/g, "")
                              .slice(0, 6)
                          )
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") handleJoinPvp();
                        }}
                        placeholder="6-character code"
                        maxLength={6}
                        aria-label="PvP room code"
                        autoFocus
                      />
                      <button type="button" onClick={handleJoinPvp} disabled={joinCode.length !== 6}>
                        Join Room
                      </button>
                    </div>
                  )}

                  {pvpChoice === "create" && (
                    <button
                      type="button"
                      className="qb-pvp-create-confirm"
                      onClick={() => void handleStartPvp()}
                      disabled={pvpLoading}
                    >
                      {pvpLoading ? "Creating room…" : pack ? "Create Duel Room" : "Generate a quiz first"}
                    </button>
                  )}

                  {pvpError && <p className="qb-pvp-menu-error" role="alert">{pvpError}</p>}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleExportJson}
              disabled={!pack}
              className="qb-top-export"
            >
              <span aria-hidden="true">🚀</span> Export JSON
            </button>
          </div>

          <div className="qb-auth-wrap">
            <AuthBar onAuthChange={(u) => setUser(u)} />
          </div>
        </header>

        <form onSubmit={handleGenerate} className="qb-grid pop-in">
          <div className="qb-col-left">
            <div className="card-coral space-y-3 p-5">
              <div className="flex items-center justify-between">
                <label className="text-base font-extrabold text-slate-950">Upload Notes</label>
                {file && (
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="btn-clear-color"
                  >
                    Clear
                  </button>
                )}
              </div>
              <label className="btn-choose-color flex cursor-pointer items-center gap-2">
                <span>↑ Choose File</span>
                <span className="truncate text-white/95">{file ? file.name : "No file chosen"}</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="card-coral flex min-h-[140px] flex-1 flex-col justify-center p-5">
              {file ? (
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-wider text-rose-600">Attached Source</p>
                  <p className="truncate text-sm font-extrabold text-slate-950">{file.name}</p>
                  <p className="text-xs font-semibold text-slate-600">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              ) : (
                <div className="space-y-1 text-center">
                  <p className="text-sm font-bold text-rose-900/70">Source Card Ready</p>
                  <p className="text-xs text-slate-600">PNG, JPG, WebP, or PDF</p>
                </div>
              )}
            </div>
          </div>

          <div className="qb-col-mid">
            <div className="card-coral flex flex-1 flex-col p-5">
              <div className="mb-3 flex items-center justify-between">
                <label className="text-base font-extrabold text-slate-950">Or Paste Notes</label>
                <span className="text-xs font-bold text-rose-800/80">
                  {noteStats.words} words · {noteStats.chars} chars
                </span>
              </div>
              <textarea
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Paste lecture notes, formulas, or key definitions..."
                className="qb-textarea flex-1"
              />
            </div>
          </div>

          <div className="qb-col-right">
            <div className="card-sky space-y-2.5 p-5">
              <label className="block text-base font-extrabold text-slate-950">
                Focus Topic <span className="text-sm font-semibold text-slate-500">(Optional)</span>
              </label>
              <input
                type="text"
                value={focusTopic}
                onChange={(e) => setFocusTopic(e.target.value)}
                placeholder="e.g., Kinematics, Cell Division"
                className="qb-input"
              />
            </div>

            <div className="card-sky flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-base font-extrabold text-slate-950">Difficulty</label>
                  <span className="text-xs font-black text-violet-800">{difficulty}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {DIFFICULTIES.map((level) => {
                    const active = difficulty === level;
                    const cfg = DIFFICULTY_STYLES[level];
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setDifficulty(level)}
                        className="qb-pill"
                        style={{
                          background: cfg.bg,
                          color: cfg.color,
                          borderColor: active ? cfg.border : "transparent",
                          transform: active ? "scale(1.03)" : "none",
                        }}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <button type="submit" disabled={loading} className="studio-cta w-full text-base">
                  {loading ? "Generating & Saving..." : "Generate Study Pack"}
                </button>
                {error && (
                  <p className="rounded-xl bg-rose-100 px-3 py-2 text-sm font-bold text-rose-800">{error}</p>
                )}
                {saveNotice && (
                  <p className="rounded-xl bg-emerald-100 px-3 py-2 text-sm font-bold text-emerald-900">
                    {saveNotice}
                  </p>
                )}
              </div>
            </div>
          </div>
        </form>

        <section className="qb-feature-strip pop-in" aria-label="Study features">
          <div className="qb-feature">
            <span className="qb-feature-icon">ϟ</span>
            <div><strong>Smart Study Packs</strong><small>Personalized learning</small></div>
          </div>
          <i />
          <div className="qb-feature">
            <span className="qb-feature-icon">◆</span>
            <div><strong>3D Flashcards</strong><small>Interactive &amp; engaging</small></div>
          </div>
          <i />
          <div className="qb-feature">
            <span className="qb-feature-icon">▥</span>
            <div><strong>Quizzes</strong><small>Test your knowledge</small></div>
          </div>
          <i />
          <div className="qb-feature">
            <span className="qb-feature-icon">☁</span>
            <div><strong>Save &amp; Access</strong><small>Anytime, anywhere</small></div>
          </div>
        </section>

        <section className="qb-saved-section card-sky pop-in space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-black text-slate-950">
                <span>Saved Study Packs {user ? `(${filteredPacks.length})` : "(Sign in to view)"}</span>
                <button
                  type="button"
                  onClick={() => setPeekShelf((v) => !v)}
                  className="rounded-full border border-violet-300 bg-white px-3 py-0.5 text-xs font-extrabold text-violet-900"
                >
                  {peekShelf ? "Clear" : "Peek"}
                </button>
              </h2>
              <p className="text-sm text-slate-600">
                {user
                  ? "Click any pack below to reopen its flashcards and quiz."
                  : "Sign in with your email link above to persist and reload packs across devices."}
              </p>
            </div>
            {activeTab === "quiz" && pvpError && (
              <p className="qb-pvp-error" role="alert">{pvpError}</p>
            )}

            {user && (
              <div className="flex items-center gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter saved packs..."
                  className="qb-search-input focus:border-violet-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void loadSavedPacks()}
                  className="rounded-full border border-violet-300 bg-violet-100 px-4 py-1.5 text-sm font-extrabold text-violet-900"
                >
                  {loadingPacks ? "Refreshing..." : "Refresh"}
                </button>
              </div>
            )}
          </div>

          <div className="qb-shelf-grid">
            {user && filteredPacks.length > 0
              ? filteredPacks.map((row, idx) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => {
                      setPack(row.payload);
                      setFlippedCards({});
                      setSelectedAnswers({});
                      setRevealedQuiz({});
                      setQuizStartMs(Date.now());
                      setElapsedSec(0);
                      setSaveNotice(`Loaded "${row.title}".`);
                    }}
                    className={`${TILE_THEMES[idx % TILE_THEMES.length]} rounded-2xl p-5 text-left shadow-md`}
                  >
                    <div className="truncate text-base font-black">{row.title}</div>
                    <div className="mt-1 text-xs font-semibold opacity-95">
                      {row.difficulty} · {new Date(row.created_at).toLocaleDateString()}
                    </div>
                  </button>
                ))
              : DEMO_SHELF_SLOTS.map((slot, idx) => (
                  <div
                    key={slot.sub}
                    className={`${TILE_THEMES[idx % TILE_THEMES.length]} h-28 select-none rounded-2xl p-5`}
                    style={{ opacity: peekShelf ? 0.9 : 0.65, filter: peekShelf ? "none" : "blur(1.5px)" }}
                  >
                    <div className="text-base font-black">{slot.label}</div>
                    <div className="mt-1 text-sm font-semibold opacity-90">{slot.sub}</div>
                  </div>
                ))}
          </div>
        </section>

        {pack && (
          <section className="pop-in mt-6 space-y-5">
            <div className="card-coral space-y-2.5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-black text-slate-950">Summary</h2>
                <div className="flex flex-wrap gap-2">
                  {pack.detectedTopics?.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full bg-violet-200 px-3.5 py-1 text-xs font-black text-violet-950"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-base leading-relaxed text-slate-800">{pack.summary}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-full border border-violet-300 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("flashcards")}
                  className={`rounded-full px-5 py-2 text-sm font-extrabold ${
                    activeTab === "flashcards" ? "bg-violet-600 text-white" : "text-slate-700"
                  }`}
                >
                  Flashcards ({pack.flashcards?.length ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("quiz")}
                  className={`rounded-full px-5 py-2 text-sm font-extrabold ${
                    activeTab === "quiz" ? "bg-violet-600 text-white" : "text-slate-700"
                  }`}
                >
                  Quiz ({pack.quiz?.length ?? 0})
                </button>
              </div>

              {activeTab === "quiz" && (
                <div className="flex flex-wrap items-center gap-2">
                  {pvpError && (
                    <p className="qb-pvp-error" role="alert">{pvpError}</p>
                  )}
                  {quizScore.total > 0 && (
                    <span className="rounded-full bg-emerald-200 px-4 py-1.5 text-sm font-black text-emerald-950">
                      Score: {quizScore.correct} / {quizScore.total}
                    </span>
                  )}
                </div>
              )}
            </div>

            {activeTab === "flashcards" ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pack.flashcards?.map((card, idx) => {
                  const flipped = !!flippedCards[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFlippedCards((p) => ({ ...p, [idx]: !p[idx] }))}
                      className="perspective-1000 min-h-[210px] w-full text-left"
                    >
                      <div
                        className={`preserve-3d relative min-h-[210px] w-full transition-transform duration-500 ${
                          flipped ? "rotate-y-180" : ""
                        }`}
                      >
                        <div
                          className={`backface-hidden ${TILE_THEMES[idx % TILE_THEMES.length]} absolute inset-0 flex flex-col justify-between rounded-3xl p-6 shadow-lg`}
                        >
                          <span className="text-xs font-black uppercase tracking-wider opacity-95">
                            {card.tag || "Prompt"} · Tap to flip
                          </span>
                          <p className="text-base font-extrabold leading-snug">{card.front}</p>
                          <span className="text-xs opacity-85">Front</span>
                        </div>
                        <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-emerald-400 bg-emerald-50 p-6 text-slate-950 shadow-lg">
                          <span className="text-xs font-black uppercase tracking-wider text-emerald-800">
                            Answer · Tap to flip back
                          </span>
                          <p className="text-base font-bold leading-snug">{card.back}</p>
                          <span className="text-xs text-slate-600">Back</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {pack.quiz?.map((q, qIdx) => {
                  const chosen = selectedAnswers[qIdx];
                  const revealed = !!revealedQuiz[qIdx] || chosen !== undefined;
                  return (
                    <div key={q.id ?? qIdx} className="card-sky space-y-3 p-6">
                      <p className="text-base font-black text-slate-950">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {q.options?.map((opt, oIdx) => {
                          const isCorrect = q.answerIndex === oIdx;
                          const isSelected = chosen === oIdx;
                          let cls = "border-slate-300 bg-white text-slate-900";
                          if (revealed && isCorrect) cls = "border-emerald-600 bg-emerald-200 text-emerald-950";
                          else if (revealed && isSelected && !isCorrect)
                            cls = "border-rose-600 bg-rose-200 text-rose-950";
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                setSelectedAnswers((p) => ({ ...p, [qIdx]: oIdx }));
                                setRevealedQuiz((p) => ({ ...p, [qIdx]: true }));
                              }}
                              className={`qb-option-btn ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {revealed && chosen !== undefined && (
                        <RaccoonGoodJob
                          isCorrect={chosen === q.answerIndex}
                          word={pickFeedbackWord(chosen === q.answerIndex, qIdx + chosen)}
                          detail={
                            chosen === q.answerIndex
                              ? "Light & Raccoon approve."
                              : `Correct answer: ${q.options?.[q.answerIndex] ?? ""}`
                          }
                        />
                      )}
                      {revealed && q.explanation && (
                        <p className="rounded-xl bg-violet-100 px-4 py-2.5 text-sm text-slate-800">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}

                <div className="card-coral space-y-3 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xl font-black text-slate-950">Quiz Analytics</h3>
                    <span className="rounded-full bg-violet-200 px-4 py-1 text-sm font-black text-violet-950">
                      Time Taken: {Math.floor(elapsedSec / 60)}m {elapsedSec % 60}s
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-emerald-300 bg-emerald-100 p-4">
                      <p className="text-xs font-black uppercase text-emerald-800">Total Marks</p>
                      <p className="text-2xl font-black text-emerald-950">
                        {quizScore.correct} / {quizScore.total}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-rose-300 bg-rose-100 p-4">
                      <p className="text-xs font-black uppercase text-rose-800">Mistakes</p>
                      <p className="text-2xl font-black text-rose-950">{mistakeCount}</p>
                    </div>
                    <div className="rounded-2xl border border-sky-300 bg-sky-100 p-4">
                      <p className="text-xs font-black uppercase text-sky-800">Time Taken</p>
                      <p className="text-2xl font-black text-sky-950">{elapsedSec}s</p>
                    </div>
                  </div>
                  {mistakeCount > 0 && (
                    <div className="space-y-1.5 pt-2">
                      <p className="text-sm font-black text-rose-900">Mistake Breakdown:</p>
                      {pack.quiz.map((q, idx) => {
                        const pick = selectedAnswers[idx];
                        if (pick === undefined || pick === q.answerIndex) return null;
                        return (
                          <p
                            key={idx}
                            className="rounded-xl border border-rose-200 bg-white/80 px-3.5 py-2 text-sm text-slate-800"
                          >
                            Q{idx + 1}: You picked{" "}
                            <span className="font-bold text-rose-700">{q.options?.[pick]}</span> · Right:{" "}
                            <span className="font-bold text-emerald-700">{q.options?.[q.answerIndex]}</span>
                          </p>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        <InfoModal tab={infoModal} onClose={() => setInfoModal(null)} />
      </div>
    </main>
  );
}
