"use client";

import { useActionState } from "react";
import { ButtonLoadingLabel } from "../components/button-loading-label";
import { deleteAdminQuestion } from "./actions";

export function DeleteQuestionForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(deleteAdminQuestion.bind(null, id), {});

  return (
    <details className="question-card admin-delete">
      <summary>Delete Question</summary>
      <form action={action} className="admin-form">
        <p>Permanently remove this question from the bank.</p>
        {state.error && <span className="form-field-error" role="alert">{state.error}</span>}
        <button type="submit" className="game-button admin-danger" disabled={pending}>
          {pending ? <ButtonLoadingLabel label="Deleting" /> : "Delete Permanently"}
        </button>
      </form>
    </details>
  );
}
