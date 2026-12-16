import type { Ref } from "react";
import type { GuessResult } from "@/lib/game/guess";

type GuessRevealProps = {
  result: GuessResult;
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
        {result.correct ? "Correct!" : "Incorrect."}
      </h3>
      {result.gradingExplanation && <p className="grading-explanation">{result.gradingExplanation}</p>}
      <dl className="lyric-comparison">
        <div>
          <dt>Actual lyric</dt>
          <dd>{result.correctLyric}</dd>
        </div>
        <div>
          <dt>Commonly misheard as</dt>
          <dd>{result.misheardLyric}</dd>
        </div>
      </dl>
      <div className="reveal-details">
        <h4>Why it sounds that way</h4>
        <p>{result.explanation}</p>
        <h4>Song trivia</h4>
        <p>{result.trivia}</p>
      </div>
      <button type="button" className="game-button game-continue" onClick={onContinue}>
        {continueLabel}
      </button>
    </section>
  );
}
