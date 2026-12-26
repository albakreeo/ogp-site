"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/blog/types";
import { formText, useLeaveWarning } from "../../leave-warning";
import { LANG_LABEL } from "../../pages/labels";
import { savePostAction, type PostState } from "../actions";
import { BodyEditor, type PageLink } from "../body-editor";
import { ImageField } from "../image-field";

type Option = { value: string; label: string };
export type PostFormValues = {
  id: number;
  lang: Lang;
  version: string;
  status: "draft" | "published";
  /** Riyadh time as a date-time input takes it, "" = none. */
  publishAt: string;
  categoryId: string;
  authorId: string;
  toc: boolean;
  relatedService: string;
  /** Up to three post ids as text. */
  relatedPosts: string[];
  cover: string;
  /** The updated date set by hand (YYYY-MM-DD), "" = the date of the last text change. */
  updatedOn: string;
  title: string;
  lead: string;
  /** One point per line. */
  summary: string;
  /** Tiptap JSON text. */
  body: string;
  coverAlt: string;
};

/** The post editor: one article in one language, its texts and its own settings. */
export function PostForm({
  initial: fromServer,
  categories,
  authors,
  services,
  posts,
  pages,
  uploadOn,
  lastText,
  today,
}: {
  initial: PostFormValues;
  categories: Option[];
  authors: Option[];
  services: Option[];
  /** The other articles in this language, for "related posts". */
  posts: Option[];
  /** The pages of the site in this language, for the link panel of the body editor. */
  pages: PageLink[];
  uploadOn: boolean;
  /**
   * Riyadh date (YYYY-MM-DD) of the last change to the article's text or cover: its updated date while none is set by
   * hand. A save that changes no text keeps it.
   */
  lastText: string;
  /** Today in Riyadh (YYYY-MM-DD), the latest updated date the picker offers. */
  today: string;
}) {
  const [state, run, pending] = useActionState<PostState, FormData>(savePostAction, { status: "idle" });
  // Held in state: a page refresh (a save of the SEO panel) must not swap the fields, or the version they are saved
  // over, under the editor's hands. The version moves only with this form's own save; Reload replaces both.
  const [initial] = useState(fromServer);
  const { lang } = initial;
  const dir = lang === "ar" ? "rtl" : "ltr";
  // The state the editor last submitted over: its message is hidden until the new answer arrives.
  const [seen, setSeen] = useState<PostState | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const version = state.version ?? initial.version;
  const shown = seen !== state && !pending;
  const field = shown && state.status === "error" ? state.field : undefined;
  const bad = (name: string) => (field === name ? true : undefined);

  // Ask before leaving with changes that are not saved: what was sent is saved once the answer says so.
  const savedText = useLeaveWarning(formRef);
  const sentText = useRef("");
  useEffect(() => {
    if (state.status === "saved") savedText.current = sentText.current;
  }, [state, savedText]);

  // On a refused save: put the cursor on the field.
  useEffect(() => {
    if (!field) return;
    const el = formRef.current?.elements.namedItem(field);
    const target = el instanceof HTMLInputElement && el.type === "hidden" ? formRef.current?.querySelector<HTMLElement>(`#wrap-${field}`) : el;
    (target as HTMLElement | null)?.focus?.();
  }, [field, state]);

  // Submitted by hand rather than through `action`, so React never resets the fields to what was loaded.
  function submit(form: HTMLFormElement, force: boolean) {
    if (pending) return;
    const fd = new FormData(form);
    if (force) fd.set("force", "1");
    sentText.current = formText(form);
    setSeen(state);
    startTransition(() => run(fd));
  }

  function clearUpdated() {
    const el = formRef.current?.elements.namedItem("updatedOn") as HTMLInputElement | null;
    if (el) el.value = "";
  }

  function nowInRiyadh() {
    const el = formRef.current?.elements.namedItem("publishAt") as HTMLInputElement | null;
    if (el) el.value = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 19);
  }

  return (
    <form
      id="post"
      ref={formRef}
      className="card form postform"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget, false);
      }}
    >
      <input type="hidden" name="id" value={initial.id} />
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="version" value={version} />

      <div className="fld">
        <label htmlFor="f-title">Title (also the H1)</label>
        <input id="f-title" name="title" defaultValue={initial.title} dir={dir} lang={lang} aria-invalid={bad("title")} />
      </div>
      <div className="fld">
        <label htmlFor="f-lead">Lead (the paragraph under the title)</label>
        <textarea id="f-lead" name="lead" rows={3} defaultValue={initial.lead} dir={dir} lang={lang} aria-invalid={bad("lead")} />
      </div>
      <div className="fld">
        <label htmlFor="f-summary">Key takeaways (one point per line, up to 8)</label>
        <textarea id="f-summary" name="summary" rows={4} defaultValue={initial.summary} dir={dir} lang={lang} aria-invalid={bad("summary")} aria-describedby="f-summary-hint" />
        <span id="f-summary-hint" className="muted small">Shown in a box at the top of the article, above the table of contents. Leave it empty for no box.</span>
      </div>
      <BodyEditor lang={lang} name="body" initial={initial.body} uploadOn={uploadOn} pages={pages} invalid={field === "body"} />

      <fieldset>
        <legend>Publishing</legend>
        <div className="two">
          <div className="fld">
            <label htmlFor="f-status">Status</label>
            <select id="f-status" name="status" defaultValue={initial.status} aria-invalid={bad("status")}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div className="fld">
            <label htmlFor="f-publishAt">Publish time (Riyadh time)</label>
            <div className="inline nowrap">
              <input id="f-publishAt" type="datetime-local" step={1} name="publishAt" defaultValue={initial.publishAt} aria-invalid={bad("publishAt")} />
              <button type="button" className="ghost" onClick={nowInRiyadh}>Now</button>
            </div>
            <span className="muted small">A published post with a time ahead goes live by itself when the time comes.</span>
          </div>
          <div className="fld">
            <label htmlFor="f-category">Category</label>
            <select id="f-category" name="category" defaultValue={initial.categoryId} aria-invalid={bad("category")}>
              <option value="">No category</option>
              {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div className="fld">
            <label htmlFor="f-author">Author</label>
            <select id="f-author" name="author" defaultValue={initial.authorId} aria-invalid={bad("author")}>
              <option value="">OGP (organisation)</option>
              {authors.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
          <div className="fld">
            <label htmlFor="f-updatedOn">Updated date (the “Updated” line on the article)</label>
            <div className="inline nowrap">
              <input id="f-updatedOn" type="date" name="updatedOn" defaultValue={initial.updatedOn} max={today} aria-invalid={bad("updatedOn")} aria-describedby="f-updatedOn-hint" />
              <button type="button" className="ghost" onClick={clearUpdated}>Last text change</button>
            </div>
            <span id="f-updatedOn-hint" className="muted small">
              Empty = the date of the last text change (now {lastText}). Not before the publish date, not in the future.
            </span>
          </div>
        </div>
        <div className="fld">
          <label className="check">
            <input type="checkbox" name="toc" value="1" defaultChecked={initial.toc} />
            Show a table of contents (built from the H2 and H3 headings)
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Cover image</legend>
        <ImageField
          name="cover"
          label="Cover"
          folder="blog/covers"
          initial={initial.cover || null}
          uploadOn={uploadOn}
          invalid={field === "cover"}
          hint="Shown at the top of the article and in the cards."
        />
        <div className="fld">
          <label htmlFor="f-coverAlt">Cover image description (alt text)</label>
          <input id="f-coverAlt" name="coverAlt" defaultValue={initial.coverAlt} dir={dir} lang={lang} aria-invalid={bad("coverAlt")} />
        </div>
      </fieldset>

      <fieldset>
        <legend>Related</legend>
        <div className="fld">
          <label htmlFor="f-relatedService">Related service (a link under the article)</label>
          <select id="f-relatedService" name="relatedService" defaultValue={initial.relatedService} aria-invalid={bad("relatedService")}>
            <option value="">None</option>
            {services.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div className="fld">
          <span className="lbl">Related posts (up to three; none = chosen automatically from the same category)</span>
          <div className="two three">
            {[0, 1, 2].map((i) => (
              <select key={i} name="relatedPosts" defaultValue={initial.relatedPosts[i] ?? ""} dir={dir} lang={lang} aria-label={`Related post ${i + 1}`}>
                <option value="">None</option>
                {posts.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            ))}
          </div>
        </div>
      </fieldset>

      <div className="savebar">
        <div>
          {pending ? (
            <span className="muted">Saving…</span>
          ) : shown && state.status === "saved" ? (
            <p role="status" className="ok">Saved. The site updates within a minute.</p>
          ) : shown && state.status === "conflict" ? (
            <div role="alert">
              <span className="err">{state.message}</span>
              <div className="actions">
                <button type="button" onClick={(e) => submit(e.currentTarget.form!, true)}>Save anyway</button>
                <a href={`/admin/blog/edit?id=${initial.id}&lang=${lang}`}>Reload</a>
              </div>
            </div>
          ) : shown && state.status === "error" ? (
            <p role="alert" className="err">{state.message}</p>
          ) : (
            <span className="muted">Saves the {LANG_LABEL[lang]} article only.</span>
          )}
        </div>
        <button type="submit" disabled={pending}>Save post</button>
      </div>
    </form>
  );
}
