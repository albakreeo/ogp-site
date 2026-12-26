"use client";

import { useActionState } from "react";
import type { Lang } from "@/lib/pages/types";
import { setSchemaTypeAction, type SchemaState } from "../actions";

/** Settings of the page as a whole: they apply to both languages, or to the one an article is written in. */
export function SchemaCard({ pageKey, lang, title, current, options }: { pageKey: string; lang: Lang; title: string; current: string; options: { value: string; label: string }[] }) {
  const [state, action, pending] = useActionState<SchemaState, FormData>(setSchemaTypeAction, {});
  return (
    <form action={action} className="card form">
      <h2>{title}</h2>
      <input type="hidden" name="key" value={pageKey} />
      <input type="hidden" name="lang" value={lang} />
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
