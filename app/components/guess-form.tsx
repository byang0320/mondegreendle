import { useRef, useState, type FormEvent } from "react";
import { emptyGuessMessage, maxGuessLength, type GuessResponse, type RevealedGuess } from "@/lib/game/guess";

type GuessFormProps = {
  questionId: string;
  onGraded: (result: RevealedGuess) => void;
};

type FormError = {
  message: string;
  invalidField?: boolean;
};

export function GuessForm({ questionId, onGraded }: GuessFormProps) {
  const [error, setError] = useState<FormError | null>(null);
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const submissionLocked = useRef(false);

  async function submitGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLocked.current) return;

    const submittedGuess = String(new FormData(event.currentTarget).get("guess") ?? "");
    const guess = submittedGuess.trim();
    if (!guess) {
      setError({ message: emptyGuessMessage, invalidField: true });
      inputRef.current?.focus();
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
      const result: GuessResponse = response.status === 429
        ? { error: "Too many guesses. Wait a moment and try again." }
        : await response.json();

      if (response.ok && !("error" in result)) {
        onGraded({ ...result, submittedGuess });
        return;
      }

      setError({
        message: "error" in result ? result.error : "Could not check your guess. Try again.",
        invalidField: response.status === 400,
      });
    } catch {
      setError({ message: "Could not check your guess. Try again." });
    }

    submissionLocked.current = false;
    setPending(false);
  }

  return (
    <form className="guess" onSubmit={submitGuess} noValidate>
      <label htmlFor="lyric-guess">What did you hear?</label>
      <div className="guess-controls">
        <div className="guess-field">
          <input
            ref={inputRef}
            className="form-field"
            id="lyric-guess"
            name="guess"
            type="text"
            placeholder="Type the lyric you heard..."
            maxLength={maxGuessLength}
            aria-invalid={error?.invalidField || undefined}
            aria-describedby={error ? "guess-error" : undefined}
            disabled={pending}
            onChange={() => setError(null)}
            autoComplete="off"
            required
          />
          {error && (
            <span id="guess-error" className="form-field-error" role="alert">{error.message}</span>
          )}
        </div>
        <button type="submit" className="game-button" disabled={pending}>
          {pending ? (
            <>
              <span aria-hidden="true">
                Checking<span className="checking-dots"><span>.</span><span>.</span><span>.</span></span>
              </span>
              <span className="sr-only">Checking…</span>
            </>
          ) : (
            <>Submit Guess <span aria-hidden="true">→</span></>
          )}
        </button>
      </div>
    </form>
  );
}
