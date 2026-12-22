import type { ReactNode, Ref } from "react";
import type { PlayerQuestion } from "@/lib/questions/types";
import { YouTubeClip } from "./youtube-clip";

type QuestionCardProps = {
  question: PlayerQuestion;
  headingRef?: Ref<HTMLHeadingElement>;
  children: ReactNode;
};

function formatTimestamp(seconds: number): string {
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainingSeconds = String(wholeSeconds % 60).padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

export function QuestionCard({ question, headingRef, children }: QuestionCardProps) {
  return (
    <section className="question-card game-question">
      <header className="track-header">
        <h2 ref={headingRef} tabIndex={-1}>{question.songTitle}</h2>
        {question.artist && <p>{question.artist}</p>}
      </header>

      {question.youtubeVideoId ? (
        <>
          <YouTubeClip
            videoId={question.youtubeVideoId}
            title={question.songTitle}
            startSeconds={question.startSeconds}
            endSeconds={question.endSeconds}
          />
          <p className="clip-timing">
            Starts at {formatTimestamp(question.startSeconds)}
            {question.endSeconds !== undefined && ` · Ends at ${formatTimestamp(question.endSeconds)}`}
          </p>
        </>
      ) : (
        <p className="track-unavailable">No video is available for this question.</p>
      )}

      {children}
    </section>
  );
}
