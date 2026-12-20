"use client";

import { startTransition, useActionState, useState } from "react";
import { saveFileAction, saveSitemapRulesAction, type FileState, type RulesState } from "./actions";

/** One editable file (robots.txt or llms.txt): a text box, Save and Reset to default. */
export function FileForm({
  file,
  title,
  url,
  initial,
  custom,
  rows,
  children,
}: {
  file: "robots" | "llms";
  title: string;
  /** Public path, "/robots.txt". */
  url: string;
  initial: string;
  custom: boolean;
  rows: number;
  /** What may be written in it. */
  children: React.ReactNode;
}) {
  const [state, run, pending] = useActionState<FileState, FormData>(saveFileAction, { status: "idle", rev: 0 });
  const [sure, setSure] = useState(false);
  const isCustom = state.custom ?? custom;
  const id = `f-${file}`;

  // by hand, not through `action`: React would put the loaded text back into the box after every submit
  function submit(form: HTMLFormElement, submitter: HTMLElement | null) {
    if (pending) return;
    const fd = new FormData(form, submitter);
    if (fd.get("intent") === "reset" && !window.confirm(`Replace ${title} with the default text? The current text is not kept.`)) return;
    setSure(false);
    startTransition(() => run(fd));
  }

  return (
    <form
      className="card form"
      noValidate
      aria-labelledby={`${id}-h`}
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null);
      }}
    >
      <div className="file-head">
        <h2 id={`${id}-h`}>{title}</h2>
        <span className={isCustom ? "badge" : "badge draft"}>{isCustom ? "Edited" : "Default"}</span>
        <a href={url} target="_blank" rel="noopener">Open {url} ↗</a>
      </div>
      <div className="muted small file-hint">{children}</div>
      <input type="hidden" name="file" value={file} />
      <textarea
        key={state.rev}
        id={id}
        name="text"
        className="code"
        defaultValue={state.text ?? initial}
        rows={rows}
        dir="ltr"
        spellCheck={false}
        aria-label={`${title} text`}
        aria-invalid={state.status === "error" && Boolean(state.errors?.length) ? true : undefined}
      />
      {state.status === "confirm" && !pending && (
        <div role="alert" className="note bad confirm">
          <p>
            <b>This hides the whole site from search engines.</b> “Disallow: /” for every robot (User-agent: *) asks Google and the others to stop
            crawling every page, and the pages drop out of search results.
          </p>
          <label className="check">
            <input type="checkbox" name="confirm" value="1" checked={sure} onChange={(e) => setSure(e.target.checked)} />
            Yes, hide the whole site from search engines
          </label>
          <div className="inline">
            <button type="submit" name="intent" value="save" disabled={!sure}>Save anyway</button>
          </div>
        </div>
      )}
      <div className="savebar">
        <div>
          {pending ? (
            <span className="muted">Saving…</span>
          ) : state.status === "saved" ? (
            <div role="status">
              <span className="ok">Saved. {url} serves the new text now.</span>
              {state.notes?.map((n) => <p key={n} className="note warn small">{n}</p>)}
            </div>
          ) : state.status === "reset" ? (
            <span role="status" className="ok">Back to the default text.</span>
          ) : state.status === "error" ? (
            <div role="alert" className="err">
              {state.message}
              {state.errors && state.errors.length > 0 && (
                <ul>
                  {state.errors.map((e) => <li key={e}>{e}</li>)}
                </ul>
              )}
            </div>
          ) : state.status === "confirm" ? (
            <span className="muted">Not saved yet: confirm above, or change the text.</span>
          ) : (
            <span className="muted">{isCustom ? "An edited text is in use." : "The default text is in use."}</span>
          )}
        </div>
        <div className="inline">
          <button type="submit" name="intent" value="reset" className="ghost" disabled={pending || !isCustom}>Reset to default</button>
          <button type="submit" name="intent" value="save" disabled={pending}>Save {title}</button>
        </div>
      </div>
    </form>
  );
}

/** Page types to leave out of sitemap.xml. */
export function SitemapRules({ types }: { types: { type: string; label: string; pages: number; excluded: boolean }[] }) {
  const [state, run, pending] = useActionState<RulesState, FormData>(saveSitemapRulesAction, { status: "idle", rev: 0 });
  return (
    <form
      className="card form"
      noValidate
      aria-labelledby="rules-h"
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        const fd = new FormData(e.currentTarget);
        startTransition(() => run(fd));
      }}
    >
      <h2 id="rules-h">Sitemap rules</h2>
      <p className="muted small">
        Tick the page types to leave out of sitemap.xml. The pages stay on the site and can still be indexed. The “Include in sitemap.xml” setting of each
        page in Pages still applies, and pages set to noindex or with a canonical elsewhere are always left out.
      </p>
      <fieldset className="type-grid">
        <legend>Leave out of sitemap.xml</legend>
        {types.map((t) => (
          <label key={t.type} className="check">
            <input type="checkbox" name="exclude" value={t.type} defaultChecked={t.excluded} />
            {t.label} <span className="muted">({t.pages})</span>
          </label>
        ))}
      </fieldset>
      <div className="savebar">
        <div>
          {pending ? (
            <span className="muted">Saving…</span>
          ) : state.status === "saved" ? (
            <span role="status" className="ok">Saved. sitemap.xml follows the new rules now.</span>
          ) : state.status === "error" ? (
            <span role="alert" className="err">{state.message}</span>
          ) : (
            <span className="muted">The homepage is always in sitemap.xml.</span>
          )}
        </div>
        <button type="submit" disabled={pending}>Save rules</button>
      </div>
    </form>
  );
}
