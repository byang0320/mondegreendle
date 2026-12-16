import { useRef, useState, type FormEvent } from "react";
import { maxGuessLength, type GuessResponse, type GuessResult } from "@/lib/game/guess";

type GuessFormProps = {
  questionId: string;
  onGraded: (result: GuessResult) => void;
};

export function GuessForm({ questionId, onGraded }: GuessFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const submissionLocked = useRef(false);

  async function submitGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLocked.current) return;

    const guess = String(new FormData(event.currentTarget).get("guess") ?? "").trim();
    if (!guess) {
      setError("Enter a lyric before submitting.");
      return;
    }

    submissionLocked.current = true;
    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, guess }),
        signal: AbortSignal.timeout(15_000),
      });
      const result: GuessResponse = await response.json();

      if (response.ok && !("error" in result)) {
        onGraded(result);
        return;
      }

      setError("error" in result ? result.error : "Could not check your guess. Try again.");
    } catch {
      setError("Could not check your guess. Try again.");
    }

    submissionLocked.current = false;
    setPending(false);
  }

  return (
    <form className="guess" onSubmit={submitGuess}>
      <label htmlFor="lyric-guess">What did you hear?</label>
      <div className="guess-controls">
        <input
          id="lyric-guess"
          name="guess"
          type="text"
          maxLength={maxGuessLength}
          aria-describedby={error ? "guess-error" : undefined}
          disabled={pending}
          onChange={() => setError(null)}
          autoComplete="off"
          required
        />
        <button type="submit" className="game-button" disabled={pending}>
          {pending ? "Checking…" : "Submit guess"}
        </button>
      </div>
      {error && <p id="guess-error" className="guess-error" role="alert">{error}</p>}
    </form>
  );
}
