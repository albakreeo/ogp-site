"use client";

import { startTransition, useActionState } from "react";
import { createCategoryAction, saveCategoryAction, type EntityState } from "../actions";

export type CategoryValues = {
  id: number;
  slug: string;
  service: string;
  position: number;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
};

/** Adds a category (no `category`) or edits one. The address of a category never changes after creation. */
export function CategoryForm({
  category,
  services,
  nextPosition,
}: {
  category?: CategoryValues;
  services: { value: string; label: string }[];
  /** Suggested position of a new category: last. */
  nextPosition: number;
}) {
  const [state, run, pending] = useActionState<EntityState, FormData>(category ? saveCategoryAction : createCategoryAction, { status: "idle", added: 0 });
  const bad = (name: string) => (state.status === "error" && state.field === name ? true : undefined);
  const v = (k: keyof CategoryValues) => (category ? String(category[k]) : "");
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
      <h2>{category ? `Edit category: ${category.name_en || category.name_ar || category.slug}` : "Add category"}</h2>
      {category && <input type="hidden" name="id" value={category.id} />}
      {/* a new count of added categories remounts the fields empty */}
      <div key={state.added} className="form">
        {category ? (
          <p className="muted">Address: <code>/blog/category/{category.slug}</code> (fixed)</p>
        ) : (
          <div className="fld">
            <label htmlFor="c-slug">Address (slug)</label>
            <div className="with-prefix">
              <span>/blog/category/</span>
              <input id="c-slug" name="slug" maxLength={100} dir="ltr" placeholder="seo" autoComplete="off" aria-invalid={bad("slug")} />
            </div>
          </div>
        )}
        <div className="two">
          {(["ar", "en"] as const).map((l) => (
            <div key={l} className="fld">
              <label htmlFor={`c-name_${l}`}>Name ({l === "ar" ? "Arabic" : "English"})</label>
              <input id={`c-name_${l}`} name={`name_${l}`} defaultValue={v(`name_${l}`)} dir={rtl(l)} lang={l} maxLength={80} aria-invalid={bad(`name_${l}`)} />
            </div>
          ))}
          {(["ar", "en"] as const).map((l) => (
            <div key={l} className="fld">
              <label htmlFor={`c-description_${l}`}>Description ({l === "ar" ? "Arabic" : "English"})</label>
              <textarea id={`c-description_${l}`} name={`description_${l}`} rows={3} defaultValue={v(`description_${l}`)} dir={rtl(l)} lang={l} maxLength={300} aria-invalid={bad(`description_${l}`)} />
            </div>
          ))}
          <div className="fld">
            <label htmlFor="c-service">Service this category feeds</label>
            <select id="c-service" name="service" defaultValue={v("service")} aria-invalid={bad("service")}>
              <option value="">None</option>
              {services.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div className="fld">
            <label htmlFor="c-position">Position in the category strip (lowest first)</label>
            <input id="c-position" name="position" type="number" min={0} step={1} defaultValue={category ? category.position : nextPosition} aria-invalid={bad("position")} />
          </div>
        </div>
      </div>
      <div className="inline">
        <button type="submit" disabled={pending}>{pending ? "Saving…" : category ? "Save category" : "Add category"}</button>
        {category && <a href="/admin/blog/categories">Back to the list</a>}
      </div>
      {state.status === "error" && !pending && <p role="alert" className="err anywhere">{state.message}</p>}
      {state.status === "saved" && !pending && <p role="status" className="ok">{category ? "Saved. The site updates within a minute." : "Category added."}</p>}
    </form>
  );
}
