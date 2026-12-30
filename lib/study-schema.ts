import { Type, type Schema } from "@google/genai";

export type Difficulty = "foundation" | "board-sat" | "olympiad-jee";
export type OptionColor = "amber" | "emerald" | "sky" | "rose";

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  topic: string;
  hint: string;
}

export interface QuizOption {
  label: string;
  accent: OptionColor;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  coloredOptions: [QuizOption, QuizOption, QuizOption, QuizOption];
  answerIndex: number;
  explanation: string;
  topic: string;
  trapNote: string;
}

export interface StudyPack {
  summary: string;
  detectedTopics: string[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

export const OPTION_PALETTE: Record<
  OptionColor,
  { badge: string; border: string; bg: string; text: string }
> = {
  amber: {
    badge: "bg-amber-500 text-slate-950",
    border: "border-amber-400/60",
    bg: "bg-amber-500/10",
    text: "text-amber-200",
  },
  emerald: {
    badge: "bg-emerald-500 text-slate-950",
    border: "border-emerald-400/60",
    bg: "bg-emerald-500/10",
    text: "text-emerald-200",
  },
  sky: {
    badge: "bg-sky-400 text-slate-950",
    border: "border-sky-400/60",
    bg: "bg-sky-400/10",
    text: "text-sky-200",
  },
  rose: {
    badge: "bg-rose-500 text-white",
    border: "border-rose-400/60",
    bg: "bg-rose-500/10",
    text: "text-rose-200",
  },
};

const OPTION_COLORS: readonly [OptionColor, OptionColor, OptionColor, OptionColor] = [
  "amber",
  "emerald",
  "sky",
  "rose",
];

export const STUDY_PACK_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: ["summary", "detectedTopics", "flashcards", "quiz"],
  properties: {
    summary: { type: Type.STRING },
    detectedTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
    flashcards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["front", "back", "topic", "hint"],
        properties: {
          front: { type: Type.STRING },
          back: { type: Type.STRING },
          topic: { type: Type.STRING },
          hint: { type: Type.STRING },
        },
      },
    },
    quiz: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["question", "options", "answerIndex", "explanation", "topic", "trapNote"],
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          answerIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
          topic: { type: Type.STRING },
          trapNote: { type: Type.STRING },
        },
      },
    },
  },
};

const DEFAULT_TRAP_NOTE =
  "Check each distractor against the exact rule, sign, unit, or constraint in your notes.";

const cleanText = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value.trim() || fallback : String(value ?? "").trim() || fallback;

export function normalizeStudyPack(raw: unknown): StudyPack {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  const summary = cleanText(obj.summary, "Study notes processed.");
  const detectedTopics = Array.isArray(obj.detectedTopics)
    ? [...new Set(obj.detectedTopics.map((t) => cleanText(t)).filter(Boolean))]
    : [];

  const flashcards: Flashcard[] = Array.isArray(obj.flashcards)
    ? obj.flashcards
        .map((item, i) => {
          const c = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
          return {
            id: `fc-${i + 1}`,
            front: cleanText(c.front),
            back: cleanText(c.back),
            topic: cleanText(c.topic, "General"),
            hint: cleanText(c.hint),
          };
        })
        .filter((c) => c.front && c.back)
    : [];

  const quiz: QuizQuestion[] = Array.isArray(obj.quiz)
    ? obj.quiz
        .map((item, i) => {
          const q = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
          const rawOpts = Array.isArray(q.options) ? q.options.map((o) => cleanText(o)) : [];
          const options: [string, string, string, string] = [
            rawOpts[0] || "Option A",
            rawOpts[1] || "Option B",
            rawOpts[2] || "Option C",
            rawOpts[3] || "Option D",
          ];
          const coloredOptions: [QuizOption, QuizOption, QuizOption, QuizOption] = [
            { label: options[0], accent: OPTION_COLORS[0] },
            { label: options[1], accent: OPTION_COLORS[1] },
            { label: options[2], accent: OPTION_COLORS[2] },
            { label: options[3], accent: OPTION_COLORS[3] },
          ];
          const idxNum = Number(q.answerIndex);
          const answerIndex = Number.isInteger(idxNum) && idxNum >= 0 && idxNum <= 3 ? idxNum : 0;

          return {
            id: `q-${i + 1}`,
            question: cleanText(q.question),
            options,
            coloredOptions,
            answerIndex,
            explanation: cleanText(q.explanation),
            topic: cleanText(q.topic, "General"),
            trapNote: cleanText(q.trapNote, DEFAULT_TRAP_NOTE),
          };
        })
        .filter((q) => q.question)
    : [];

  return { summary, detectedTopics, flashcards, quiz };
}