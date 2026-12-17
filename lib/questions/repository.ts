import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { placeholderQuestions } from "./fixtures";
import type { PlayerQuestion, Question } from "./types";

type QuestionInput = Omit<Question, "id">;
type StoredQuestion = Omit<Question, "fairUseArgument" | "funFact"> & {
  fairUseArgument?: string;
  funFact?: string;
  explanation?: string;
  trivia?: string;
  status?: string;
};

// A single local Node.js instance can serve writes from several route bundles.
const processState = globalThis as typeof globalThis & {
  questionBankWrite?: Promise<boolean>;
};

function questionBankPath() {
  // The writable bank is supplied at runtime and should stay out of deployment traces.
  return resolve(/* turbopackIgnore: true */ process.env.QUESTION_BANK_PATH || ".mondegreendle/questions.json");
}

async function readQuestionBank(path: string): Promise<Question[]> {
  let data: string;
  try {
    data = await readFile(path, "utf8");
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return [...placeholderQuestions];
    }
    throw error;
  }

  const questions: unknown = JSON.parse(data);
  if (!Array.isArray(questions)) throw new Error("Invalid question bank format.");
  // Older banks may contain the retired sample draft and obsolete fields.
  return (questions as StoredQuestion[])
    .filter(({ id, status }) => id !== "ordinary-weather" || status !== "draft")
    .map((question) => ({
      id: question.id,
      songTitle: question.songTitle,
      artist: question.artist,
      youtubeVideoId: question.youtubeVideoId,
      startSeconds: question.startSeconds,
      endSeconds: question.endSeconds,
      correctLyric: question.correctLyric,
      misheardLyric: question.misheardLyric,
      fairUseArgument: question.fairUseArgument ?? question.explanation ?? "",
      funFact: question.funFact ?? question.trivia ?? "",
    }));
}

function updateQuestionBank(update: (questions: Question[]) => Question[] | null): Promise<boolean> {
  const previousWrite = processState.questionBankWrite ?? Promise.resolve();
  const write = previousWrite.catch(() => undefined).then(async () => {
    const path = questionBankPath();
    const updatedQuestions = update(await readQuestionBank(path));
    if (!updatedQuestions) return false;

    await mkdir(dirname(path), { recursive: true });
    const temporaryPath = `${path}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporaryPath, JSON.stringify(updatedQuestions, null, 2) + "\n", { mode: 0o600 });
      await rename(temporaryPath, path);
    } catch (error) {
      await unlink(temporaryPath).catch(() => undefined);
      throw error;
    }
    return true;
  });

  processState.questionBankWrite = write;
  return write;
}

export async function listQuestions(): Promise<Question[]> {
  return readQuestionBank(questionBankPath());
}

export async function findQuestion(id: string): Promise<Question | undefined> {
  return (await listQuestions()).find((question) => question.id === id);
}

export async function listPlayerQuestions(): Promise<PlayerQuestion[]> {
  return (await listQuestions()).map(({ id, songTitle, artist, youtubeVideoId, startSeconds, endSeconds }) => ({
    id,
    songTitle,
    artist,
    youtubeVideoId,
    startSeconds,
    endSeconds,
  }));
}

export async function createQuestion(input: QuestionInput): Promise<Question> {
  const question = { ...input, id: randomUUID() };
  await updateQuestionBank((questions) => [...questions, question]);
  return question;
}

export async function updateQuestion(id: string, input: QuestionInput): Promise<boolean> {
  return updateQuestionBank((questions) => {
    const index = questions.findIndex((question) => question.id === id);
    if (index === -1) return null;
    questions[index] = { ...input, id };
    return questions;
  });
}

export async function deleteQuestion(id: string): Promise<boolean> {
  return updateQuestionBank((questions) => {
    const updated = questions.filter((question) => question.id !== id);
    return updated.length === questions.length ? null : updated;
  });
}
