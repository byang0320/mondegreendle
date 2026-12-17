import type { PlayerQuestion } from "@/lib/questions/types";
import type { RevealedGuess } from "./guess";

export const startingLives = 3;

export type GameRun = {
  questions: readonly PlayerQuestion[];
  questionIndex: number;
  lives: number;
} & (
  | { phase: "guessing" | "game-over" | "completed" }
  | { phase: "revealed"; result: RevealedGuess }
);

export function shuffleQuestions(questions: readonly PlayerQuestion[]): PlayerQuestion[] {
  const shuffled = [...questions];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function startRun(questions: readonly PlayerQuestion[]): GameRun {
  return { questions, questionIndex: 0, lives: startingLives, phase: "guessing" };
}

export function recordGuess(run: GameRun, questionId: string, result: RevealedGuess): GameRun {
  if (run.phase !== "guessing" || run.questions[run.questionIndex]?.id !== questionId) {
    return run;
  }

  return {
    ...run,
    lives: result.correct ? run.lives : run.lives - 1,
    phase: "revealed",
    result,
  };
}

export function advanceRun(run: GameRun): GameRun {
  if (run.phase !== "revealed") return run;

  const { questions, questionIndex, lives } = run;
  if (lives === 0) return { questions, questionIndex, lives, phase: "game-over" };
  if (questionIndex + 1 === questions.length) {
    return { questions, questionIndex, lives, phase: "completed" };
  }

  return { questions, questionIndex: questionIndex + 1, lives, phase: "guessing" };
}
