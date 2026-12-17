import type { QuestionReveal } from "@/lib/questions/types";

export function QuestionDetails({ details, submittedGuess }: { details: QuestionReveal; submittedGuess?: string }) {
  const blurbs = [
    { heading: "Fair Use Argument", text: details.fairUseArgument },
    { heading: "Fun Fact", text: details.funFact },
  ];

  return (
    <>
      <dl className="lyric-comparison">
        <div>
          <dt>Actual lyric</dt>
          <dd>{details.correctLyric || "—"}</dd>
        </div>
        <div>
          <dt>Commonly misheard as</dt>
          <dd>{details.misheardLyric || "—"}</dd>
        </div>
        {submittedGuess !== undefined && (
          <div>
            <dt>You entered</dt>
            <dd>{submittedGuess}</dd>
          </div>
        )}
      </dl>
      <div className="reveal-details">
        {blurbs.map(({ heading, text }) => (
          <section key={heading}>
            <h4>{heading}</h4>
            {(text || "—").split(/\r?\n(?:[ \t]*\r?\n)+/).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
