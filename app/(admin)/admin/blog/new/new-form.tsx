"use client";

import { startTransition, useActionState, useState } from "react";
import type { Lang } from "@/lib/blog/types";
import { LANG_LABEL } from "../../pages/labels";
import { createPostAction, type NewPostState } from "../actions";

/** `startLang` is the language the list was filtered by, "" for none: then it has to be chosen. */
export function NewPostForm({ categories, startLang }: { categories: { value: string; label: string }[]; startLang: Lang | "" }) {
  const [state, run, pending] = useActionState<NewPostState, FormData>(createPostAction, {});
  const [lang, setLang] = useState(startLang);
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
        <label htmlFor="n-lang">Language</label>
        <select id="n-lang" name="lang" required value={lang} onChange={(e) => setLang(e.target.value as Lang | "")} aria-invalid={state.field === "lang" ? true : undefined}>
          <option value="">Choose a language</option>
          <option value="ar">{LANG_LABEL.ar}</option>
          <option value="en">{LANG_LABEL.en}</option>
        </select>
        <span className="muted small">The article is written in this language only. The same address can be used once in Arabic and once in English.</span>
      </div>
      <div className="fld">
        <label htmlFor="n-slug">Address (slug)</label>
        <div className="with-prefix">
          <span>{lang === "en" ? "/en/blog/" : "/blog/"}</span>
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
