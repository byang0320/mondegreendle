import Link from "next/link";
import { adminConfigurationMessage, hasAdminSession, isAdminConfigured } from "@/lib/admin/session";
import { listQuestions } from "@/lib/questions/repository";
import { logoutAdmin } from "./actions";
import { LoginForm } from "./login-form";

export default async function AdminPage() {
  const backToGameLink = (
    <Link className="admin-back-link" href="/">
      <span aria-hidden="true">⟵</span> Back to the Game
    </Link>
  );

  if (!(await hasAdminSession())) {
    return (
      <div className="admin-sign-in">
        <header className="page-header admin-header-with-back-link">
          <h1>Admin Sign-In</h1>
          {backToGameLink}
        </header>
        {isAdminConfigured() ? (
          <LoginForm />
        ) : (
          <p>{adminConfigurationMessage}</p>
        )}
      </div>
    );
  }

  const questions = await listQuestions().catch(() => null);
  return (
    <>
      <header className="page-header admin-header admin-header-with-back-link">
        <div>
          <h1>Question Bank</h1>
          {backToGameLink}
        </div>
        <div className="admin-actions">
          <Link className="game-button admin-button-link" href="/admin/new">New Question</Link>
          <form action={logoutAdmin}>
            <button type="submit" className="game-button button-secondary">Sign Out</button>
          </form>
        </div>
      </header>
      {questions === null ? (
        <p role="alert">Could not load the question bank. Check the database connection and refresh.</p>
      ) : questions.length === 0 ? (
        <p>The question bank is empty.</p>
      ) : (
        <ul className="admin-question-list">
          {questions.map((question) => (
            <li key={question.id} className="question-card admin-question-row">
              <div>
                <h2>{question.songTitle}</h2>
                {question.artist && <p>{question.artist}</p>}
              </div>
              <div className="admin-actions">
                <Link href={`/admin/questions/${question.id}/preview`} aria-label={`Preview ${question.songTitle}`}>
                  Preview
                </Link>
                <Link href={`/admin/questions/${question.id}/edit`} aria-label={`Edit ${question.songTitle}`}>
                  Edit
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
