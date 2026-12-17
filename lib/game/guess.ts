import type { QuestionReveal } from "@/lib/questions/types";

export const maxGuessLength = 300;
export const emptyGuessMessage = "Enter a lyric.";

export type GuessResult = QuestionReveal & {
  correct: boolean;
  gradingExplanation?: string;
};

export type RevealedGuess = GuessResult & { submittedGuess: string };

export type GuessResponse = GuessResult | { error: string };
