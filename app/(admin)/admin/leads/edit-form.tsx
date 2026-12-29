"use client";

import { useState, useTransition } from "react";
import { updateLeadAction, type LeadEdit, type SaveLeadResult } from "./actions";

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
  const [values, setValues] = useState(initial);
  const [result, setResult] = useState<SaveLeadResult | null>(null);
  const [pending, startTransition] = useTransition();

  function change(key: keyof LeadEdit, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setResult(null);
  }

  // by hand, not through `action`: React resets the form after an action, and the status list went back to the value of
  // the first render
  function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const sent = values;
    setResult(null);
    startTransition(async () => {
      let next: SaveLeadResult;
      try {
        next = await updateLeadAction(data);
      } catch {
        next = { ok: false, error: "Could not save. Check the connection and try again." };
      }
      if (next.ok) {
        const stored = next.values;
        // show what the server stored, except in a field changed again while the request ran
        setValues((now) => ({
          status: now.status === sent.status ? stored.status : now.status,
          tags: now.tags === sent.tags ? stored.tags : now.tags,
          note: now.note === sent.note ? stored.note : now.note,
        }));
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
        {!pending && result && (result.ok ? <span role="status" className="ok">Saved</span> : <span role="alert" className="err">{result.error}</span>)}
        <button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
      </div>
    </form>
  );
}
