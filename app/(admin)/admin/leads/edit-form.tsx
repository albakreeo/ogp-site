"use client";

import { useRef, useState, useTransition } from "react";
import { updateLeadAction, type LeadEdit, type SaveLeadResult } from "./actions";

const KEYS = ["status", "tags", "note"] as const;

type Form = {
  values: LeadEdit;
  /** the last values that came from the server */
  server: LeadEdit;
  /** fields changed here and not saved yet */
  edited: Partial<Record<keyof LeadEdit, boolean>>;
};

/** Newer server values (another save on the page reloads them) go into every field that was not edited here. */
function withServer(form: Form, server: LeadEdit): Form {
  const values = { ...form.values };
  const edited = { ...form.edited };
  for (const k of KEYS) {
    if (!edited[k]) values[k] = server[k];
    else if (values[k] === server[k]) edited[k] = false;
  }
  return { values, server, edited };
}

/** Status, tags and note of one lead. */
export function LeadEditForm({
  id,
  statuses,
  initial,
}: {
  id: string;
  statuses: { value: string; label: string }[];
  initial: LeadEdit;
}) {
  const [form, setForm] = useState<Form>({ values: initial, server: initial, edited: {} });
  const [result, setResult] = useState<SaveLeadResult | null>(null);
  const [pending, startTransition] = useTransition();
  const sending = useRef<LeadEdit | null>(null);
  if (KEYS.some((k) => form.server[k] !== initial[k])) setForm(withServer(form, initial));
  const { values } = form;
  const unsaved = KEYS.some((k) => form.edited[k]);

  function change(key: keyof LeadEdit, value: string) {
    // while a request runs, a field counts as edited when it differs from what was sent
    const sent = sending.current;
    setForm((now) => ({
      ...now,
      values: { ...now.values, [key]: value },
      edited: { ...now.edited, [key]: value !== (sent ?? now.server)[key] },
    }));
    setResult(null);
  }

  // by hand, not through `action`: React resets the form after an action, and the status list went back to the value of
  // the first render
  function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const sent = values;
    sending.current = sent;
    setResult(null);
    startTransition(async () => {
      let next: SaveLeadResult;
      try {
        next = await updateLeadAction(data);
      } catch {
        next = { ok: false, error: "Could not save. Check the connection and try again." };
      }
      sending.current = null;
      if (next.ok) {
        const stored = next.values;
        // show what the server stored, except in a field changed again while the request ran
        setForm((now) => {
          const saved = { values: { ...now.values }, server: now.server, edited: { ...now.edited } };
          for (const k of KEYS) {
            if (now.values[k] !== sent[k]) continue;
            saved.values[k] = stored[k];
            saved.edited[k] = false;
          }
          return saved;
        });
      }
      setResult(next);
    });
  }

  return (
    <form
      method="post"
      className="lead-edit"
      onSubmit={(e) => {
        e.preventDefault();
        if (!pending) submit(e.currentTarget);
      }}
    >
      <input type="hidden" name="id" value={id} />
      <label>
        <span>Status</span>
        <select name="status" value={values.status} onChange={(e) => change("status", e.target.value)}>
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </label>
      <label>
        <span>Tags (comma separated)</span>
        <input name="tags" value={values.tags} onChange={(e) => change("tags", e.target.value)} maxLength={200} placeholder="vip, call-back, spam…" />
      </label>
      <label>
        <span>Note</span>
        <textarea name="note" rows={2} maxLength={1000} value={values.note} onChange={(e) => change("note", e.target.value)} />
      </label>
      <div className="row">
        {!pending && result && !result.ok && <span role="alert" className="err">{result.error}</span>}
        {!pending && result?.ok && !unsaved && <span role="status" className="ok">Saved</span>}
        <button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
      </div>
    </form>
  );
}
