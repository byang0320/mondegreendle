import { maxGuessLength } from "@/lib/game/guess";
import type { Question } from "@/lib/questions/types";

export const questionFieldLimits = {
  songTitle: 160,
  artist: 160,
  youtube: 512,
  start: 16,
  end: 16,
  correctLyric: maxGuessLength,
  misheardLyric: maxGuessLength,
  fairUseArgument: 2_000,
  funFact: 2_000,
};

export type QuestionField = keyof typeof questionFieldLimits;
export type QuestionFormValues = Record<QuestionField, string>;

export type QuestionFormState = {
  values: QuestionFormValues;
  errors?: Partial<Record<QuestionField, string>>;
  error?: string;
};

export function questionFormValues(question?: Question): QuestionFormValues {
  return {
    songTitle: question?.songTitle ?? "",
    artist: question?.artist ?? "",
    youtube: question?.youtubeVideoId ?? "",
    start: String(question?.startSeconds ?? 0),
    end: question?.endSeconds === undefined ? "" : String(question.endSeconds),
    correctLyric: question?.correctLyric ?? "",
    misheardLyric: question?.misheardLyric ?? "",
    fairUseArgument: question?.fairUseArgument ?? "",
    funFact: question?.funFact ?? "",
  };
}
