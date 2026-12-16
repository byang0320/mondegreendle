import "server-only";

import type { Question } from "@/lib/questions/types";
import type { GuessResult } from "./guess";

function normalizeLyric(lyric: string): string {
  return lyric
    .normalize("NFKC")
    .toLowerCase()
    .replace(/['’‘]/gu, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

export function gradeGuess(guess: string, question: Question): GuessResult | undefined {
  const normalizedGuess = normalizeLyric(guess);
  if (!normalizedGuess) return;

  return {
    correct: normalizedGuess === normalizeLyric(question.correctLyric),
    correctLyric: question.correctLyric,
    misheardLyric: question.misheardLyric,
    explanation: question.explanation,
    trivia: question.trivia,
  };
}
