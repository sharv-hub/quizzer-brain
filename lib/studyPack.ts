import { z } from "zod";

const FlashcardSchema = z.object({
  front: z.string(),
  back: z.string(),
  tag: z.string().optional(),
});

const QuizQuestionSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String).optional(),
  question: z.string(),
  options: z.array(z.string()).min(2),
  answerIndex: z.coerce.number().int().min(0),
  explanation: z.string().optional(),
});

export const StudyPackSchema = z.object({
  summary: z.string(),
  detectedTopics: z.array(z.string()).default([]),
  flashcards: z.array(FlashcardSchema).default([]),
  quiz: z.array(QuizQuestionSchema).default([]),
});

export type StudyPack = z.infer<typeof StudyPackSchema>;

const STORAGE_KEY = "qb_study_pack";

export function saveStudyPack(pack: StudyPack): void {
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pack));
}

export function loadStudyPack(): StudyPack | null {
  let serializedPack: string | null;
  try {
    serializedPack = window.sessionStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.error("Could not access the saved study pack in session storage.", error);
    return null;
  }
  if (!serializedPack) return null;

  let parsedPack: unknown;
  try {
    parsedPack = JSON.parse(serializedPack);
  } catch (error) {
    console.error("Could not parse the saved study pack; removing the invalid session data.", error);
    window.sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }

  const result = StudyPackSchema.safeParse(parsedPack);
  if (!result.success) {
    console.error("The saved study pack has an invalid format; removing the invalid session data.", result.error);
    window.sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }

  return result.data;
}
