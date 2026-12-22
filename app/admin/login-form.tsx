"use client";

import { useActionState } from "react";
import { ButtonLoadingLabel } from "../components/button-loading-label";
import { loginAdmin } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAdmin, {});

  return (
    <form action={action} className="admin-form question-card" noValidate>
      <div className="admin-field">
        <label htmlFor="admin-passcode">Admin Passcode</label>
        <input
          id="admin-passcode"
          name="passcode"
          type="password"
          className="form-field"
          autoComplete="current-password"
          required
          aria-invalid={state.invalidPasscode || undefined}
          aria-describedby={state.error ? "admin-passcode-hint admin-passcode-error" : "admin-passcode-hint"}
        />
        <p id="admin-passcode-hint" className="passcode-hint">
          Hint: The passcode is the four-digit Yale course code for Law, Technology, and Culture.
        </p>
        {state.error && <span id="admin-passcode-error" className="form-field-error" role="alert">{state.error}</span>}
      </div>
      <button type="submit" className="game-button" disabled={pending}>
        {pending ? <ButtonLoadingLabel label="Signing In" /> : "Sign In"}
      </button>
    </form>
  );
}
