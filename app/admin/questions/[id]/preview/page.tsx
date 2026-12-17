import Link from "next/link";
import { notFound } from "next/navigation";
import { QuestionCard } from "@/app/components/question-card";
import { QuestionDetails } from "@/app/components/question-details";
import { requireAdmin } from "@/lib/admin/session";
import { findQuestion } from "@/lib/questions/repository";

export default async function PreviewQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const question = await findQuestion(id);
  if (!question) notFound();

  return (
    <>
      <header className="page-header admin-header">
        <h1>Question preview</h1>
        <div className="admin-actions">
          <Link href={`/admin/questions/${id}/edit`}>Edit question</Link>
          <Link href="/admin">Question bank</Link>
        </div>
      </header>
      <QuestionCard question={question}>
        {question.youtubeVideoId && (
          <p className="admin-clip-timing">
            Starts at {question.startSeconds}s
            {question.endSeconds !== undefined && ` · Ends at ${question.endSeconds}s`}
          </p>
        )}
        <section className="guess-result">
          <h3>Answer reveal</h3>
          <QuestionDetails details={question} />
        </section>
      </QuestionCard>
    </>
  );
}
