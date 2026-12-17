import "server-only";

import type { Question } from "@/lib/questions/types";
import type { GuessResult } from "./guess";
import { evaluateLyric, LyricAuthenticationError } from "./openai-grade";

const lyricExpansions = new Map([
  ["can't", "can not"],
  ["cannot", "can not"],
  ["won't", "will not"],
  ["shan't", "shall not"],
  ["'cause", "because"],
  ["'scuse", "excuse"],
  ["scuse", "excuse"],
  ["'til", "until"],
]);

const contractionEndings: Record<string, string> = {
  "n't": " not",
  "'re": " are",
  "'ve": " have",
  "'ll": " will",
  "'m": " am",
};

function normalizeLyric(lyric: string): string {
  return lyric
    .normalize("NFKC")
    .toLowerCase()
    .replace(/['’‘]/gu, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

function normalizeForFallback(lyric: string): string {
  // Expand contractions before dropping apostrophes so possessives stay intact.
  const expanded = lyric
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/gu, "'")
    .replace(/'?[\p{L}\p{M}]+(?:'[\p{L}\p{M}]+)*/gu, (word) =>
      lyricExpansions.get(word) ??
      word.replace(/(?<=\p{L})(?:n't|'re|'ve|'ll|'m)$/u, (ending) => contractionEndings[ending]),
    );

  return normalizeLyric(expanded);
}

export async function gradeGuess(guess: string, question: Question): Promise<GuessResult | undefined> {
  const normalizedGuess = normalizeLyric(guess);
  if (!/[\p{L}\p{N}]/u.test(normalizedGuess)) return;

  const expectedLyric = normalizeLyric(question.correctLyric);
  const exactMatch = normalizedGuess === expectedLyric;
  const knownMishearing = normalizedGuess === normalizeLyric(question.misheardLyric);
  let correct = exactMatch;
  let gradingExplanation: string | undefined;

  if (!exactMatch && !knownMishearing) {
    try {
      const verdict = await evaluateLyric(normalizedGuess, expectedLyric);
      correct = verdict.correct;
      gradingExplanation = verdict.explanation ?? undefined;
    } catch (error) {
      if (!(error instanceof LyricAuthenticationError)) throw error;
      correct = normalizeForFallback(guess) === normalizeForFallback(question.correctLyric);
      gradingExplanation = "Checked using text matching.";
    }
  }

  return {
    correct,
    gradingExplanation,
    correctLyric: question.correctLyric,
    misheardLyric: question.misheardLyric,
    fairUseArgument: question.fairUseArgument,
    funFact: question.funFact,
  };
}
