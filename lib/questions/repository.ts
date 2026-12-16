import "server-only";

import { placeholderQuestions } from "./fixtures";
import type { PlayerQuestion, Question } from "./types";

export async function listPublishedQuestions(): Promise<PlayerQuestion[]> {
  return placeholderQuestions
    .filter((question) => question.status === "published")
    .map(({ id, songTitle, artist, youtubeVideoId, startSeconds, endSeconds }) => ({
      id,
      songTitle,
      artist,
      youtubeVideoId,
      startSeconds,
      endSeconds,
    }));
}

export async function findPublishedQuestion(id: string): Promise<Question | undefined> {
  return placeholderQuestions.find(
    (question) => question.id === id && question.status === "published",
  );
}
