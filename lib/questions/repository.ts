import "server-only";

import { getPrisma } from "@/lib/db";
import type { PlayerQuestion, Question } from "./types";

type QuestionInput = Omit<Question, "id">;

const playerFields = {
  id: true,
  songTitle: true,
  artist: true,
  youtubeVideoId: true,
  startSeconds: true,
  endSeconds: true,
} as const;

const questionFields = {
  ...playerFields,
  correctLyric: true,
  misheardLyric: true,
  fairUseArgument: true,
  funFact: true,
} as const;

const questionOrder = [{ createdAt: "asc" }, { id: "asc" }] as const;

function toQuestion<T extends { endSeconds: number | null }>({ endSeconds, ...row }: T) {
  return { ...row, endSeconds: endSeconds ?? undefined };
}

export async function listQuestions(): Promise<Question[]> {
  const questions = await getPrisma().question.findMany({ select: questionFields, orderBy: [...questionOrder] });
  return questions.map(toQuestion);
}

export async function findQuestion(id: string): Promise<Question | undefined> {
  const question = await getPrisma().question.findUnique({ where: { id }, select: questionFields });
  return question ? toQuestion(question) : undefined;
}

export async function listPlayerQuestions(): Promise<PlayerQuestion[]> {
  const questions = await getPrisma().question.findMany({ select: playerFields, orderBy: [...questionOrder] });
  return questions.map(toQuestion);
}

export async function createQuestion(input: QuestionInput): Promise<Question> {
  const question = await getPrisma().question.create({ data: input, select: questionFields });
  return toQuestion(question);
}

export async function updateQuestion(id: string, input: QuestionInput): Promise<boolean> {
  const { count } = await getPrisma().question.updateMany({
    where: { id },
    data: { ...input, endSeconds: input.endSeconds ?? null },
  });
  return count > 0;
}

export async function deleteQuestion(id: string): Promise<boolean> {
  const { count } = await getPrisma().question.deleteMany({ where: { id } });
  return count > 0;
}
