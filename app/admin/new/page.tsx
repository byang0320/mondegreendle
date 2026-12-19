import Link from "next/link";
import { requireAdmin } from "@/lib/admin/session";
import { QuestionEditor } from "../question-editor";

export default async function NewQuestionPage() {
  await requireAdmin();

  return (
    <>
      <header className="page-header admin-header-with-back-link">
        <h1>New Question</h1>
        <Link className="admin-back-link" href="/admin">
          <span aria-hidden="true">⟵</span> Question Bank
        </Link>
      </header>
      <QuestionEditor />
    </>
  );
}
