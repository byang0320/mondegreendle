import { gradeGuess } from "@/lib/game/grade";
import { emptyGuessMessage, maxGuessLength } from "@/lib/game/guess";
import { LyricEvaluationError } from "@/lib/game/openai-grade";
import { findQuestion } from "@/lib/questions/repository";

export async function POST(request: Request) {
  const payload: unknown = await request.json().catch(() => null);
  if (
    !payload || typeof payload !== "object" ||
    !("questionId" in payload) || typeof payload.questionId !== "string" || !payload.questionId ||
    !("guess" in payload) || typeof payload.guess !== "string"
  ) {
    return Response.json({ error: "Enter a lyric for the current question." }, { status: 400 });
  }

  if (payload.guess.length > maxGuessLength) {
    return Response.json(
      { error: `Enter ${maxGuessLength} characters or fewer.` },
      { status: 400 },
    );
  }

  const question = await findQuestion(payload.questionId).catch(() => null);
  if (question === null) {
    return Response.json({ error: "The question bank is temporarily unavailable. Try again." }, { status: 503 });
  }
  if (!question) {
    return Response.json({ error: "This question is unavailable. Refresh to start a new run." }, { status: 404 });
  }

  try {
    const result = await gradeGuess(payload.guess, question);
    if (!result) {
      return Response.json({ error: emptyGuessMessage }, { status: 400 });
    }

    return Response.json(result);
  } catch (error) {
    if (error instanceof LyricEvaluationError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
