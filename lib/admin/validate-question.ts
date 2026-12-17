import "server-only";

import type { Question } from "@/lib/questions/types";
import { questionFieldLimits, questionFormValues, type QuestionField, type QuestionFormState } from "./question-form";

const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;
const youtubeHosts = new Set([
  "youtube.com", "www.youtube.com", "m.youtube.com",
  "youtube-nocookie.com", "www.youtube-nocookie.com",
]);

function parseVideoId(value: string): string | null {
  if (videoIdPattern.test(value)) return value;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const [kind, id] = url.pathname.split("/").filter(Boolean);
  let candidate: string | null | undefined;
  if (url.hostname === "youtu.be") candidate = kind;
  else if (youtubeHosts.has(url.hostname)) {
    if (kind === "watch") candidate = url.searchParams.get("v");
    else if (kind === "embed" || kind === "shorts" || kind === "live") candidate = id;
  }

  return candidate && videoIdPattern.test(candidate) ? candidate : null;
}

function parseTimestamp(value: string): number | null {
  let seconds: number;
  if (/^\d+(?:\.\d+)?$/.test(value)) {
    seconds = Number(value);
  } else if (/^\d+:(?:[0-5]\d:)?[0-5]\d(?:\.\d+)?$/.test(value)) {
    seconds = value.split(":").reduce((total, part) => total * 60 + Number(part), 0);
  } else {
    return null;
  }
  return Number.isFinite(seconds) ? seconds : null;
}

export function validateQuestion(formData: FormData):
  | { question: Omit<Question, "id">; state: QuestionFormState }
  | { question: null; state: QuestionFormState } {
  const values = questionFormValues();
  const errors: NonNullable<QuestionFormState["errors"]> = {};
  for (const field of Object.keys(questionFieldLimits) as QuestionField[]) {
    const value = formData.get(field);
    const limit = questionFieldLimits[field];
    values[field] = typeof value === "string" ? value.replace(/\r\n/g, "\n").trim().slice(0, limit + 1) : "";
    if (values[field].length > limit) errors[field] = `Use ${limit} characters or fewer.`;
  }

  if (!values.songTitle) errors.songTitle = "Enter a song title.";
  if (!values.artist) errors.artist = "Enter an artist.";
  if (!/[\p{L}\p{N}]/u.test(values.correctLyric)) errors.correctLyric = "Enter the actual lyric.";
  if (!values.misheardLyric) errors.misheardLyric = "Enter the misheard lyric.";
  if (!values.fairUseArgument) errors.fairUseArgument = "Enter a fair use argument.";
  if (!values.funFact) errors.funFact = "Enter a fun fact.";

  const youtubeVideoId = parseVideoId(values.youtube);
  if (!values.youtube) errors.youtube = "Enter a YouTube URL or video ID.";
  else if (!youtubeVideoId) errors.youtube ??= "Enter a valid YouTube URL or video ID.";

  const startSeconds = parseTimestamp(values.start);
  const endSeconds = values.end ? parseTimestamp(values.end) : undefined;
  if (!values.start) errors.start = "Enter a start time.";
  else if (startSeconds === null) errors.start ??= "Enter seconds, m:ss, or h:mm:ss.";
  if (endSeconds === null) errors.end ??= "Enter seconds, m:ss, or h:mm:ss.";
  else if (endSeconds !== undefined && startSeconds !== null && endSeconds <= startSeconds) {
    errors.end ??= "Enter an end time after the start time.";
  }

  if (Object.keys(errors).length > 0 || startSeconds === null || endSeconds === null) {
    return { question: null, state: { values, errors } };
  }

  return {
    question: {
      songTitle: values.songTitle,
      artist: values.artist,
      youtubeVideoId,
      startSeconds,
      endSeconds,
      correctLyric: values.correctLyric,
      misheardLyric: values.misheardLyric,
      fairUseArgument: values.fairUseArgument,
      funFact: values.funFact,
    },
    state: { values },
  };
}
