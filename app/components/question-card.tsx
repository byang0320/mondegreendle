import type { ReactNode, Ref } from "react";
import type { PlayerQuestion } from "@/lib/questions/types";

type QuestionCardProps = {
  question: PlayerQuestion;
  headingRef?: Ref<HTMLHeadingElement>;
  children: ReactNode;
};

export function QuestionCard({ question, headingRef, children }: QuestionCardProps) {
  return (
    <section className="question-card">
      <header>
        <h2 ref={headingRef} tabIndex={-1}>{question.songTitle}</h2>
        <p>{question.artist}</p>
      </header>

      <div className="clip-placeholder">
        Video playback is coming soon.
      </div>

      {children}
    </section>
  );
}
