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
      <section className="question-card game-end">
        <h2 ref={headingRef} tabIndex={-1}>{gameOver ? "Game Over!" : "Bank Complete!"}</h2>
        <p>{gameOver ? "You used all three lives." : "You answered every question in the bank."}</p>
        <button
          type="button"
          className="game-button game-continue"
          onClick={() => setRun(startRun(shuffleQuestions(initialQuestions)))}
        >
          Play Again
        </button>
      </section>
    );
  }

  const questionCount = run.questions.length;
  const nextPhase = run.phase === "revealed" ? advanceRun(run).phase : undefined;
  const completedQuestions = run.questionIndex + (nextPhase === "completed" ? 1 : 0);

  return (
    <div className="game-board">
      <div className="game-status" ref={gameStatusRef}>
        <div className="game-progress">
          <p>Question <strong>{run.questionIndex + 1}</strong> of {questionCount}</p>
          <div
            className="game-progress-track"
            role="progressbar"
            aria-label="Questions completed"
            aria-valuenow={completedQuestions}
            aria-valuemax={questionCount}
          >
            <span
              className="game-progress-fill"
              data-game-over={nextPhase === "game-over" || undefined}
              style={{ transform: `scaleX(${completedQuestions / questionCount})` }}
            />
          </div>
        </div>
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
            continueLabel={nextPhase === "guessing" ? "Next Question" : "View Results"}
            onContinue={() => setRun(advanceRun)}
          />
        ) : (
          <GuessForm questionId={question.id} onGraded={handleGraded} />
        )}
      </QuestionCard>
    </div>
  );
}
