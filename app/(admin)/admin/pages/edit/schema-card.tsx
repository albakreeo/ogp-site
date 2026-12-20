"use client";

import { useActionState } from "react";
import { setSchemaTypeAction, type SchemaState } from "../actions";

/** Settings of the page as a whole: they apply to both languages. */
export function SchemaCard({ pageKey, current, options }: { pageKey: string; current: string; options: { value: string; label: string }[] }) {
  const [state, action, pending] = useActionState<SchemaState, FormData>(setSchemaTypeAction, {});
  return (
    <form action={action} className="card form">
      <h2>Page (both languages)</h2>
      <input type="hidden" name="key" value={pageKey} />
      <div className="fld">
        <label htmlFor="f-schema">Schema type</label>
        <div className="inline">
          {/* keyed: the form reset after saving must land on the new value */}
          <select key={current} id="f-schema" name="schemaType" defaultValue={current}>
            {options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button type="submit" disabled={pending}>{pending ? "Saving…" : "Save schema type"}</button>
          {state.error && !pending && <span role="alert" className="err">{state.error}</span>}
          {state.saved && !pending && <span role="status" className="ok">Saved.</span>}
        </div>
      </div>
    </form>
  );
}
