"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/blog/types";
import { savePostAction, type PostState } from "../actions";
import { BodyEditor, type PageLink } from "../body-editor";
import { ImageField } from "../image-field";

type Option = { value: string; label: string };
export type PostFormValues = {
  id: number;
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
  /** The updated date set by hand (YYYY-MM-DD), "" = the date of the last text change in each language. */
  updatedOn: string;
  t: Record<Lang, { title: string; lead: string; /** One point per line. */ summary: string; /** Tiptap JSON text. */ body: string; coverAlt: string }>;
};

const LANG_NAME: Record<Lang, string> = { ar: "العربية", en: "English" };

/** The post editor: both languages in tabs, the shared settings below, one Save for everything. */
export function PostForm({
  initial,
  categories,
  authors,
  services,
  posts,
  pages,
  uploadOn,
  startLang,
  lastText,
  today,
}: {
  initial: PostFormValues;
  categories: Option[];
  authors: Option[];
  services: Option[];
  /** The other posts, for "related posts". */
  posts: Option[];
  /** The pages of the site by language, for the link panel of the body editor. */
  pages: Record<Lang, PageLink[]>;
  uploadOn: boolean;
  startLang: Lang;
  /**
   * Riyadh date (YYYY-MM-DD) of the last change to each language's text or the cover: the updated date in that language
   * while none is set by hand. A save that changes no text keeps it.
   */
  lastText: Record<Lang, string>;
  /** Today in Riyadh (YYYY-MM-DD), the latest updated date the picker offers. */
  today: string;
}) {
  const [state, run, pending] = useActionState<PostState, FormData>(savePostAction, { status: "idle" });
  const [lang, setLang] = useState<Lang>(startLang);
  // The state the editor last submitted over: its message is hidden until the new answer arrives.
  const [seen, setSeen] = useState<PostState | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const version = state.version ?? initial.version;
  const shown = seen !== state && !pending;
  const field = shown && state.status === "error" ? state.field : undefined;
  const bad = (name: string) => (field === name ? true : undefined);

  // On a refused save: open the language the field is in and put the cursor on it.
  useEffect(() => {
    if (!field) return;
    const l = /_(ar|en)$/.exec(field)?.[1] as Lang | undefined;
    if (l) setLang(l);
    const el = formRef.current?.elements.namedItem(field);
    const target = el instanceof HTMLInputElement && el.type === "hidden" ? formRef.current?.querySelector<HTMLElement>(`#wrap-${field}`) : el;
    // the panel of the other language is still hidden in this render; focus once it shows
    requestAnimationFrame(() => (target as HTMLElement | null)?.focus?.());
  }, [field, state]);

  // Submitted by hand rather than through `action`, so React never resets the fields to what was loaded.
  function submit(form: HTMLFormElement, force: boolean) {
    if (pending) return;
    const fd = new FormData(form);
    if (force) fd.set("force", "1");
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
      <input type="hidden" name="version" value={version} />

      <div role="tablist" aria-label="Language" className="tabs">
        {(["ar", "en"] as const).map((l) => (
          <button
            key={l}
            type="button"
            role="tab"
            id={`tab-${l}`}
            aria-selected={lang === l}
            aria-controls={`panel-${l}`}
            tabIndex={lang === l ? 0 : -1}
            className={lang === l ? "tab on" : "tab"}
            lang={l}
            onClick={() => setLang(l)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                const next: Lang = l === "ar" ? "en" : "ar";
                setLang(next);
                document.getElementById(`tab-${next}`)?.focus();
              }
            }}
          >
            {/* dir="rtl" picks the Arabic font, as on the Pages screen */}
            {l === "ar" ? <span dir="rtl">{LANG_NAME.ar}</span> : LANG_NAME.en}
          </button>
        ))}
      </div>

      {(["ar", "en"] as const).map((l) => (
        <div key={l} role="tabpanel" id={`panel-${l}`} aria-labelledby={`tab-${l}`} hidden={lang !== l} className="form">
          <div className="fld">
            <label htmlFor={`f-title_${l}`}>Title (also the H1)</label>
            <input id={`f-title_${l}`} name={`title_${l}`} defaultValue={initial.t[l].title} dir={l === "ar" ? "rtl" : "ltr"} lang={l} aria-invalid={bad(`title_${l}`)} />
          </div>
          <div className="fld">
            <label htmlFor={`f-lead_${l}`}>Lead (the paragraph under the title)</label>
            <textarea id={`f-lead_${l}`} name={`lead_${l}`} rows={3} defaultValue={initial.t[l].lead} dir={l === "ar" ? "rtl" : "ltr"} lang={l} aria-invalid={bad(`lead_${l}`)} />
          </div>
          <div className="fld">
            <label htmlFor={`f-summary_${l}`}>Key takeaways (one point per line, up to 8)</label>
            <textarea
              id={`f-summary_${l}`}
              name={`summary_${l}`}
              rows={4}
              defaultValue={initial.t[l].summary}
              dir={l === "ar" ? "rtl" : "ltr"}
              lang={l}
              aria-invalid={bad(`summary_${l}`)}
              aria-describedby={`f-summary_${l}-hint`}
            />
            <span id={`f-summary_${l}-hint`} className="muted small">Shown in a box at the top of the article, above the table of contents. Leave it empty for no box.</span>
          </div>
          <BodyEditor lang={l} name={`body_${l}`} initial={initial.t[l].body} uploadOn={uploadOn} pages={pages[l]} invalid={field === `body_${l}`} />
          <div className="fld">
            <label htmlFor={`f-coverAlt_${l}`}>Cover image description (alt text)</label>
            <input id={`f-coverAlt_${l}`} name={`coverAlt_${l}`} defaultValue={initial.t[l].coverAlt} dir={l === "ar" ? "rtl" : "ltr"} lang={l} aria-invalid={bad(`coverAlt_${l}`)} />
          </div>
        </div>
      ))}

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
              Empty = the date of the last text change in each language (now{" "}
              {lastText.ar === lastText.en ? lastText.ar : `${lastText.ar} Arabic, ${lastText.en} English`}). Not before the publish date, not in the future.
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
          hint="Shown at the top of the article and in the cards. Describe it in both languages in the alt text fields above."
        />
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
              <select key={i} name="relatedPosts" defaultValue={initial.relatedPosts[i] ?? ""} aria-label={`Related post ${i + 1}`}>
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
            <span className="muted">Saves both languages and the settings.</span>
          )}
        </div>
        <button type="submit" disabled={pending}>Save post</button>
      </div>
    </form>
  );
}
