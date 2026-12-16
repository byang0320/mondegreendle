export const maxGuessLength = 300;
export const emptyGuessMessage = "Enter a lyric.";

export type GuessResult = {
  correct: boolean;
  correctLyric: string;
  misheardLyric: string;
  explanation: string;
  trivia: string;
};

export type GuessResponse = GuessResult | { error: string };
