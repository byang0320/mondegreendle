import { createHash } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/session";
import { findQuestion } from "@/lib/questions/repository";
import { DeleteQuestionForm } from "../../../delete-question-form";
import { QuestionEditor } from "../../../question-editor";

export default async function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const question = await findQuestion(id);
  if (!question) notFound();
  const revision = createHash("sha256").update(JSON.stringify(question)).digest("hex");

  return (
    <>
      <header className="page-header admin-header-with-back-link question-page-header">
        <div>
          <h1>Edit Question</h1>
          <Link className="admin-back-link" href="/admin">
            <span aria-hidden="true">⟵</span> Question Bank
          </Link>
        </div>
        <Link href={`/admin/questions/${id}/preview`}>Preview</Link>
      </header>
      <QuestionEditor key={revision} question={question} />
      <DeleteQuestionForm id={question.id} />
    </>
  );
}
