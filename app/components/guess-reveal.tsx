import type { Ref } from "react";
import type { RevealedGuess } from "@/lib/game/guess";
import { QuestionDetails } from "./question-details";

type GuessRevealProps = {
  result: RevealedGuess;
  headingRef: Ref<HTMLHeadingElement>;
  continueLabel: string;
  onContinue: () => void;
};

export function GuessReveal({ result, headingRef, continueLabel, onContinue }: GuessRevealProps) {
  return (
    <section className="guess-result" aria-labelledby="guess-result-heading">
      <h3
        id="guess-result-heading"
        ref={headingRef}
        tabIndex={-1}
        className={result.correct ? "guess-correct" : "guess-error"}
      >
        <span aria-hidden="true">{result.correct ? "✓" : "×"}</span>
        {result.correct ? "Correct!" : "Incorrect."}
      </h3>
      {result.gradingExplanation && <p className="grading-explanation">{result.gradingExplanation}</p>}
      <QuestionDetails details={result} submittedGuess={result.submittedGuess} />
      <button type="button" className="game-button game-continue" onClick={onContinue}>
        {continueLabel} <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}
