"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { QuestionFormState } from "@/lib/admin/question-form";
import { clearAdminSession, isAdminConfigured, requireAdmin, signInAdmin } from "@/lib/admin/session";
import { validateQuestion } from "@/lib/admin/validate-question";
import { createQuestion, deleteQuestion, updateQuestion } from "@/lib/questions/repository";

type LoginState = { error?: string; invalidPasscode?: boolean };
type DeleteState = { error?: string };

export async function loginAdmin(_state: LoginState, formData: FormData): Promise<LoginState> {
  if (!isAdminConfigured()) return { error: "Set the admin passcode and session secret to enable sign-in." };

  const passcode = formData.get("passcode");
  if (typeof passcode !== "string" || !passcode) {
    return { error: "Enter the admin passcode.", invalidPasscode: true };
  }
  if (!(await signInAdmin(passcode))) {
    return { error: "Incorrect passcode.", invalidPasscode: true };
  }

  redirect("/admin");
}

export async function logoutAdmin(): Promise<void> {
  await requireAdmin();
  await clearAdminSession();
  redirect("/admin");
}

function refreshQuestionPages() {
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

export async function saveAdminQuestion(
  id: string | null,
  _state: QuestionFormState,
  formData: FormData,
): Promise<QuestionFormState> {
  await requireAdmin();
  const { question, state } = validateQuestion(formData);
  if (!question) return state;

  let savedId: string;
  try {
    if (id === null) savedId = (await createQuestion(question)).id;
    else {
      if (!(await updateQuestion(id, question))) {
        return { ...state, error: "This question is no longer in the bank." };
      }
      savedId = id;
    }
  } catch {
    return { ...state, error: "Could not save the question. Check that the question bank is writable." };
  }

  refreshQuestionPages();
  redirect(`/admin/questions/${savedId}/preview`);
}

export async function deleteAdminQuestion(id: string): Promise<DeleteState> {
  await requireAdmin();
  try {
    await deleteQuestion(id);
  } catch {
    return { error: "Could not delete the question. Check that the question bank is writable." };
  }

  refreshQuestionPages();
  redirect("/admin");
}
