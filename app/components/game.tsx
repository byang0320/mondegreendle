"use client";

import { useEffect, useRef, useState } from "react";
import type { RevealedGuess } from "@/lib/game/guess";
import { advanceRun, recordGuess, shuffleQuestions, startingLives, startRun } from "@/lib/game/run";
import type { PlayerQuestion } from "@/lib/questions/types";
import { GuessForm } from "./guess-form";
import { GuessReveal } from "./guess-reveal";
import { LivesDisplay } from "./lives-display";
import { QuestionCard } from "./question-card";

export function Game({ initialQuestions }: { initialQuestions: readonly PlayerQuestion[] }) {
  const [run, setRun] = useState(() => startRun(initialQuestions));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gameStatusRef = useRef<HTMLDivElement>(null);
  const hasSubmittedGuess = useRef(false);
  const question = run.questions[run.questionIndex];
  const lostLife = run.phase === "revealed" && !run.result.correct;

  useEffect(() => {
    if (!hasSubmittedGuess.current) return;
    headingRef.current?.focus({ preventScroll: lostLife });
    if (lostLife) gameStatusRef.current?.scrollIntoView({ block: "nearest" });
  }, [run, lostLife]);

  function handleGraded(result: RevealedGuess) {
    hasSubmittedGuess.current = true;
    setRun((current) => recordGuess(current, question.id, result));
  }

  if (run.phase === "game-over" || run.phase === "completed") {
    const gameOver = run.phase === "game-over";
    return (
      <section className="question-card">
        <h2 ref={headingRef} tabIndex={-1}>{gameOver ? "Game over!" : "Bank complete!"}</h2>
        <p>{gameOver ? "You used all three lives." : "You answered every question in the bank."}</p>
        <button
          type="button"
          className="game-button game-continue"
          onClick={() => setRun(startRun(shuffleQuestions(initialQuestions)))}
        >
          Play again
        </button>
      </section>
    );
  }

  return (
    <>
      <div className="game-status" ref={gameStatusRef}>
        <p>Question {run.questionIndex + 1} of {run.questions.length}</p>
        <LivesDisplay remaining={run.lives} total={startingLives} lostLife={lostLife} />
      </div>
      <QuestionCard
        key={question.id}
        question={question}
        headingRef={run.phase === "guessing" ? headingRef : undefined}
      >
        {run.phase === "revealed" ? (
          <GuessReveal
            result={run.result}
            headingRef={headingRef}
            continueLabel={advanceRun(run).phase === "guessing" ? "Next question" : "View results"}
            onContinue={() => setRun(advanceRun)}
          />
        ) : (
          <GuessForm questionId={question.id} onGraded={handleGraded} />
        )}
      </QuestionCard>
    </>
  );
}
