"use client";

import { startTransition, useActionState } from "react";
import { createPostAction, type NewPostState } from "../actions";

export function NewPostForm({ categories }: { categories: { value: string; label: string }[] }) {
  const [state, run, pending] = useActionState<NewPostState, FormData>(createPostAction, {});
  return (
    <form
      className="card form narrow"
      onSubmit={(e) => {
        // by hand, so a refused address stays in the field to be corrected
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => run(fd));
      }}
    >
      <h2>New post</h2>
      <p className="muted">It starts as a draft: nothing appears on the site until you publish it.</p>
      <div className="fld">
        <label htmlFor="n-slug">Address (slug)</label>
        <div className="with-prefix">
          <span>/blog/</span>
          <input id="n-slug" name="slug" required maxLength={100} dir="ltr" placeholder="how-to-measure-roas" autoComplete="off" aria-invalid={state.field === "slug" ? true : undefined} />
        </div>
        <span className="muted small">Lowercase English letters, digits and hyphens. It cannot be changed here later; a new address goes through Pages (with a 301).</span>
      </div>
      <div className="fld">
        <label htmlFor="n-category">Category</label>
        <select id="n-category" name="category" defaultValue="">
          <option value="">No category yet</option>
          {categories.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>
      <div className="inline">
        <button type="submit" disabled={pending}>{pending ? "Creating…" : "Create draft"}</button>
        <a href="/admin/blog">Cancel</a>
      </div>
      {state.error && !pending && <p role="alert" className="err anywhere">{state.error}</p>}
    </form>
  );
}
