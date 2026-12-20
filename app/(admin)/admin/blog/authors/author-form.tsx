"use client";

import { startTransition, useActionState } from "react";
import { createAuthorAction, saveAuthorAction, type EntityState } from "../actions";
import { ImageField } from "../image-field";

export type AuthorValues = {
  id: number;
  slug: string;
  photo: string;
  name_ar: string;
  name_en: string;
  jobTitle_ar: string;
  jobTitle_en: string;
  bio_ar: string;
  bio_en: string;
};

/** Adds an author (no `author`) or edits one. The address of an author never changes after creation. */
export function AuthorForm({ author, uploadOn }: { author?: AuthorValues; uploadOn: boolean }) {
  const [state, run, pending] = useActionState<EntityState, FormData>(author ? saveAuthorAction : createAuthorAction, { status: "idle", added: 0 });
  const bad = (name: string) => (state.status === "error" && state.field === name ? true : undefined);
  const v = (k: keyof AuthorValues) => (author ? String(author[k]) : "");
  const rtl = (l: "ar" | "en") => (l === "ar" ? "rtl" : "ltr");
  return (
    <form
      className="card form"
      noValidate
      onSubmit={(e) => {
        // by hand, so a refused value stays in the fields to be corrected
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => run(fd));
      }}
    >
      <h2>{author ? `Edit author: ${author.name_en || author.name_ar || author.slug}` : "Add author"}</h2>
      {author && <input type="hidden" name="id" value={author.id} />}
      {/* a new count of added authors remounts the fields empty */}
      <div key={state.added} className="form">
        {author ? (
          <p className="muted">Address: <code>/authors/{author.slug}</code> (fixed)</p>
        ) : (
          <div className="fld">
            <label htmlFor="a-slug">Address (slug)</label>
            <div className="with-prefix">
              <span>/authors/</span>
              <input id="a-slug" name="slug" maxLength={100} dir="ltr" placeholder="first-last" autoComplete="off" aria-invalid={bad("slug")} />
            </div>
          </div>
        )}
        <div className="two">
          {(["ar", "en"] as const).map((l) => (
            <div key={l} className="fld">
              <label htmlFor={`a-name_${l}`}>Name ({l === "ar" ? "Arabic" : "English"})</label>
              <input id={`a-name_${l}`} name={`name_${l}`} defaultValue={v(`name_${l}`)} dir={rtl(l)} lang={l} maxLength={80} aria-invalid={bad(`name_${l}`)} />
            </div>
          ))}
          {(["ar", "en"] as const).map((l) => (
            <div key={l} className="fld">
              <label htmlFor={`a-jobTitle_${l}`}>Job title ({l === "ar" ? "Arabic" : "English"})</label>
              <input id={`a-jobTitle_${l}`} name={`jobTitle_${l}`} defaultValue={v(`jobTitle_${l}`)} dir={rtl(l)} lang={l} maxLength={120} aria-invalid={bad(`jobTitle_${l}`)} />
            </div>
          ))}
          {(["ar", "en"] as const).map((l) => (
            <div key={l} className="fld">
              <label htmlFor={`a-bio_${l}`}>Bio ({l === "ar" ? "Arabic" : "English"})</label>
              <textarea id={`a-bio_${l}`} name={`bio_${l}`} rows={4} defaultValue={v(`bio_${l}`)} dir={rtl(l)} lang={l} maxLength={1500} aria-invalid={bad(`bio_${l}`)} />
            </div>
          ))}
        </div>
        <ImageField name="photo" label="Photo" folder="blog/authors" initial={author?.photo || null} uploadOn={uploadOn} invalid={bad("photo")} hint="Its alt text is the author's name." />
      </div>
      <div className="inline">
        <button type="submit" disabled={pending}>{pending ? "Saving…" : author ? "Save author" : "Add author"}</button>
        {author && <a href="/admin/blog/authors">Back to the list</a>}
      </div>
      {state.status === "error" && !pending && <p role="alert" className="err anywhere">{state.message}</p>}
      {state.status === "saved" && !pending && <p role="status" className="ok">{author ? "Saved. The site updates within a minute." : "Author added."}</p>}
    </form>
  );
}
