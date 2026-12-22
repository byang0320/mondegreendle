"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { questionFieldLimits, questionFormValues, type QuestionField } from "@/lib/admin/question-form";
import type { Question } from "@/lib/questions/types";
import { ButtonLoadingLabel } from "../components/button-loading-label";
import { saveAdminQuestion } from "./actions";

const textFields = [
  { name: "songTitle", label: "Song Title" },
  { name: "artist", label: "Artist" },
  { name: "youtube", label: "YouTube URL or Video ID" },
  { name: "start", label: "Start Time (Seconds or m:ss)" },
  { name: "end", label: "End Time (Optional)" },
  { name: "correctLyric", label: "Actual Lyric", multiline: true },
  { name: "misheardLyric", label: "Misheard Lyric", multiline: true },
  { name: "fairUseArgument", label: "Fair Use Argument", multiline: true },
  { name: "funFact", label: "Fun Fact", multiline: true },
] satisfies { name: QuestionField; label: string; multiline?: boolean }[];

export function QuestionEditor({ question }: { question?: Question }) {
  const save = saveAdminQuestion.bind(null, question?.id ?? null);
  const [state, action, pending] = useActionState(save, { values: questionFormValues(question) });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.errors) formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    // Keep the editor values in place when the server returns validation errors.
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  function fieldProps(name: QuestionField) {
    return {
      id: name,
      name,
      className: "form-field",
      autoComplete: "off",
      defaultValue: state.values[name],
      "aria-invalid": Boolean(state.errors?.[name]) || undefined,
      "aria-describedby": state.errors?.[name] ? `${name}-error` : undefined,
    };
  }

  function fieldError(name: QuestionField) {
    const error = state.errors?.[name];
    return error && <span className="form-field-error" id={`${name}-error`}>{error}</span>;
  }

  return (
    <form
      ref={formRef}
      className="admin-form admin-question-editor question-card"
      action={action}
      onSubmit={handleSubmit}
      autoComplete="off"
      noValidate
    >
      <fieldset className="admin-fields" disabled={pending}>
        {textFields.map(({ name, label, multiline }) => (
          <div className="admin-field" key={name}>
            <label htmlFor={name}>{label}</label>
            {multiline ? (
              <textarea {...fieldProps(name)} rows={3} maxLength={questionFieldLimits[name]} />
            ) : (
              <input {...fieldProps(name)} maxLength={questionFieldLimits[name]} />
            )}
            {fieldError(name)}
          </div>
        ))}
      </fieldset>
      {state.error && <span className="form-field-error" role="alert">{state.error}</span>}
      <button type="submit" className="game-button" disabled={pending}>
        {pending ? <ButtonLoadingLabel label="Saving Question" /> : "Save Question"}
      </button>
    </form>
  );
}
