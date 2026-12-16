export const maxGuessLength = 300;

export type GuessResult = {
  correct: boolean;
  correctLyric: string;
  misheardLyric: string;
};

export type GuessResponse = GuessResult | { error: string };
