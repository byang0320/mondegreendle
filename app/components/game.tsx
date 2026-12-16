"use client";

import { useEffect, useRef, useState } from "react";
import type { GuessResult } from "@/lib/game/guess";
import { advanceRun, recordGuess, shuffleQuestions, startingLives, startRun } from "@/lib/game/run";
import type { PlayerQuestion } from "@/lib/questions/types";
import { GuessForm } from "./guess-form";
import { LivesDisplay } from "./lives-display";
import { QuestionCard } from "./question-card";

export function Game({ initialQuestions }: { initialQuestions: readonly PlayerQuestion[] }) {
  const [run, setRun] = useState(() => startRun(initialQuestions));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasSubmittedGuess = useRef(false);
  const question = run.questions[run.questionIndex];

  useEffect(() => {
    if (hasSubmittedGuess.current) headingRef.current?.focus();
  }, [run]);

  function handleGraded(result: GuessResult) {
    hasSubmittedGuess.current = true;
    setRun((current) => recordGuess(current, question.id, result));
  }

  if (run.phase === "game-over" || run.phase === "completed") {
    const gameOver = run.phase === "game-over";
    return (
      <section className="question-card">
        <h2 ref={headingRef} tabIndex={-1}>{gameOver ? "Game over" : "Bank complete"}</h2>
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
      <div className="game-status">
        <p>Question {run.questionIndex + 1} of {run.questions.length}</p>
        <LivesDisplay remaining={run.lives} total={startingLives} />
      </div>
      <QuestionCard
        key={question.id}
        question={question}
        headingRef={run.phase === "guessing" ? headingRef : undefined}
      >
        {run.phase === "revealed" ? (
          <section className="guess-result">
            <h3
              ref={headingRef}
              tabIndex={-1}
              className={run.result.correct ? "guess-correct" : "guess-error"}
            >
              {run.result.correct ? "Correct!" : "Incorrect. You lost a life."}
            </h3>
            <dl>
              <dt>Actual lyric</dt>
              <dd>{run.result.correctLyric}</dd>
              <dt>Commonly misheard as</dt>
              <dd>{run.result.misheardLyric}</dd>
            </dl>
            <button
              type="button"
              className="game-button game-continue"
              onClick={() => setRun(advanceRun)}
            >
              {advanceRun(run).phase === "guessing" ? "Next question" : "View results"}
            </button>
          </section>
        ) : (
          <GuessForm questionId={question.id} onGraded={handleGraded} />
        )}
      </QuestionCard>
    </>
  );
}
