"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { ContentField } from "@/lib/pages/content";
import { HINTS, LIMITS } from "@/lib/pages/rules";
import type { FaqItem, Lang } from "@/lib/pages/types";
import { saveTranslationAction } from "../actions";
import type { PageLink } from "../../blog/body-editor";
import { formText, useLeaveWarning } from "../../leave-warning";
import { ContentEditor } from "./content-editor";
import { FaqEditor } from "./faq-editor";
import { ShareFields, type ShareContext } from "./share-fields";
import { TextField } from "./text-field";
import type { FormValues, SaveState } from "./values";

/** The form for one language of one page. */
export function EditorForm({
  pageKey,
  lang,
  initial,
  defaultFaq,
  origin,
  warnings,
  share,
  uploadOn,
  fields = [],
  pages = [],
  warnOnLeave = false,
}: {
  pageKey: string;
  lang: Lang;
  initial: FormValues;
  defaultFaq: FaqItem[];
  /** "https://www.ogpdigital.com", for the canonical placeholder. */
  origin: string;
  warnings: string[];
  /** For the share preview: domain, fallback image, the code's title and description. */
  share: ShareContext;
  /** A Vercel Blob store is connected, so the share image can be uploaded. */
  uploadOn: boolean;
  /** The page's content fields (none for a blog post: its text is edited in the post editor). */
  fields?: ContentField[];
  /** The pages of the site in this language, for the link picker of the text cards. */
  pages?: PageLink[];
  /** Ask before leaving the page with changes that are not saved (the post editor). */
  warnOnLeave?: boolean;
}) {
  const [state, run, pending] = useActionState<SaveState, FormData>(saveTranslationAction, { status: "idle" });
  // Held in state: a page refresh must not swap the fields (or the version) under the editor's hands.
  const [loaded] = useState(initial);
  const values = state.saved ?? loaded;
  const errors = state.status === "error" ? (state.errors ?? {}) : {};
  const contentErrors = state.status === "error" ? (state.contentErrors ?? {}) : {};
  const rtl = lang === "ar";
  const home = pageKey === "/";
  const shownWarnings = state.warnings ?? warnings;

  const formRef = useRef<HTMLFormElement>(null);
  const savedText = useLeaveWarning(formRef, warnOnLeave);
  useEffect(() => {
    // the fields were filled again with what was stored
    if (state.saved && formRef.current) savedText.current = formText(formRef.current);
  }, [state.saved, savedText]);

  // Submitted by hand rather than through `action`, so React never resets the fields to what was loaded.
  function submit(form: HTMLFormElement, force: boolean) {
    if (pending) return;
    const fd = new FormData(form);
    if (force) fd.set("force", "1");
    startTransition(() => run(fd));
  }

  return (
    <form
      ref={formRef}
      className="card form editor"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget, false);
      }}
    >
      <h2>{rtl ? "Arabic" : "English"} version</h2>
      {shownWarnings.map((w) => (
        <p key={w} className="note warn">{w}</p>
      ))}
      <input type="hidden" name="key" value={pageKey} />
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="version" value={values.version} />
      <input type="hidden" name="force" value="" />

      {/* a new version remounts the fields with the values as they were stored */}
      <div key={values.version} className="form">
        <fieldset>
          <legend>Search</legend>
          <TextField name="metaTitle" label="Meta title" defaultValue={values.metaTitle} rtl={rtl} max={LIMITS.metaTitle} counterAt={HINTS.metaTitle} error={errors.metaTitle} />
          <TextField name="metaDescription" label="Meta description" defaultValue={values.metaDescription} rtl={rtl} rows={3} max={LIMITS.metaDescription} counterAt={HINTS.metaDescription} error={errors.metaDescription} />
          <TextField name="h1" label="H1 (main heading)" defaultValue={values.h1} rtl={rtl} max={LIMITS.h1} error={errors.h1} hint="Required. Leave it empty to go back to the default heading." />
          <TextField
            name="path"
            label="URL path"
            prefix={rtl ? "ogpdigital.com" : "ogpdigital.com/en"}
            defaultValue={values.path}
            max={120}
            readOnly={home}
            error={errors.path}
            hint={home ? "The homepage address cannot be changed." : "Changing it adds a 301 redirect from the old URL."}
          />
          <TextField name="focusKeyword" label="Focus keyword" defaultValue={values.focusKeyword} rtl={rtl} max={LIMITS.focusKeyword} error={errors.focusKeyword} hint="Internal note, not shown on the site." />
        </fieldset>

        <ShareFields values={values} rtl={rtl} errors={errors} uploadOn={uploadOn} ctx={share} />

        <fieldset>
          <legend>Indexing</legend>
          <div className="fld">
            <label htmlFor="f-noindex">Search engines</label>
            <select id="f-noindex" name="noindex" defaultValue={values.noindex ? "noindex" : "index"}>
              <option value="index">index</option>
              <option value="noindex">noindex</option>
            </select>
          </div>
          <TextField name="canonical" label="Canonical URL" defaultValue={values.canonical} placeholder={`${origin}${values.url}`} max={LIMITS.canonical} error={errors.canonical} hint="Empty = this page." />
          <div className="fld">
            <label className="check">
              <input type="checkbox" name="inSitemap" value="1" defaultChecked={values.inSitemap} />
              Include in sitemap.xml
            </label>
            <span className="muted small">A page set to noindex, or with a canonical pointing to another URL, is left out anyway.</span>
          </div>
        </fieldset>

        <fieldset>
          <legend>Navigation</legend>
          <TextField name="breadcrumb" label="Breadcrumb name" defaultValue={values.breadcrumb} rtl={rtl} max={LIMITS.breadcrumb} error={errors.breadcrumb} />
        </fieldset>

        <ContentEditor fields={fields} initial={values.content} lang={lang} uploadOn={uploadOn} pages={pages} errors={contentErrors} />

        <FaqEditor initial={values.faq} defaults={defaultFaq} rtl={rtl} error={errors.faq} />
      </div>

      <div className="savebar">
        <div>
          {pending ? (
            <span className="muted">Saving…</span>
          ) : state.status === "saved" ? (
            <div role="status">
              <span className="ok">Saved. The page updates on its next visit.</span>
              {state.redirect && <p>301 added: {state.redirect.from} → {state.redirect.to}</p>}
            </div>
          ) : state.status === "conflict" ? (
            <div role="alert">
              <span className="err">
                Someone saved this language after you opened it. Reload to see their changes, or save anyway to overwrite them.
              </span>
              <div className="actions">
                <button type="button" onClick={(e) => submit(e.currentTarget.form!, true)}>Save anyway</button>
                <a href={`/admin/pages/edit?${new URLSearchParams({ key: pageKey, lang })}`}>Reload</a>
              </div>
            </div>
          ) : state.status === "error" ? (
            <div role="alert" className="err">
              {state.message}
              {Object.keys(errors).length > 0 && (
                <ul>
                  {Object.entries(errors).map(([field, message]) => (
                    <li key={field}>{message}</li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <span className="muted">Saves the {rtl ? "Arabic" : "English"} version only.</span>
          )}
        </div>
        <button type="submit" disabled={pending}>Save</button>
      </div>
    </form>
  );
}
