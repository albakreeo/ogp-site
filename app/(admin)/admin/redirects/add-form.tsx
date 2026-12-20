"use client";

import { startTransition, useActionState } from "react";
import { addRedirectAction, type AddState } from "./actions";

export function AddRedirectForm() {
  const [state, run, pending] = useActionState<AddState, FormData>(addRedirectAction, { added: 0 });
  return (
    <form
      className="card form"
      onSubmit={(e) => {
        // by hand, so a refused redirect stays in the fields to be corrected
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => run(fd));
      }}
    >
      <h2>Add redirect</h2>
      <div key={state.added} className="two">
        <label className="fld">
          <span className="fld-top">Old URL</span>
          <input name="from" required maxLength={500} placeholder="/old-page" dir="ltr" />
        </label>
        <label className="fld">
          <span className="fld-top">New URL</span>
          <input name="to" required maxLength={500} placeholder="/services/seo or https://…" dir="ltr" />
        </label>
      </div>
      <div className="inline">
        <span className="muted">Type: 301 (permanent)</span>
        <button type="submit" disabled={pending}>{pending ? "Saving…" : "Add redirect"}</button>
      </div>
      {state.error && !pending && <p role="alert" className="err anywhere">{state.error}</p>}
      {state.message && !pending && <p role="status" className="ok anywhere">{state.message}</p>}
    </form>
  );
}
